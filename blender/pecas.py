"""Peças para montar naves: placas chanfradas, blocos e tornos. Usado por couracado.py, ferrao.py e drone.py,
e por boneco.py, que monta os vilões.

Tudo aqui usa os eixos do jogo: x para o lado, y para cima e o nariz em +z. Só na hora de criar a malha
os pontos passam para os eixos do Blender. Este arquivo não faz nada sozinho: rode o script de uma nave.
"""
import math
import random
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

DOBRA = math.radians(50)  # dobras mais fechadas que isto ficam vivas; as outras, lisas


def linear(cor):
    canais = [((cor >> s) & 255) / 255 for s in (16, 8, 0)]
    return Vector([c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in canais])


def recuar(contorno, d):
    """O mesmo contorno, com cada lado d para dentro."""
    area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(contorno, contorno[1:] + contorno[:1]))
    s, saida, n = math.copysign(1, area), [], len(contorno)
    for i in range(n):
        p, q, r = (Vector(contorno[k % n]) for k in (i - 1, i, i + 1))
        u, v = (q - p).normalized(), (r - q).normalized()
        a, b = Vector((-u.y, u.x)) * s, Vector((-v.y, v.x)) * s
        saida.append(tuple(q + (a + b) * (d / max(0.3, 1 + a.dot(b)))))
    return saida


def espelho(contorno, lado):
    return [(x * lado, z) for x, z in contorno]


def giro(x=0, y=0, z=0, em=(0, 0, 0)):
    """Matriz que gira (graus) e depois leva para o ponto `em`."""
    r = [Matrix.Rotation(math.radians(a), 4, e) for a, e in ((y, "Y"), (x, "X"), (z, "Z"))]
    return Matrix.Translation(em) @ r[0] @ r[1] @ r[2]


class Nave:
    def __init__(self, nome, cores, desgaste=1.0):
        """cores: nome -> (cor sRGB, rugosidade, metal, brilho). desgaste: quanto a quina é mais clara que a placa."""
        self.nome, self.cores, self.desgaste = nome, cores, desgaste
        self.pontos, self.faces, self.tintas, self.quinas = [], [], [], []
        self.luzes = []  # (pontos, faces) de cada uma

    # --- Formas ------------------------------------------------------------------------------------------------------
    def _guardar(self, bm, nomes, chanfro, sem, matriz):
        """nomes: cor de cada face. sem: índices de faces escondidas, que não precisam existir."""
        marca, quina = bm.faces.layers.int.new("cor"), bm.faces.layers.int.new("quina")
        lista = list(self.cores)
        bm.faces.ensure_lookup_table()
        for f, nome in zip(bm.faces, nomes):
            f[marca] = lista.index(nome)
        bm.normal_update()
        if bm.calc_volume(signed=True) < 0:
            bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
        if sem:
            bmesh.ops.delete(bm, geom=[bm.faces[i] for i in sem], context="FACES")
        if chanfro:
            arestas = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > 0.35]
            novas = bmesh.ops.bevel(bm, geom=arestas, offset=chanfro, offset_type="OFFSET", segments=1, profile=0.5, affect="EDGES", clamp_overlap=True)
            for f in novas["faces"]:
                f[quina] = 1
        if matriz:
            bm.transform(matriz)
            if matriz.determinant() < 0:
                bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
        base = len(self.pontos)
        bm.verts.index_update()
        self.pontos += [v.co.copy() for v in bm.verts]
        for f in bm.faces:
            if f.calc_area() < 1e-9:
                continue
            self.faces.append([base + v.index for v in f.verts])
            self.tintas.append(lista[f[marca]])
            self.quinas.append(f[quina])
        bm.free()

    def camadas(self, contorno, niveis, cor, chanfro=0.0, base=True, topo=True, matriz=None):
        """Empilha o contorno (x, z) nos níveis (y, recuo). cor: um nome, ou uma lista com a cor de cada faixa."""
        bm, n = bmesh.new(), len(contorno)
        aneis = [[bm.verts.new((x, y, z)) for x, z in recuar(contorno, r)] for y, r in niveis]
        cores = cor if isinstance(cor, list) else [cor] * (len(niveis) - 1)
        nomes = [cores[0], cores[-1]]
        bm.faces.new(aneis[0][::-1])
        bm.faces.new(aneis[-1])
        for a, b, c in zip(aneis, aneis[1:], cores):
            for i in range(n):
                bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
                nomes.append(c)
        self._guardar(bm, nomes, chanfro, [i for i, fica in enumerate((base, topo)) if not fica], matriz)

    def placa(self, contorno, y0, y1, cor, chanfro=0.015, recuo=0.0, base=False, matriz=None):
        """Placa de blindagem; recuo deixa o topo menor que o pé."""
        self.camadas(contorno, [(y0, 0), (y1, recuo)], cor, chanfro, base, True, matriz)

    def bloco(self, tamanho, centro, cor, chanfro=0.01, matriz=None, base=True):
        l, a, p = (t / 2 for t in tamanho)
        self.placa([(-l, -p), (l, -p), (l, p), (-l, p)], -a, a, cor, chanfro, base=base, matriz=(matriz or Matrix()) @ Matrix.Translation(centro))

    def torno(self, perfil, cor, lados=12, matriz=None, fechado=False, fase=0.0):
        """Gira o perfil (z, raio) em volta do eixo z. fechado: o fim do perfil volta ao começo, como num bocal oco."""
        bm, aneis = bmesh.new(), []
        for z, r in perfil:
            if r < 1e-6:
                aneis.append([bm.verts.new((0, 0, z))])
            else:
                aneis.append([bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for a in ((k + fase) * 2 * math.pi / lados for k in range(lados))])
        pares = list(zip(aneis, aneis[1:])) + ([(aneis[-1], aneis[0])] if fechado else [])
        cores, nomes = cor if isinstance(cor, list) else [cor] * len(pares), []
        for (a, b), c in zip(pares, cores):
            for i in range(lados):
                j, k = (i + 1) % lados, len(nomes)
                if len(a) == 1:
                    bm.faces.new((a[0], b[j], b[i]))
                elif len(b) == 1:
                    bm.faces.new((a[i], a[j], b[0]))
                else:
                    bm.faces.new((a[i], a[j], b[j], b[i]))
                nomes += [c] * (len(bm.faces) - k)
        self._guardar(bm, nomes, 0, [], matriz)

    def fuso(self, secoes, cor, canto=0.45, chanfro=0.0, matriz=None):
        """Corpo ao longo de z, de seções de oito lados: (z, meia largura, y de baixo, y de cima). canto: corte das quinas."""
        bm, aneis = bmesh.new(), []
        for z, l, y0, y1 in secoes:
            c = min(l, (y1 - y0) / 2) * canto
            aneis.append([bm.verts.new((x, y, z)) for x, y in ((-l + c, y0), (l - c, y0), (l, y0 + c), (l, y1 - c), (l - c, y1), (-l + c, y1), (-l, y1 - c), (-l, y0 + c))])
        cores = cor if isinstance(cor, list) else [cor] * (len(secoes) - 1)
        bm.faces.new(aneis[0][::-1])
        bm.faces.new(aneis[-1])
        nomes = [cores[0], cores[-1]]
        for a, b, c in zip(aneis, aneis[1:], cores):
            for i in range(8):
                bm.faces.new((a[i], a[(i + 1) % 8], b[(i + 1) % 8], b[i]))
                nomes.append(c)
        self._guardar(bm, nomes, chanfro, [], matriz)

    def na_parede(self, p, q, y0, y1, espessura, cor, partes=1, vao=0.03, chanfro=0.012, corte=0.0):
        """Placas lado a lado na parede vertical que vai de p a q (pontos x, z), viradas para fora do centro."""
        p, q = Vector(p), Vector(q)
        d = (q - p).normalized()
        fora = Vector((d.y, -d.x))
        if fora.dot((p + q) / 2) < 0:
            fora = -fora
        passo, h = (q - p).length / partes, (y1 - y0) / 2
        for i in range(partes):
            c, l = p + d * passo * (i + 0.5), passo / 2 - vao / 2
            k = min(corte, l * 0.8, h * 0.8)
            forma = [(-l, -h), (l - k, -h), (l, -h + k), (l, h), (-l + k, h), (-l, h - k)] if k else [(-l, -h), (l, -h), (l, h), (-l, h)]
            # A placa nasce deitada: x segue a parede, z vira a altura e y aponta para fora.
            m = Matrix(((d.x, fora.x, 0, c.x), (0, 0, 1, (y0 + y1) / 2), (d.y, fora.y, 0, c.y), (0, 0, 0, 1)))
            self.placa(forma, -0.005, espessura, cor, chanfro, recuo=espessura * 0.35, matriz=m)

    # --- Luzes: um objeto para cada uma, porque cada uma incha no próprio lugar antes do tiro -------------------------------------------------------------------------------
    def luz_bloco(self, tamanho, centro, matriz=None):
        l, a, p = (t / 2 for t in tamanho)
        m = (matriz or Matrix()) @ Matrix.Translation(centro)
        self.luzes.append(([m @ Vector((x * l, y * a, z * p)) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)],
                           [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]))

    def luz_disco(self, raio, centro, frente, fundo=0.02, lados=12):
        """Disco voltado para +z (frente=1) ou -z (frente=-1), com o meio afundado."""
        x, y, z = centro
        borda = [Vector((x + raio * math.cos(a), y + raio * math.sin(a), z)) for a in (2 * math.pi * k / lados for k in range(lados))]
        faces = [(0, 1 + i, 1 + (i + 1) % lados) for i in range(lados)]
        self.luzes.append(([Vector((x, y, z - frente * fundo)), *borda], faces if frente > 0 else [f[::-1] for f in faces]))

    # --- Malha final -------------------------------------------------------------------------------------------------
    def _sombra(self, normais, raios=48, alcance=0.32):
        """Quanto de céu cada canto de face enxerga, de 0 a 1: escurece os vãos entre as placas."""
        arvore = BVHTree.FromPolygons(self.pontos, self.faces)
        sorte = random.Random(7)
        esfera = []
        while len(esfera) < raios:
            v = Vector([sorte.uniform(-1, 1) for _ in range(3)])
            if 0.05 < v.length < 1:
                esfera.append(v.normalized())
        soma = [[] for _ in self.pontos]
        for f, n in zip(self.faces, normais):
            centro = sum((self.pontos[i] for i in f), Vector()) / len(f)
            for i in f:
                p = self.pontos[i]
                d = centro - p
                o = p + d * min(0.3, 0.03 / max(d.length, 1e-6)) + n * 0.004
                aberto = 0
                for r in esfera:
                    v = (n * 1.02 + r).normalized()
                    bate = arvore.ray_cast(o, v, alcance)[3]
                    aberto += 1 if bate is None else bate / alcance
                soma[i].append((n, aberto / raios))
        return lambda i, n: (lambda s: sum(s) / len(s))([a for m, a in soma[i] if m.dot(n) > 0.6])

    def _colecao(self):
        """Refaz a coleção desta nave na cena. Devolve a função que cria um objeto nela a partir de pontos nos eixos do jogo."""
        antiga = bpy.data.collections.get(self.nome)
        if antiga:
            for o in list(antiga.objects):
                malha = o.data
                bpy.data.objects.remove(o, do_unlink=True)
                if malha and not malha.users:
                    bpy.data.meshes.remove(malha)
            bpy.data.collections.remove(antiga)
        colecao = bpy.data.collections.new(self.nome)
        bpy.context.scene.collection.children.link(colecao)
        if bpy.context.mode != "OBJECT":
            bpy.ops.object.mode_set(mode="OBJECT")
        bpy.ops.object.select_all(action="DESELECT")

        def objeto(nome, pontos, faces, junta=(0, 0, 0)):
            """junta: a origem do objeto, em volta da qual ele gira."""
            x, y, z = junta
            malha = bpy.data.meshes.new(f"{self.nome}-{nome}")
            malha.from_pydata([(p.x - x, z - p.z, p.y - y) for p in pontos], [], faces)
            o = bpy.data.objects.new(f"{self.nome}-{nome}", malha)
            o.location = (x, -z, y)
            colecao.objects.link(o)
            o.select_set(True)
            bpy.context.view_layer.objects.active = o
            return o, malha

        return objeto

    def _pintar(self, casco, malha, quais, normais, pontos, ceu, sombra):
        """Cores, sombra dos vãos e normais de uma malha com as faces `quais`; pontos: o índice de cada ponto dela na nave inteira."""
        cor = malha.color_attributes.new("Cor", "BYTE_COLOR", "CORNER")
        usadas = {self.tintas[k] for k in quais}
        nomes = [n for n in self.cores if n in usadas]
        for nome in nomes:
            malha.materials.append(self._material(nome))
        for f, k in zip(malha.polygons, quais):
            nome, n = self.tintas[k], normais[k]
            f.material_index = nomes.index(nome)
            tom = linear(self.cores[nome][0]) * (self.desgaste if self.quinas[k] else 1)
            for canto, i in zip(f.loop_indices, f.vertices):
                c = tom * (1 - sombra * (1 - ceu(pontos[i], n)))
                cor.data[canto].color = (*(min(1, v) for v in c), 1)
        malha.shade_smooth()
        malha.set_sharp_from_angle(angle=DOBRA)
        # As faces grandes mandam na normal: elas ficam planas e só o chanfro arredonda.
        peso = casco.modifiers.new("Normais", "WEIGHTED_NORMAL")
        peso.keep_sharp = True
        peso.weight = 100

    def _gravar(self, arquivo, triangulos):
        arquivo = Path(arquivo)
        bpy.ops.export_scene.gltf(filepath=str(arquivo), export_format="GLB", use_selection=True, export_apply=True, export_yup=True,
                                  export_texcoords=False, export_vertex_color="MATERIAL")
        print(f"{self.nome}: {arquivo} ({triangulos} triângulos, {arquivo.stat().st_size // 1024} kB)")

    def exportar(self, arquivo, sombra=0.75):
        """Refaz a coleção desta nave na cena, com os objetos "casco" e "luz", e grava o GLB."""
        objeto = self._colecao()
        casco, malha = objeto("casco", self.pontos, self.faces)
        normais = [Vector((f.normal.x, f.normal.z, -f.normal.y)) for f in malha.polygons]
        self._pintar(casco, malha, range(len(self.faces)), normais, range(len(self.pontos)), self._sombra(normais), sombra)
        triangulos = [sum(len(f) - 2 for f in self.faces)]
        for i, (pontos, faces) in enumerate(self.luzes):
            objeto(f"luz-{i}", pontos, faces)[1].materials.append(self._material("luz", (0xFF66C4, 0.5, 0, 4)))
        if self.luzes:
            triangulos.append(sum(len(f) - 2 for _, faces in self.luzes for f in faces))
        self._gravar(arquivo, " + ".join(map(str, triangulos)))

    def _material(self, nome, valores=None):
        chave = f"{self.nome}-{nome}"
        cor, rugosidade, metal, brilho = valores or self.cores[nome]
        m = bpy.data.materials.get(chave) or bpy.data.materials.new(chave)
        m.use_nodes = True
        nos = m.node_tree.nodes
        p = next(n for n in nos if n.type == "BSDF_PRINCIPLED")
        p.inputs["Base Color"].default_value = (*linear(cor), 1)
        p.inputs["Roughness"].default_value = rugosidade
        p.inputs["Metallic"].default_value = metal
        p.inputs["Emission Color"].default_value = (*linear(cor), 1)
        p.inputs["Emission Strength"].default_value = brilho
        if not valores and not p.inputs["Base Color"].is_linked:
            tinta = nos.new("ShaderNodeVertexColor")
            tinta.layer_name = "Cor"
            m.node_tree.links.new(tinta.outputs["Color"], p.inputs["Base Color"])
        return m
