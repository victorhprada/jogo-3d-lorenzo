"""Cabeça de dragão das pontas do telhado de Valhalla.

No Blender: aba Scripting > Open > este arquivo > Run Script. O dragão aparece na cena, na coleção "Dragao",
e é exportado para public/modelos/cabeca-dragao.glb do projeto (ou para a sua pasta pessoal, se o script estiver fora dele).
Pelo terminal: blender --background --python blender/cabeca-dragao.py

Medidas em metros. A origem é a ponta da cumeeira; o dragão olha para +X e Z é para cima.
Mude os números de AJUSTES e rode de novo: só a coleção "Dragao" é refeita, o resto da cena fica como está.
"""
import math
from pathlib import Path

import bpy
from mathutils import Vector

# --- AJUSTES ---------------------------------------------------------------------------------------------------------
LADOS = 14          # lados do pescoço: mais = mais redondo e mais pesado
ESCAMAS = 15        # anéis entalhados no pescoço
CRISTA = 11         # pontas nas costas
BOCA = 0.36         # abertura da boca, em radianos
CABECA = 1.3        # tamanho da cabeça
# nome: cor (sRGB), rugosidade, metal, brilho próprio
CORES = {
    "madeira": (0x6B3818, 0.62, 0.1, 0),
    "ouro": (0xE8AE3C, 0.34, 0.85, 0),
    "boca": (0x7A1610, 0.7, 0, 0),
    "olho": (0xFF4A0A, 0.4, 0, 1.6),
}
# Linha do pescoço: x, z, meia largura, meia altura
PESCOCO = [
    (-5.5, -7.0, 1.7, 2.0), (-2.2, -4.4, 1.9, 2.3), (2.0, -0.4, 1.8, 2.3), (4.7, 4.2, 1.5, 1.95),
    (4.6, 8.2, 1.2, 1.6), (2.9, 11.4, 1.05, 1.35), (3.2, 14.4, 1.15, 1.4), (5.2, 15.6, 1.4, 1.6),
]
# ---------------------------------------------------------------------------------------------------------------------

NOME = "Dragao"


def curva(pontos, t):
    """Catmull-Rom por todos os pontos, t de 0 a 1."""
    n = len(pontos) - 1
    i = min(int(t * n), n - 1)
    f = t * n - i
    a, b, c, d = (pontos[max(0, min(n, i + k))] for k in (-1, 0, 1, 2))
    return [0.5 * (2 * q + (r - p) * f + (2 * p - 5 * q + 4 * r - s) * f**2 + (3 * q - p - 3 * r + s) * f**3)
            for p, q, r, s in zip(a, b, c, d)]


def material(nome):
    cor, rugosidade, metal, brilho = CORES[nome]
    m = bpy.data.materials.get(f"dragao-{nome}") or bpy.data.materials.new(f"dragao-{nome}")
    m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    canais = [((cor >> s) & 255) / 255 for s in (16, 8, 0)]
    linear = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in canais]
    p.inputs["Base Color"].default_value = (*linear, 1)
    p.inputs["Roughness"].default_value = rugosidade
    p.inputs["Metallic"].default_value = metal
    p.inputs["Emission Color"].default_value = (*linear, 1)
    p.inputs["Emission Strength"].default_value = brilho
    return m


class Peca:
    """Junta todas as partes numa malha só, com um material por face."""

    def __init__(self):
        self.pontos, self.faces, self.materiais = [], [], []

    def tubo(self, aneis, cor, fechar=True):
        """aneis: listas de pontos com o mesmo tamanho; liga cada anel ao seguinte. cor: nome, ou função do anel."""
        base, n = len(self.pontos), len(aneis[0])
        for anel in aneis:
            self.pontos += [Vector(p) for p in anel]
        nome = cor if callable(cor) else lambda _: cor
        for i in range(len(aneis) - 1):
            for j in range(n):
                k = (j + 1) % n
                a = base + i * n
                self.faces.append((a + j, a + k, a + n + k, a + n + j))
                self.materiais.append(nome(i))
        if fechar:
            fim = base + (len(aneis) - 1) * n
            self.faces += [tuple(range(base + n - 1, base - 1, -1)), tuple(range(fim, fim + n))]
            self.materiais += [nome(0), nome(len(aneis) - 2)]

    def ao_longo(self, linha, cor, lados=6):
        """Tubo que segue uma linha de (x, y, z, largura, altura)."""
        aneis, lado = [], None
        for i, p in enumerate(linha):
            c = Vector(p[:3])
            d = (Vector(linha[min(i + 1, len(linha) - 1)][:3]) - Vector(linha[max(i - 1, 0)][:3])).normalized()
            # O lado de um anel vem do anterior, para o tubo não torcer.
            lado = Vector((0, 1, 0)) if lado is None else lado
            lado = (lado - d * lado.dot(d)).normalized()
            cima = d.cross(lado)
            aneis.append([c + lado * math.cos(a) * p[3] + cima * math.sin(a) * p[4]
                          for a in (2 * math.pi * k / lados for k in range(lados))])
        self.tubo(aneis, cor)


def construir():
    d = Peca()
    meio = lambda t: curva(PESCOCO, t)

    # Pescoço: cada escama começa larga e afina até a próxima, como madeira entalhada.
    linha = []
    for i in range(ESCAMAS):
        for f, k in ((0, 1.1), (0.22, 1.13), (0.94, 0.94)):
            x, z, l, a = meio((i + f) / ESCAMAS)
            linha.append((x, 0, z, l * k, a * k))
    d.ao_longo(linha, lambda i: "ouro" if i % 3 == 0 else "madeira", LADOS)

    # Crista: pontas curvadas nas costas, maiores no meio.
    for i in range(CRISTA):
        t = 0.2 + 0.74 * i / (CRISTA - 1)
        x, z, _, a = meio(t)
        x2, z2, *_ = meio(min(1, t + 0.01))
        x1, z1, *_ = meio(t - 0.01)
        v = Vector((x2 - x1, 0, z2 - z1)).normalized()
        fora = Vector((-v.z, 0, v.x))
        c, h = Vector((x, 0, z)) + fora * a * 0.8, 1.2 + 1.3 * math.sin(math.pi * (0.15 + 0.8 * i / (CRISTA - 1)))
        d.ao_longo([(*(c + fora * h * s - v * h * r), l, w) for s, r, l, w in
                    ((0, 0, 0.3, 0.75), (0.5, 0.1, 0.22, 0.5), (0.85, 0.4, 0.13, 0.28), (0.95, 0.75, 0.03, 0.05))], "ouro", 6)

    # Cabeça: perfis (avanço, altura, meia largura, meia altura) ao longo do crânio e das duas mandíbulas.
    nuca, primeiro = Vector((5.0, 0, 15.4)), len(d.pontos)

    def mandibula(perfis, giro, cor, eixo=(1.4, -0.5), lados=12):
        co, si = math.cos(giro), math.sin(giro)
        linha = []
        for u, w, l, a in perfis:
            u, w = u - eixo[0], w - eixo[1]
            linha.append((nuca.x + eixo[0] + u * co - w * si, 0, nuca.z + eixo[1] + u * si + w * co, l, a))
        d.ao_longo(linha, cor, lados)

    cima = [(-0.9, 0, 1.0, 1.1), (0.3, 0.35, 1.6, 1.5), (1.7, 0.5, 1.65, 1.35), (3.0, 0.35, 1.25, 0.95),
            (4.6, 0.2, 0.95, 0.68), (6.0, 0.28, 0.98, 0.72), (6.9, 0.45, 0.8, 0.7), (7.4, 0.6, 0.35, 0.35)]
    baixo = [(0.2, -0.7, 1.1, 0.75), (1.8, -0.95, 1.15, 0.6), (3.6, -0.85, 0.85, 0.42), (5.2, -0.75, 0.75, 0.4), (6.2, -0.55, 0.4, 0.3)]
    mandibula(cima, BOCA * 0.35, "madeira")
    mandibula(baixo, -BOCA, "madeira")
    mandibula([(1.2, -0.42, 0.75, 0.3), (3.4, -0.45, 0.6, 0.12), (5.2, -0.3, 0.4, 0.1), (6.6, 0.1, 0.28, 0.09), (7.3, 0.75, 0.05, 0.05)], -BOCA * 0.6, "boca", lados=8)

    def ponto(u, w, giro):
        co, si = math.cos(giro), math.sin(giro)
        u, w = u - 1.4, w + 0.5
        return nuca + Vector((1.4 + u * co - w * si, 0, -0.5 + u * si + w * co))

    for s in (-1, 1):
        y = Vector((0, s, 0))
        # Dentes: presas na frente, menores para trás.
        for u, l, h in ((6.4, 0.6, 1.25), (5.5, 0.72, 0.7), (4.7, 0.72, 0.6), (3.9, 0.8, 0.55), (3.1, 0.95, 0.5)):
            p = ponto(u, -0.15, BOCA * 0.35) + y * l
            d.ao_longo([(*p, 0.17, 0.2), (*(p + Vector((0.02, 0, -h * 0.6))), 0.11, 0.13), (*(p + Vector((-0.12, 0, -h))), 0.015, 0.015)], "ouro", 5)
        for u, l, h in ((5.7, 0.42, 0.95), (4.9, 0.55, 0.55), (4.1, 0.62, 0.5)):
            p = ponto(u, -0.55, -BOCA) + y * l
            d.ao_longo([(*p, 0.15, 0.18), (*(p + Vector((0.0, 0, h))), 0.015, 0.015)], "ouro", 5)
        # Olho saltado sob uma sobrancelha que termina em voluta.
        o = ponto(2.3, 1.0, BOCA * 0.35) + y * 1.2
        d.ao_longo([(o.x + 0.52 * math.sin(a), o.y, o.z, 0.46 * math.cos(a) + 0.01, 0.46 * math.cos(a) + 0.01) for a in (-1.5, -0.9, -0.3, 0.3, 0.9, 1.5)], "olho", 8)
        d.ao_longo([(o.x + u, o.y + s * v, o.z + w, l, a) for u, v, w, l, a in
                    ((1.5, -0.35, -0.1, 0.08, 0.08), (0.7, 0.0, 0.42, 0.26, 0.17), (-0.2, 0.08, 0.62, 0.32, 0.2), (-1.1, 0.05, 0.5, 0.26, 0.2), (-1.8, 0, 0.15, 0.1, 0.1))], "ouro", 6)
        # Narina em voluta.
        n = ponto(6.5, 0.95, BOCA * 0.35) + y * 0.5
        d.ao_longo([(n.x - r * math.cos(a), n.y, n.z + r * math.sin(a), 0.15, 0.13) for a, r in ((k * 0.9, 0.5 - k * 0.055) for k in range(7))], "ouro", 5)
        # Chifre: sai da testa para trás e enrola na ponta.
        c = ponto(0.6, 1.3, BOCA * 0.35) + y * 0.85
        chifre = [(c.x, c.y, c.z, 0.5, 0.5), (c.x - 1.4, c.y + s * 0.35, c.z + 1.1, 0.44, 0.44), (c.x - 3.0, c.y + s * 0.7, c.z + 1.7, 0.36, 0.36)]
        cx, cz = c.x - 3.3, c.z + 2.9
        for k in range(1, 10):
            a, r = -1.35 - k * 0.55, 1.2 - k * 0.085
            chifre.append((cx + r * math.cos(a), c.y + s * (0.7 + 0.06 * k), cz + r * math.sin(a), 0.36 - k * 0.032, 0.36 - k * 0.032))
        d.ao_longo(chifre, "ouro", 7)
        # Orelha pontuda.
        e = ponto(0.1, 0.4, BOCA * 0.35) + y * 1.4
        d.ao_longo([(*e, 0.2, 0.5), (e.x - 0.9, e.y + s * 0.7, e.z + 0.2, 0.16, 0.6), (e.x - 2.3, e.y + s * 1.1, e.z + 0.1, 0.02, 0.04)], "madeira", 6)
    d.pontos[primeiro:] = [nuca + (p - nuca) * CABECA for p in d.pontos[primeiro:]]
    return d


def montar(d):
    antiga = bpy.data.collections.get(NOME)
    if antiga:
        for o in list(antiga.objects):
            bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(antiga)
    colecao = bpy.data.collections.new(NOME)
    bpy.context.scene.collection.children.link(colecao)

    malha = bpy.data.meshes.new(NOME)
    malha.from_pydata(d.pontos, [], d.faces)
    nomes = list(CORES)
    for nome in nomes:
        malha.materials.append(material(nome))
    for face, nome in zip(malha.polygons, d.materiais):
        face.material_index = nomes.index(nome)
    malha.validate()
    objeto = bpy.data.objects.new(NOME, malha)
    colecao.objects.link(objeto)
    if bpy.context.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.select_all(action="DESELECT")
    objeto.select_set(True)
    bpy.context.view_layer.objects.active = objeto
    # Faces para fora, e liso só onde a dobra é suave: os entalhes ficam nítidos.
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(38))
    return objeto


def saida():
    try:
        pasta = Path(__file__).resolve().parents[1] / "public" / "modelos"
        if pasta.is_dir():
            return pasta / "cabeca-dragao.glb"
    except (NameError, IndexError):
        pass
    return Path.home() / "cabeca-dragao.glb"


objeto = montar(construir())
arquivo = saida()
bpy.ops.export_scene.gltf(filepath=str(arquivo), export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_texcoords=False)
objeto.data.calc_loop_triangles()
print(f"Dragão exportado: {arquivo} ({len(objeto.data.loop_triangles)} triângulos, {arquivo.stat().st_size // 1024} kB)")
