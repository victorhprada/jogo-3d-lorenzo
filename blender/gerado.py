"""Corta nas juntas um modelo que veio pronto, com textura, de um gerador 3D (Meshy). Quem chama é o script de cada modelo:

    from gerado import cortar
    cortar("ferrugem", material="Ferrugem-lata", retos=[...])

Lê blender/fontes/<nome>-meshy.glb (o gerado: peça única, com textura) e blender/fontes/<nome>-gabarito.glb
(o mesmo personagem feito de peças: dele vêm os nomes das partes, o lugar das juntas e o tamanho).
Grava public/modelos/<nome>.glb, com um objeto por parte, de mesmo nome e com a origem na mesma junta do gabarito,
um material só e texturas menores em WebP; e conferencia/<nome>-partes.png, com cada parte de uma cor, para ver os cortes.

Cada face do gerado vai para a parte do gabarito que estiver mais perto, depois de esticar o gerado até a caixa dele.
As juntas voltam pelo caminho inverso. A frente do gerado tem de ser a do gabarito: confira na folha.
O gabarito de um modelo que ainda é feito de peças é o próprio public/modelos/<nome>.glb: copie antes de trocar.
"""
import colorsys
from collections import Counter
from pathlib import Path

import bpy  # antes de bmesh e mathutils, que só existem depois dele quando o Blender é módulo do Python
import bmesh
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import convex_hull_2d

PASTA = Path(__file__).resolve().parent
FOLHA = PASTA.parent / "conferencia"
FOLHA.mkdir(exist_ok=True)
LADO = {"sRGB": 1024, "Non-Color": 768}  # pixels das texturas: cor; relevo, metal e rugosidade
QUALIDADE = 60  # do WebP
ALISAR = 6  # rodadas em que cada face segue a maioria das vizinhas, para o corte não sair serrilhado
PEDACO = 60  # faces: um pedaço menor que isso, cercado por outra parte, é engano
FAIXA = 0.14  # metros para cada lado do corte em que as faces mudam de parte para o corte sair reto
# (parte, parte, eixo do corte): 2 é a altura, 0 a largura. {} vira -e e -d. O corte em 0 é o do ombro, e precisa de um antebraço.
PERNAS = [("canela{}", "coxa{}", 2), ("coxa{}", "quadril", 2)]
BRACOS = [("antebraco{}", "braco{}", 2), ("braco{}", "tronco", 0)]
CINTURA = [("quadril", "tronco", 2)]


def caixa(objetos):
    pontos = [o.matrix_world @ Vector(c) for o in objetos for c in o.bound_box]
    return Vector([min(p[i] for p in pontos) for i in range(3)]), Vector([max(p[i] for p in pontos) for i in range(3)])


def cortar(nome, material, retos, kb=600, no_eixo=True, sem_tampa=(), do_gabarito=()):
    """material: o nome com que o material único sai. retos: os cortes que viram plano. kb: limite do arquivo.
    no_eixo: o meio do gerado vai para o eixo do corpo; sem isso, para o meio do gabarito, que é o certo para quem tem cauda ou capa.
    sem_tampa: pedaços do nome das partes finas (asa, capa), em que tampar o corte deixaria uma mancha escura.
    do_gabarito: pedaços do nome das partes que continuam as do modelo de peças, com os materiais dele, no lugar das geradas."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(PASTA / f"fontes/{nome}-gabarito.glb"))
    atuais = sorted((o for o in bpy.context.scene.objects if o.type == "MESH"), key=lambda o: o.name)
    nomes = [o.name for o in atuais]
    juntas = [o.matrix_world.translation.copy() for o in atuais]
    prefixo = nomes[0].split("-")[0]  # Ferrugem, de Ferrugem-braco-e

    # Uma árvore só com os triângulos de todas as partes; `dono` diz de que parte é cada um.
    pontos, faces, dono = [], [], []
    for i, o in enumerate(atuais):
        o.data.calc_loop_triangles()
        base = len(pontos)
        pontos += [o.matrix_world @ v.co for v in o.data.vertices]
        for t in o.data.loop_triangles:
            faces.append([base + v for v in t.vertices])
            dono.append(i)
    arvore = BVHTree.FromPolygons(pontos, faces)
    a_min, a_max = caixa(atuais)

    bpy.ops.import_scene.gltf(filepath=str(PASTA / f"fontes/{nome}-meshy.glb"))
    gerado = next(o for o in bpy.context.scene.objects if o.type == "MESH" and o not in atuais)
    bpy.context.view_layer.objects.active = gerado
    bpy.ops.object.select_all(action="DESELECT")
    gerado.select_set(True)
    bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    g_min, g_max = caixa([gerado])

    # O gerado fica do tamanho do outro pela altura, com os pés no zero e o meio no eixo.
    escala = (a_max.z - a_min.z) / (g_max.z - g_min.z)
    meio, alvo = (g_min + g_max) / 2, Vector((0, 0, 0)) if no_eixo else (a_min + a_max) / 2
    for v in gerado.data.vertices:
        v.co = Vector(((v.co.x - meio.x) * escala + alvo.x, (v.co.y - meio.y) * escala + alvo.y, (v.co.z - g_min.z) * escala + a_min.z))
    # bound_box só se refaz com a cena atualizada: a caixa nova sai dos próprios vértices
    g_min = Vector([min(v.co[i] for v in gerado.data.vertices) for i in range(3)])
    g_max = Vector([max(v.co[i] for v in gerado.data.vertices) for i in range(3)])
    estica = Vector([(a_max[i] - a_min[i]) / (g_max[i] - g_min[i]) for i in range(3)])
    ao_atual = lambda p: Vector([a_min[i] + (p[i] - g_min[i]) * estica[i] for i in range(3)])
    ao_gerado = lambda p: Vector([g_min[i] + (p[i] - a_min[i]) / estica[i] for i in range(3)])
    print("ESCALA", round(escala, 3), "ESTICA", [round(v, 3) for v in estica])

    bm = bmesh.new()
    bm.from_mesh(gerado.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)  # as costuras da textura deixam de separar as faces
    bm.faces.ensure_lookup_table()
    parte = [dono[arvore.find_nearest(ao_atual(f.calc_center_median()))[2]] for f in bm.faces]
    for _ in range(ALISAR):
        nova = list(parte)
        for f in bm.faces:
            vizinhas = Counter(parte[g.index] for e in f.edges for g in e.link_faces if g is not f)
            if vizinhas:
                maior, votos = vizinhas.most_common(1)[0]
                if votos > vizinhas[parte[f.index]]:
                    nova[f.index] = maior
        parte = nova

    def ilhas():
        """Grupos de faces vizinhas da mesma parte."""
        vistas, grupos = set(), []
        for f in bm.faces:
            if f.index in vistas:
                continue
            grupo, fila = [], [f]
            vistas.add(f.index)
            while fila:
                g = fila.pop()
                grupo.append(g)
                for e in g.edges:
                    for h in e.link_faces:
                        if h.index not in vistas and parte[h.index] == parte[f.index]:
                            vistas.add(h.index)
                            fila.append(h)
            grupos.append(grupo)
        return grupos

    def limpar():
        """Um pedaço pequeno cercado por outra parte passa a ser dela."""
        for grupo in sorted(ilhas(), key=len):
            if len(grupo) >= PEDACO:
                break
            dentro = {f.index for f in grupo}
            fora = Counter(parte[h.index] for f in grupo for e in f.edges for h in e.link_faces if h.index not in dentro)
            if fora:
                for f in grupo:
                    parte[f.index] = fora.most_common(1)[0][0]

    limpar()
    # Corte reto: entre duas partes, a fronteira vira um plano na altura (ou largura) do meio dela.
    # Os triângulos que atravessam o plano são cortados nele, para a emenda não sair serrilhada.
    camada = bm.faces.layers.int.new("parte")
    costura = bm.verts.layers.int.new("costura")  # um bit por corte, para achar depois os pontos de cada tampa
    cortes = []
    for de, para, eixo in retos:
        for lado in ("-e", "-d") if "{}" in de + para else ("",):
            a, b = (nomes.index(f"{prefixo}-" + n.format(lado)) for n in (de, para))
            divisa = sorted(((e.verts[0].co + e.verts[1].co) / 2)[eixo] for e in bm.edges
                            if len(e.link_faces) == 2 and {parte[g.index] for g in e.link_faces} == {a, b})
            if not divisa:
                print("SEM DIVISA", nomes[a], nomes[b])
                continue
            corte = divisa[len(divisa) // 2]
            for f in bm.faces:
                f[camada] = parte[f.index]
            alvo = [f for f in bm.faces if parte[f.index] in (a, b)]
            ponto, normal = Vector((0, 0, 0)), Vector((0, 0, 0))
            ponto[eixo], normal[eixo] = corte, 1
            bmesh.ops.bisect_plane(bm, geom=[*{v for f in alvo for v in f.verts}, *{e for f in alvo for e in f.edges}, *alvo],
                                   dist=1e-6, plane_co=ponto, plane_no=normal)
            bm.faces.ensure_lookup_table()
            bm.faces.index_update()
            parte = [f[camada] for f in bm.faces]
            centros = [f.calc_center_median()[eixo] for f in bm.faces]
            media = lambda qual: sum(abs(c) for c, q in zip(centros, parte) if q == qual) / max(1, parte.count(qual))
            fora, dentro = (a, b) if media(a) > media(b) else (b, a)  # "fora" é acima ou, no ombro, mais longe do meio do corpo
            if eixo == 2:
                for f in bm.faces:
                    c = centros[f.index]
                    if parte[f.index] in (a, b) and abs(c - corte) < FAIXA:
                        parte[f.index] = fora if c > corte else dentro
            else:
                # Ombro: do plano para dentro é tronco. Para fora, só é braço o que está ligado ao antebraço;
                # o resto é a barriga do tronco, que passa do plano mais abaixo.
                mao = nomes.index(f"{prefixo}-antebraco" + lado)
                alem = {f.index for f in bm.faces if parte[f.index] in (a, b) and centros[f.index] * corte > 0 and abs(centros[f.index]) > abs(corte)}
                for f in bm.faces:
                    if parte[f.index] == fora:
                        parte[f.index] = dentro
                vistas = set()
                for i0 in alem:
                    if i0 in vistas:
                        continue
                    grupo, fila, braco = [], [i0], False
                    vistas.add(i0)
                    while fila:
                        g = bm.faces[fila.pop()]
                        grupo.append(g.index)
                        for e in g.edges:
                            for h in e.link_faces:
                                braco = braco or parte[h.index] == mao
                                if h.index in alem and h.index not in vistas:
                                    vistas.add(h.index)
                                    fila.append(h.index)
                    for k in grupo:
                        parte[k] = fora if braco else dentro
            cortes.append((a, b, eixo, corte))
    limpar()
    for k, (a, b, eixo, corte) in enumerate(cortes):
        for e in bm.edges:
            if {parte[g.index] for g in e.link_faces} == {a, b} and all(abs(v.co[eixo] - corte) < 1e-4 for v in e.verts):
                for v in e.verts:
                    v[costura] |= 1 << k
    print("FACES", dict(sorted(Counter(nomes[p] for p in parte).items())))

    # As tampas dos cortes, mais abaixo, usam um ponto escuro da textura.
    uv = bm.loops.layers.uv.active
    imagem = next(n.image for n in gerado.data.materials[0].node_tree.nodes if n.type == "TEX_IMAGE" and n.image.colorspace_settings.name == "sRGB")
    largura, altura = imagem.size
    pixels = imagem.pixels[:]
    escuro = min((l[uv].uv.copy() for f in list(bm.faces)[::7] for l in f.loops),
                 key=lambda t: sum(pixels[(int(t.y % 1 * (altura - 1)) * largura + int(t.x % 1 * (largura - 1))) * 4 + k] for k in range(3)))

    # Um material por parte só para a folha; o GLB sai com o material do gerado.
    textura = gerado.data.materials[0]
    cores = []
    for i, rotulo in enumerate(nomes):
        m = bpy.data.materials.new(rotulo)
        m.diffuse_color = (*colorsys.hsv_to_rgb(i / len(nomes), 0.75, 0.95), 1)
        cores.append(m)
        gerado.data.materials.append(m)
    bm.faces.index_update()
    for f in bm.faces:
        f.material_index = parte[f.index] + 1
    bm.to_mesh(gerado.data)
    bm.free()
    guardadas = {i: o for i, o in enumerate(atuais) if any(n in o.name for n in do_gabarito)}
    for i, o in enumerate(atuais):
        if i in guardadas:
            o.name, o.hide_render = "_gabarito-" + nomes[i], True
        else:
            bpy.data.objects.remove(o)

    cena = bpy.context.scene
    cena.render.engine = "BLENDER_WORKBENCH"
    cena.display.shading.light = "STUDIO"
    cena.display.shading.color_type = "MATERIAL"
    cena.render.resolution_x, cena.render.resolution_y = 700, 700
    camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    cena.collection.objects.link(camera)
    cena.camera = camera
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = (a_max.z - a_min.z) * 1.15
    centro = (g_min + g_max) / 2
    vistas = []
    for vista, d in [("frente", (0, -1, 0)), ("lado", (-1, 0, 0)), ("costas", (0, 1, 0)), ("quina", (-0.7, -0.7, 0.35))]:
        d = Vector(d).normalized()
        camera.location = centro + d * 8
        camera.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
        cena.render.filepath = str(FOLHA / f"_corte-{vista}.png")
        bpy.ops.render.render(write_still=True)
        vistas.append(bpy.data.images.load(cena.render.filepath))
    folha = bpy.data.images.new("folha", 700 * len(vistas), 700)
    px = [0.0] * (700 * len(vistas) * 700 * 4)
    for i, v in enumerate(vistas):
        dados = list(v.pixels)
        for y in range(700):
            px[(y * 700 * len(vistas) + i * 700) * 4:(y * 700 * len(vistas) + (i + 1) * 700) * 4] = dados[y * 700 * 4:(y + 1) * 700 * 4]
        Path(v.filepath).unlink()
    folha.pixels = px
    folha.filepath_raw = str(FOLHA / f"{nome}-partes.png")
    folha.file_format = "PNG"
    folha.save()

    # Separa por material, devolve o material do gerado a todas e põe a origem de cada parte na junta.
    bpy.ops.object.select_all(action="DESELECT")
    gerado.select_set(True)
    bpy.context.view_layer.objects.active = gerado
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.separate(type="MATERIAL")
    bpy.ops.object.mode_set(mode="OBJECT")
    for o in [o for o in cena.objects if o.type == "MESH"]:
        if o in guardadas.values():
            continue
        if not o.data.polygons:
            bpy.data.objects.remove(o)
            continue
        i = cores.index(o.data.materials[o.data.polygons[0].material_index])
        if i in guardadas:
            bpy.data.objects.remove(o)
            continue
        o.name = o.data.name = nomes[i]
        o.data.materials.clear()
        o.data.materials.append(textura)
        # Tampa os cortes, para não se ver o oco quando a parte gira: em cada plano de corte, uma tampa
        # com o contorno de fora dos pontos da emenda. Não depende de a malha estar fechada ali.
        peca = bmesh.new()
        peca.from_mesh(o.data)
        camada_uv, marca = peca.loops.layers.uv.active, peca.verts.layers.int["costura"]
        meio_da_peca = sum((v.co for v in peca.verts), Vector()) / len(peca.verts)
        fina = any(n in o.name for n in sem_tampa)
        tampas = [] if fina else bmesh.ops.holes_fill(peca, edges=[e for e in peca.edges if e.is_boundary and not any(v[marca] for v in e.verts)], sides=0)["faces"]
        for k, (a, b, eixo, corte) in enumerate(cortes):
            borda = [v.co.copy() for v in peca.verts if v[marca] & 1 << k] if i in (a, b) else []
            if len(borda) < 3:
                continue
            outros = [n for n in range(3) if n != eixo]
            contorno = convex_hull_2d([(p[outros[0]], p[outros[1]]) for p in borda])
            tampa = peca.faces.new([peca.verts.new(borda[n]) for n in contorno])
            tampa.normal_update()
            if (tampa.normal[eixo] > 0) == (meio_da_peca[eixo] > corte):
                tampa.normal_flip()
            tampas.append(tampa)
        for f in tampas:
            for l in f.loops:
                l[camada_uv].uv = escuro
        bmesh.ops.recalc_face_normals(peca, faces=[f for f in tampas if len(f.verts) < 3])
        bmesh.ops.triangulate(peca, faces=tampas)
        peca.to_mesh(o.data)
        peca.free()
        o.data.validate()
        junta = ao_gerado(juntas[i])
        o.data.transform(Matrix.Translation(-junta))
        o.location = junta
        print("PARTE", o.name, "junta", [round(v, 3) for v in junta], "faces", len(o.data.polygons), "tampas", len(tampas))
    bpy.data.objects.remove(camera)
    textura.name = material
    if guardadas:
        # No jogo o corpo inteiro usa um material só, com a textura do gerado. As partes do gabarito, pintadas nas quinas,
        # apontam para um canto claro e liso dela, para a textura não mexer na cor nem no relevo delas.
        quadro = np.array(pixels, np.float32).reshape(altura, largura, 4)[..., :3].mean(2)
        lado = 32
        blocos = quadro[:altura // lado * lado, :largura // lado * lado].reshape(altura // lado, lado, largura // lado, lado)
        nota = blocos.mean((1, 3)) - 6 * blocos.std((1, 3))
        by, bx = np.unravel_index(nota.argmax(), nota.shape)
        canto = Vector(((bx + 0.5) * lado / largura, (by + 0.5) * lado / altura))
        print("CANTO CLARO", [round(v, 3) for v in canto], "claridade", round(float(blocos.mean((1, 3))[by, bx]), 3))
        for i, o in guardadas.items():
            junta, mundo = ao_gerado(juntas[i]), o.matrix_world.copy()
            pontos_da_parte = [ao_gerado(mundo @ v.co) - junta for v in o.data.vertices]
            raio = max(max(abs(c) for c in q) for q in pontos_da_parte) or 1
            for v, q in zip(o.data.vertices, pontos_da_parte):
                v.co = q
            mapa = o.data.uv_layers.active or o.data.uv_layers.new(name="UVMap")
            for laco in o.data.loops:
                q = pontos_da_parte[laco.vertex_index]
                mapa.data[laco.index].uv = canto + Vector((q.x / raio * 8 / largura, q.z / raio * 8 / altura))
            o.parent = None
            o.matrix_world = Matrix.Translation(junta)
            o.name = o.data.name = nomes[i]
            o.hide_render = False
            print("PARTE", o.name, "do gabarito, junta", [round(v, 3) for v in junta], "faces", len(o.data.polygons))
    for imagem in bpy.data.images:
        if imagem.size[0] > LADO.get(imagem.colorspace_settings.name, 0) > 0:
            imagem.scale(*[LADO[imagem.colorspace_settings.name]] * 2)
    saida = PASTA.parent / f"public/modelos/{nome}.glb"
    # Sem tangentes: o three.js as calcula. Posições sem compactar, para as juntas ficarem onde estão.
    bpy.ops.export_scene.gltf(filepath=str(saida), export_format="GLB", export_apply=False, export_yup=True, export_tangents=False,
                              export_image_format="WEBP", export_image_quality=QUALIDADE)
    print("ARQUIVO", saida.stat().st_size, "bytes")
    assert saida.stat().st_size < kb * 1000, f"passou do limite de {kb} kB"
