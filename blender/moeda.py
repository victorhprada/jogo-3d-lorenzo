"""Moeda do jogo: um disco dourado de 1 metro com o capacete do Carcará em relevo nas duas faces.

Pelo terminal, na pasta do projeto: python blender/moeda.py
No Blender: aba Scripting > Open > este arquivo, na pasta blender do projeto > Run Script. A moeda aparece na coleção
"Moeda" e é gravada em public/modelos/moeda.glb. Só essa coleção é refeita, o resto da cena fica como está.

Eixos do jogo: x para o lado, y para cima, as faces em +z e -z. Medidas em metros.
O jogo gira a moeda em volta da altura, com a origem no centro. Mais de 100 aparecem ao mesmo tempo, então ela é leve.

Referência: public/icone.svg, em um quadro de 512. Medidas tiradas dele: capacete com 404 de largura por 428 de altura;
faixa da testa de 112 a 212; visor de 204 a 342; filtros com raio 44, a 104 do meio. ESCALA leva esse quadro para a moeda.
"""
import importlib
import math
import sys
from pathlib import Path

import bpy

# --- AJUSTES ---------------------------------------------------------------------------------------------------------
RAIO, MEIA = 0.5, 0.055   # raio da moeda e metade da espessura da borda
FUNDO = 0.03              # altura do campo, mais baixo que a borda
LADOS = 22                # lados do disco: cada triângulo conta mais de 100 vezes
ESCALA = 0.8 / 512       # do quadro do ícone para metros
# nome: cor (sRGB), rugosidade, metal, brilho próprio (para a moeda aparecer também na sombra)
CORES = {
    "ouro": (0xFFC23A, 0.28, 0.75, 0.35),
    "campo": (0xC47A12, 0.42, 0.7, 0.2),
    "relevo": (0xFFD774, 0.25, 0.7, 0.45),
    "visor": (0x6B3A08, 0.3, 0.6, 0),
}
# ---------------------------------------------------------------------------------------------------------------------


def pasta():
    for arquivo in [globals().get("__file__", ""), *(t.filepath for t in bpy.data.texts)]:
        p = Path(bpy.path.abspath(arquivo)).resolve().parent
        if arquivo and (p / "pecas.py").is_file():
            return p
    raise RuntimeError("Abra este arquivo pela pasta blender do projeto, onde está o pecas.py")


sys.dont_write_bytecode = True
sys.path.insert(0, str(pasta()))
import pecas  # noqa: E402

importlib.reload(pecas)
from pecas import Nave, giro  # noqa: E402


def icone(*pontos):
    """Pontos do ícone (y para baixo) no plano da moeda, com o capacete centrado."""
    return [((x - 256) * ESCALA, (y - 258) * ESCALA) for x, y in pontos]


def construir():
    n = Nave("Moeda", CORES, desgaste=1.15)
    # Borda alta e arredondada em volta do campo rebaixado.
    meia = [(MEIA - 0.018, RAIO), (MEIA, RAIO - 0.018), (MEIA, RAIO - 0.055), (FUNDO, RAIO - 0.075), (FUNDO, 0)]
    n.torno([(-z, r) for z, r in meia[::-1]] + meia, ["campo", "ouro", "ouro", "ouro", "ouro", "ouro", "ouro", "ouro", "campo"], LADOS)

    for lado in (0, 180):
        m = giro(y=lado) @ giro(x=90)  # as placas nascem deitadas: aqui ficam em pé, viradas para fora
        def placa(pontos, y0, y1, cor, recuo=0.006):
            n.placa(icone(*pontos), y0, y1, cor, 0, recuo, matriz=m)
        base = FUNDO - 0.004  # entra um pouco no campo
        # Protetores laterais, casco, faixa da testa, visor com a linha de luz, queixo e filtros.
        for s in (-1, 1):
            placa([(256 + s * x, y) for x, y in ((150, 206), (202, 206), (202, 330), (150, 330))], base, 0.046, "ouro")
        placa([(256, 44), (330, 58), (392, 104), (424, 180), (424, 316), (378, 420), (312, 472), (200, 472), (134, 420), (88, 316), (88, 180), (120, 104), (182, 58)], base, 0.052, "relevo")
        placa([(80, 138), (168, 118), (256, 112), (344, 118), (432, 138), (432, 206), (344, 190), (256, 184), (168, 190), (80, 206)], 0.046, 0.066, "ouro")
        placa([(102, 226), (256, 208), (410, 226), (410, 284), (348, 342), (164, 342), (102, 284)], 0.048, 0.056, "visor", 0.002)
        placa([(104, 284), (124, 284), (176, 332), (336, 332), (388, 284), (408, 284), (408, 304), (346, 362), (166, 362), (104, 304)], 0.05, 0.063, "relevo", 0.003)
        for s in (-1, 1):
            placa([(256 + s * 104 + 44 * math.cos(a), 408 + 44 * math.sin(a)) for a in (k * math.pi / 3 for k in range(6))], 0.044, 0.064, "ouro")
    return n


construir().exportar(pasta().parent / "public" / "modelos" / "moeda.glb", sombra=0.6)
