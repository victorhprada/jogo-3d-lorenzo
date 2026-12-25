"""Conferência de um modelo: mede o GLB que vai para o jogo e monta uma folha com as vistas dele abaixo da referência.

Pelo terminal, na pasta do projeto (não use dentro do Blender aberto: ele começa com uma cena vazia):
    python blender/conferir.py ferrugem
    python blender/conferir.py noel --ref frente.png lado.png costas.png
    python blender/conferir.py pedestres --objeto casaco-0 --saida folha.png
    python blender/conferir.py --todos --sem-imagem
Precisa do Blender como módulo do Python (pip install bpy). Com o programa instalado, também serve:
    blender --background --factory-startup --python-exit-code 1 --python blender/conferir.py -- ferrugem

A folha sai em conferencia/<modelo>.png, que não vai para o repositório. Colunas: frente, lado, costas e 3/4, sem perspectiva.
Linha de cima: as referências, na mesma ordem. Depois, uma linha para cada objeto conferido.

FALHA: passou do limite de triângulos ou de tamanho do arquivo; o script termina com erro.
OLHE: há peças que não encostam em nada. Pode ser de propósito (um halo que flutua), então confira na folha.
"""
import argparse
import math
import sys
import tempfile
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

# --- AJUSTES ---------------------------------------------------------------------------------------------------------
PROJETO = Path(__file__).resolve().parent.parent
LARGURA, ALTURA, AMOSTRAS = 420, 520, 24   # de cada vista
FUNDO = (0.42, 0.45, 0.49)                 # cor atrás do modelo e das referências
FOLGA = 0.004                              # vão que ainda conta como encostado, em relação ao tamanho do objeto
VISTAS = (0, 90, 180, 35)                  # frente, lado, costas e 3/4: graus em volta do modelo

# Para onde o modelo olha, nos eixos do Blender, em graus. Quem usa os eixos do jogo com a frente em +z sai olhando para -Y.
MENOS_Y, MAIS_X, MAIS_Y = 0, 90, 180
VILAO = dict(frente=MENOS_Y, triangulos=12_000, kb=600)
SOLDADO = tuple(f"imagens/soldado-{v}.png" for v in ("frente", "lado", "costas"))
# triangulos: do arquivo inteiro ou, com `por_objeto`, de cada um. Os limites repetem os dos testes em src: mude nos dois lugares.
# itens: começo do nome dos objetos que aparecem na folha, um por linha; sem isso, o modelo inteiro.
MODELOS = {
    "carcara": dict(frente=MAIS_Y, triangulos=70_000, kb=None, armadura="", refs=SOLDADO),
    "estrondo": dict(frente=MAIS_Y, triangulos=90_000, kb=None, armadura="estrondo_"),
    "ferrugem": VILAO, "vespeira": VILAO, "miragem": VILAO, "eclipse": VILAO,
    "noel": dict(frente=MENOS_Y, triangulos=60_000, kb=2300),
    "couracado": dict(frente=MENOS_Y, triangulos=12_000, kb=700),
    "ferrao": dict(frente=MENOS_Y, triangulos=6_000, kb=350),
    "drone": dict(frente=MENOS_Y, triangulos=950, kb=80),
    "moeda": dict(frente=MENOS_Y, triangulos=700, kb=60),
    "pedestres": dict(frente=MAIS_Y, kb=500, itens=("casaco-0", "vestido-0", "mochila-0"),
                      por_objeto={"-0": 2600, "-1": 560, "-2": 130}),
    "carros": dict(frente=MAIS_Y, kb=None, itens=("seda-perto", "suv-perto", "hatch-perto", "van-perto")),
    "cabeca-dragao": dict(frente=MAIS_X, triangulos=5_000, kb=300),
    "portal-valhalla": dict(frente=MENOS_Y, kb=1200, itens=("Portal",)),
    "yggdrasil": dict(frente=MENOS_Y, kb=1400, itens=("madeira",)),
}
# ---------------------------------------------------------------------------------------------------------------------


def abrir(arquivo):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(arquivo))
    bpy.context.view_layer.update()
    return [o for o in bpy.context.scene.objects if o.type == "MESH"]


def vestir(prefixo):
    """Os heróis são gravados com cada peça na própria junta. Monta o corpo como em src/hero/model.ts, com os membros dos dois lados."""
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from ferramentas import JUNTAS
    malhas, espelhar = [], Matrix.Scale(-1, 4, (1, 0, 0))
    for o in [o for o in bpy.context.scene.objects if o.type == "MESH"]:
        junta = o.name.removeprefix(prefixo)
        for fim in ("_luz", "_visor"):
            junta = junta.removesuffix(fim)
        esquerdo = junta.endswith("_esq")
        junta = junta.removesuffix("_esq")
        if junta not in JUNTAS or junta == "painel":  # as armas e os painéis de voo ficam de fora da folha
            continue
        lugar, membro = JUNTAS[junta]
        no_corpo = Matrix.Translation(lugar) @ o.matrix_world
        outro_lado = bpy.data.objects.get(f"{prefixo}{junta}_esq")
        if membro and not esquerdo and not outro_lado:
            c = o.copy()
            bpy.context.scene.collection.objects.link(c)
            c.matrix_world = espelhar @ no_corpo
            malhas.append(c)
        o.matrix_world = espelhar @ no_corpo if esquerdo else no_corpo
        malhas.append(o)
    bpy.context.view_layer.update()
    return malhas


def geometria(malhas):
    """Pontos e triângulos de todos os objetos juntos, no lugar em que estão, e de que objeto é cada triângulo."""
    pontos, faces, donos, base = [], [], [], 0
    for k, o in enumerate(malhas):
        me = o.data
        me.calc_loop_triangles()
        p, f = np.empty(len(me.vertices) * 3), np.empty(len(me.loop_triangles) * 3, np.int64)
        me.vertices.foreach_get("co", p)
        me.loop_triangles.foreach_get("vertices", f)
        m = np.array(o.matrix_world)
        pontos.append(p.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3])
        faces.append(f.reshape(-1, 3) + base)
        donos += [k] * len(me.loop_triangles)
        base += len(me.vertices)
    return np.concatenate(pontos), np.concatenate(faces), np.array(donos)


def soltas(pontos, faces, donos, malhas):
    """Grupos de peças que não encostam no resto: [(objeto, centro, tamanho, vão)], do maior para o menor."""
    tamanho = float(np.ptp(pontos, axis=0).max())
    # O GLB repete os pontos nas quinas vivas; aqui eles voltam a ser um só.
    _, unico = np.unique(np.round(pontos / (tamanho * 1e-5)).astype(np.int64), axis=0, return_inverse=True)
    faces_unidas = unico.reshape(-1)[faces]
    pai = list(range(int(unico.max()) + 1))

    def raiz(i):
        while pai[i] != i:
            pai[i] = pai[pai[i]]
            i = pai[i]
        return i

    def unir(a, b):
        pai[raiz(a)] = raiz(b)

    for a, b, c in faces_unidas.tolist():
        unir(a, b)
        unir(b, c)
    vetores = [Vector(p) for p in pontos]
    arvore = BVHTree.FromPolygons(vetores, faces.tolist())
    for a, b in arvore.overlap(arvore):
        unir(int(faces_unidas[a][0]), int(faces_unidas[b][0]))
    primeiro = faces_unidas[:, 0].tolist()
    for i, p in enumerate(vetores):
        for _, _, f, _ in arvore.find_nearest_range(p, tamanho * FOLGA):
            unir(int(unico.reshape(-1)[i]), primeiro[f])

    grupo = np.array([raiz(i) for i in primeiro])
    a, b, c = (pontos[faces[:, k]] for k in range(3))
    area = np.linalg.norm(np.cross(b - a, c - a), axis=1)
    grupos = sorted(set(grupo.tolist()), key=lambda g: -area[grupo == g].sum())
    achadas = []
    for g in grupos[1:]:
        meus = grupo == g
        resto = BVHTree.FromPolygons(vetores, faces[~meus].tolist())
        meus_pontos = pontos[np.unique(faces[meus])]
        if dentro(resto, Vector(meus_pontos[0])):  # escondida no miolo de outra peça
            continue
        vao = min(resto.find_nearest(Vector(p))[3] for p in meus_pontos)
        baixo, cima = meus_pontos.min(0), meus_pontos.max(0)
        achadas.append((malhas[donos[meus][0]].name, (baixo + cima) / 2, float((cima - baixo).max()), vao))
    return achadas


def dentro(arvore, p):
    """Um ponto cercado cruza um número ímpar de faces em qualquer direção."""
    votos = 0
    for d in (Vector((0.31, 0.52, 0.79)), Vector((-0.71, 0.23, 0.66)), Vector((0.12, -0.93, 0.35))):
        d.normalize()
        de, cruza = p, 0
        while cruza < 200:
            onde = arvore.ray_cast(de, d)[0]
            if onde is None:
                break
            cruza, de = cruza + 1, onde + d * 1e-5
        votos += cruza % 2
    return votos == 3


# --- Folha -----------------------------------------------------------------------------------------------------------
def estudio():
    cena = bpy.context.scene
    cena.render.engine = "CYCLES"
    cena.cycles.samples, cena.cycles.use_denoising, cena.cycles.max_bounces = AMOSTRAS, True, 3
    cena.render.resolution_x, cena.render.resolution_y, cena.render.resolution_percentage = LARGURA, ALTURA, 100
    cena.render.film_transparent = True
    cena.render.image_settings.file_format, cena.render.image_settings.color_mode = "PNG", "RGBA"
    cena.view_settings.view_transform = "Standard"
    mundo = bpy.data.worlds.new("Conferência")
    if not mundo.node_tree:  # antes do Blender 5 os nós precisam ser ligados
        mundo.use_nodes = True
    fundo = next(n for n in mundo.node_tree.nodes if n.type == "BACKGROUND")
    fundo.inputs[0].default_value, fundo.inputs[1].default_value = (0.8, 0.88, 1, 1), 0.7
    cena.world = mundo
    camera = bpy.data.objects.new("Câmera", bpy.data.cameras.new("Câmera"))
    camera.data.type = "ORTHO"
    # A luz anda com a câmera: todas as vistas ficam iluminadas do mesmo jeito.
    sol = bpy.data.objects.new("Sol", bpy.data.lights.new("Sol", "SUN"))
    sol.data.energy, sol.data.angle = 2.6, 0.1
    for o in (camera, sol):
        cena.collection.objects.link(o)
    cena.camera = camera
    return camera, sol


def vistas(malhas, frente, camera, sol, pasta):
    pontos = geometria(malhas)[0]
    baixo, cima = pontos.min(0), pontos.max(0)
    meio, raio = Vector((baixo + cima) / 2), float(np.linalg.norm(cima - baixo)) / 2
    mostrar = set(malhas)
    for o in bpy.context.scene.objects:
        if o.type == "MESH":
            o.hide_render = o not in mostrar
    # A mesma escala nas quatro vistas, para dar para comparar as medidas entre elas.
    largura = max(float(np.ptp(pontos @ np.array((math.cos(a), math.sin(a), 0)))) for a in map(math.radians, VISTAS))
    camera.data.ortho_scale = 1.08 * max(float(cima[2] - baixo[2]), largura * ALTURA / LARGURA)
    camera.data.clip_end = raio * 6
    saida = []
    for i, graus in enumerate(VISTAS):
        a = math.radians(graus + frente)
        alto = 0.3 if graus == 35 else 0
        de = Vector((math.sin(a), -math.cos(a), alto)).normalized()
        camera.location = meio + de * raio * 3
        camera.rotation_euler = de.to_track_quat("Z", "Y").to_euler()
        sol.rotation_euler = (camera.matrix_basis.to_3x3() @ Vector((-0.5, 0.7, 1))).to_track_quat("Z", "Y").to_euler()
        arquivo = pasta / f"vista-{i}.png"
        bpy.context.scene.render.filepath = str(arquivo)
        bpy.ops.render.render(write_still=True)
        saida.append(quadro(arquivo))
    return np.concatenate(saida, axis=1)


def quadro(arquivo):
    """A imagem inteira, encaixada em um quadro da folha."""
    img = bpy.data.images.load(str(arquivo))
    l, a = img.size
    if not l or not a:
        sys.exit(f"Não consegui ler a imagem {arquivo}")
    k = min(LARGURA / l, ALTURA / a)
    l, a = max(1, round(l * k)), max(1, round(a * k))
    if (l, a) != tuple(img.size):
        img.scale(l, a)
    p = np.empty(l * a * 4, np.float32)
    img.pixels.foreach_get(p)
    p = p.reshape(a, l, 4)
    folha = np.empty((ALTURA, LARGURA, 3), np.float32)
    folha[:] = FUNDO
    y, x = (ALTURA - a) // 2, (LARGURA - l) // 2
    folha[y:y + a, x:x + l] = p[..., :3] * p[..., 3:] + folha[y:y + a, x:x + l] * (1 - p[..., 3:])
    bpy.data.images.remove(img)
    return folha


def gravar(linhas, arquivo):
    tudo = np.concatenate(linhas[::-1], axis=0)  # no Blender, a primeira linha da imagem é a de baixo
    a, l = tudo.shape[:2]
    img = bpy.data.images.new("Folha", l, a)
    img.pixels.foreach_set(np.dstack([tudo, np.ones((a, l), np.float32)]).ravel())
    img.filepath_raw, img.file_format = str(arquivo), "PNG"
    img.save()


# --- Conferência -----------------------------------------------------------------------------------------------------
def conferir(nome, opcoes):
    regra = MODELOS.get(nome, dict(frente=MENOS_Y, kb=None))
    arquivo = PROJETO / "public" / "modelos" / f"{nome}.glb"
    if not arquivo.is_file():
        sys.exit(f"Não achei {arquivo}")
    refs = [Path(r) for r in opcoes.ref] if opcoes.ref else [PROJETO / r for r in regra.get("refs", ())]
    for r in refs:
        if not r.is_file():
            sys.exit(f"Não achei a referência {r}")
    malhas, falhas = abrir(arquivo), []
    materiais = {m.name for o in malhas for m in o.data.materials if m}
    if "armadura" in regra:
        malhas = vestir(regra["armadura"])
    conta = {}
    for o in malhas:
        o.data.calc_loop_triangles()
        conta[o.name] = len(o.data.loop_triangles)

    def limite(que, valor, maximo, unidade):
        passou = maximo is not None and valor > maximo
        if passou:
            falhas.append(que)
        print(f"  {'FALHA' if passou else 'ok   '} {que}: {valor:,.0f}{unidade}" + (f" de {maximo:,}{unidade}" if maximo is not None else " (sem limite próprio)"))

    print(f"\n{nome}")
    limite("triângulos", sum(conta.values()), regra.get("triangulos"), "")
    for fim, maximo in regra.get("por_objeto", {}).items():
        for n in sorted(n for n in conta if n.endswith(fim)):
            limite(f"triângulos de {n}", conta[n], maximo, "")
    limite("arquivo", arquivo.stat().st_size / 1000, regra["kb"], " kB")
    print(f"        materiais: {len(materiais)}; objetos: {len(malhas)}")

    itens = (opcoes.objeto,) if opcoes.objeto else regra.get("itens", ("",))
    camera_sol, linhas = None, []
    for item in itens:
        # Vale o nome do objeto ou o de quem está acima dele, como o "seda-perto" das duas metades do carro.
        grupo = [o for o in malhas if o.name.startswith(item) or (o.parent and o.parent.name.startswith(item))]
        if not grupo:
            sys.exit(f"Nenhum objeto de {nome} começa com {item!r}. Há: {', '.join(sorted(conta))}")
        pontos, faces, donos = geometria(grupo)
        l, p, a = np.ptp(pontos, axis=0)
        print(f"        {item or 'modelo'}: {l:.2f} de largura, {p:.2f} de fundo, {a:.2f} de altura; o ponto mais baixo está em {pontos[:, 2].min():.3f}")
        achadas = soltas(pontos, faces, donos, grupo)
        if achadas:
            print(f"  OLHE  {len(achadas)} grupos de peças não encostam no resto" if len(achadas) > 1 else "  OLHE  1 grupo de peças não encosta no resto")
        for onde, centro, tamanho, vao in achadas[:8]:
            print(f"          {onde}, em ({', '.join(f'{v:.2f}' for v in centro)}): {tamanho:.3f} de tamanho, a {vao:.3f} do resto")
        if len(achadas) > 8:
            print(f"          e mais {len(achadas) - 8} menores")
        if not opcoes.sem_imagem:
            saida = Path(opcoes.saida) if opcoes.saida else PROJETO / "conferencia" / f"{nome}.png"
            saida.parent.mkdir(parents=True, exist_ok=True)
            camera_sol = camera_sol or estudio()
            with tempfile.TemporaryDirectory() as pasta:
                linhas.append(vistas(grupo, regra["frente"], *camera_sol, Path(pasta)))
    if linhas:
        if refs:
            vazio = np.full((ALTURA, LARGURA, 3), FUNDO, np.float32)
            linhas.insert(0, np.concatenate(([quadro(r) for r in refs[:4]] + [vazio] * 4)[:4], axis=1))
        gravar(linhas, saida.resolve())
        print(f"        folha: {saida}" + ("" if refs else " (sem referência: passe com --ref)"))
    return falhas


def main():
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    p = argparse.ArgumentParser(description="Mede um modelo do jogo e monta a folha de vistas dele.")
    p.add_argument("modelo", nargs="?", help="nome do arquivo em public/modelos, sem .glb")
    p.add_argument("--todos", action="store_true", help="confere todos os modelos do jogo")
    p.add_argument("--ref", nargs="+", metavar="IMAGEM", help="até 4 referências, na ordem frente, lado, costas e 3/4")
    p.add_argument("--objeto", help="só os objetos cujo nome começa assim")
    p.add_argument("--saida", help="onde gravar a folha")
    p.add_argument("--sem-imagem", action="store_true", help="só mede, sem renderizar")
    opcoes = p.parse_args(args)
    if bool(opcoes.modelo) == opcoes.todos:
        p.error("diga o nome de um modelo ou use --todos")
    if opcoes.todos and (opcoes.ref or opcoes.objeto or opcoes.saida):
        p.error("--ref, --objeto e --saida servem para um modelo só")
    if opcoes.ref and len(opcoes.ref) > 4:
        p.error("são no máximo 4 referências")
    ruins = {n: f for n in (MODELOS if opcoes.todos else [opcoes.modelo]) if (f := conferir(n, opcoes))}
    print("\n" + ("Acima do limite: " + "; ".join(f"{n} ({', '.join(f)})" for n, f in ruins.items()) if ruins else "Dentro dos limites."))
    sys.exit(1 if ruins else 0)


if __name__ == "__main__":
    main()
