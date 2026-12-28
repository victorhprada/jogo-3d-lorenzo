"""Recortes de um modelo do jogo para subir num gerador 3D (Meshy): uma imagem por vista, sem perspectiva, em fundo branco.

    python blender/pranchas.py vespeira
    python blender/pranchas.py carcara estrondo --lado 2048

Grava modelos-de-teste/pranchas/<nome>/ com frente.png (a visualização principal), cima.png, esquerda.png, tras.png,
direita.png e baixo.png, todas quadradas e na mesma escala. Esquerda e direita são os lados do personagem, não de quem olha:
esquerda.png mostra o braço esquerdo dele. Em cima.png a frente do personagem aponta para baixo da imagem; em baixo.png, para cima.
Usa o estúdio de conferir.py; precisa do Blender como módulo do Python (pip install bpy).
"""
import argparse
import math
import sys
import tempfile
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import conferir
import bpy
from mathutils import Matrix, Vector

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument("modelos", nargs="+", help="nomes dos arquivos em public/modelos, sem .glb")
p.add_argument("--lado", type=int, default=1024, help="pixels de cada imagem")
opcoes = p.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else None)
conferir.LARGURA = conferir.ALTURA = opcoes.lado
conferir.AMOSTRAS, conferir.FUNDO = 48, (1, 1, 1)

for nome in opcoes.modelos:
    regra = conferir.MODELOS.get(nome, dict(frente=conferir.MENOS_Y))
    malhas = conferir.abrir(conferir.PROJETO / "public" / "modelos" / f"{nome}.glb")
    if "armadura" in regra:
        malhas = conferir.vestir(regra["armadura"])
    escolhidos = regra.get("itens")
    if escolhidos:  # arquivos com vários modelos: só o primeiro de cada, um por pasta, ficaria melhor; por ora, o primeiro
        malhas = [o for o in malhas if o.name.startswith(escolhidos[0])]
    camera, sol = conferir.estudio()
    pontos = conferir.geometria(malhas)[0]
    baixo, cima = pontos.min(0), pontos.max(0)
    meio, raio = Vector((baixo + cima) / 2), float(((cima - baixo) ** 2).sum() ** 0.5) / 2
    camera.data.ortho_scale = 1.08 * float((cima - baixo).max())
    camera.data.clip_end = raio * 6
    a = math.radians(regra["frente"])
    frente, alto = Vector((math.sin(a), -math.cos(a), 0)), Vector((0, 0, 1))
    esquerda = alto.cross(frente)  # de quem olha de frente para a câmera
    # vista: (de onde a câmera olha, o que fica para cima na imagem)
    vistas = dict(frente=(frente, alto), esquerda=(esquerda, alto), tras=(-frente, alto), direita=(-esquerda, alto),
                  cima=(alto, -frente), baixo=(-alto, frente))
    pasta = conferir.PROJETO / "modelos-de-teste" / "pranchas" / nome
    pasta.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for vista, (de, topo) in vistas.items():
            camera.matrix_world = Matrix.Translation(meio + de * raio * 3) @ Matrix((topo.cross(de), topo, de)).transposed().to_4x4()
            sol.rotation_euler = (camera.matrix_world.to_3x3() @ Vector((-0.5, 0.7, 1))).to_track_quat("Z", "Y").to_euler()
            bpy.context.scene.render.filepath = str(Path(tmp) / f"{vista}.png")
            bpy.ops.render.render(write_still=True)
            conferir.gravar([conferir.quadro(Path(tmp) / f"{vista}.png")], pasta / f"{vista}.png")
    print(f"{nome}: {pasta}")
