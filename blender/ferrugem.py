"""Ferrugem, o Esmagador: um brutamontes de sucata, com punhos de prensa e uma fornalha acesa nas costas, que é o ponto fraco.

No Blender: aba Scripting > Open > este arquivo, na pasta blender do projeto > Run Script. O vilão aparece na coleção
"Ferrugem", com um objeto por parte do corpo, e é gravado em public/modelos/ferrugem.glb. O resto da cena fica como está.
Pelo terminal: blender --background --python blender/ferrugem.py

As medidas e as regras das partes estão no começo de boneco.py.
"""
import importlib
import math
import sys
from pathlib import Path

import bpy

# --- AJUSTES ---------------------------------------------------------------------------------------------------------
# nome: cor (sRGB), rugosidade, metal, brilho próprio
CORES = {
    "ferrugem": (0xA8481C, 0.72, 0.35, 0),
    "sucata": (0x6B4A38, 0.7, 0.5, 0),
    "ferro": (0x34343A, 0.55, 0.7, 0),
    "fosso": (0x111013, 0.85, 0.2, 0),
    "aco": (0x8A8D92, 0.38, 0.8, 0),
    "alerta": (0xE8A91C, 0.5, 0.2, 0),
    "brasa": (0xFF7A1E, 0.5, 0, 5),
}
# ---------------------------------------------------------------------------------------------------------------------


def pasta():
    for arquivo in [globals().get("__file__", ""), *(t.filepath for t in bpy.data.texts)]:
        p = Path(bpy.path.abspath(arquivo)).resolve().parent
        if arquivo and (p / "boneco.py").is_file():
            return p
    raise RuntimeError("Abra este arquivo pela pasta blender do projeto, onde está o boneco.py")


sys.dont_write_bytecode = True
sys.path.insert(0, str(pasta()))
import pecas  # noqa: E402
import boneco  # noqa: E402

importlib.reload(pecas)
importlib.reload(boneco)
from boneco import Boneco, de_pe  # noqa: E402
from pecas import espelho, giro  # noqa: E402


def construir():
    n = Boneco("Ferrugem", CORES)
    n.parte("quadril", 0, 0.82, 0)
    n.corpo([(0.66, 0, 0, 0.2, 0.18), (0.74, 0, 0, 0.36, 0.26), (0.92, 0, 0, 0.42, 0.3), (0.98, 0, 0, 0.34, 0.24)], ["fosso", "ferro", "fosso"], 12, 3.2, chanfro=0.015)
    n.corpo([(0.84, 0, 0, 0.45, 0.325), (0.92, 0, 0, 0.45, 0.325)], "sucata", 12, 3.2, chanfro=0.012)
    n.bloco((0.26, 0.2, 0.06), (0, 0.85, 0.32), "alerta", 0.02)
    n.bloco((0.12, 0.08, 0.03), (0, 0.85, 0.36), "ferro", 0.01)

    # Tronco: um barril curvado para a frente, com placas rebitadas no peito.
    n.parte("tronco", 0, 0.95, 0)
    n.corpo([(0.93, 0, 0, 0.3, 0.22), (1.02, 0, 0.02, 0.4, 0.3), (1.2, 0, 0.05, 0.54, 0.4), (1.45, 0, 0.06, 0.64, 0.44), (1.64, 0, 0.0, 0.58, 0.4), (1.76, 0, -0.06, 0.4, 0.28), (1.8, 0, -0.08, 0.2, 0.14)],
            ["fosso", "ferro", "ferro", "ferrugem", "ferrugem", "ferrugem"], 16, 2.8, chanfro=0.012)
    for y, z, l in ((1.05, 0.33, 0.44), (1.13, 0.39, 0.52)):
        n.bloco((l, 0.055, 0.06), (0, y, z), "sucata", 0.015)
    for s in (1, -1):
        n.placa(espelho([(0.03, -0.13), (0.34, -0.11), (0.42, 0.02), (0.38, 0.15), (0.03, 0.17)], s), 0, 0.08, "ferrugem", 0.02, 0.03, matriz=de_pe(8, y=s * 14, em=(s * 0.02, 1.33, 0.445)))
        for x, y in ((0.09, 1.23), (0.31, 1.25), (0.09, 1.42), (0.31, 1.41)):
            n.torno([(0, 0.026), (0.02, 0.022), (0.028, 0)], "aco", 6, giro(y=s * 14, em=(s * x, y, 0.525 - x * 0.2)))
        # Braçadeiras de aviso nos lados da barriga.
        for k in range(3):
            n.bloco((0.03, 0.05, 0.12), (s * (0.44 + k * 0.045), 1.08 + k * 0.065, 0.1), "alerta" if k % 2 == 0 else "ferro", 0.008)
        # Chaminés tortas.
        cano = giro(x=-16, z=-s * 12, em=(s * 0.27, 1.62, -0.3)) @ giro(x=-90)
        n.torno([(0, 0), (0, 0.085), (0.26, 0.075), (0.27, 0.095), (0.31, 0.095), (0.32, 0.075), (0.46, 0.075), (0.48, 0.1), (0.54, 0.1), (0.54, 0.07), (0.4, 0.06), (0.4, 0)],
                ["ferro", "sucata", "aco", "aco", "aco", "sucata", "ferro", "ferro", "ferro", "fosso", "brasa"], 12, cano)
    # A fornalha: moldura grossa, grades e brasa.
    n.corpo([(1.12, 0, -0.34, 0.33, 0.17), (1.2, 0, -0.38, 0.38, 0.2), (1.52, 0, -0.4, 0.38, 0.2), (1.6, 0, -0.34, 0.3, 0.16)], "ferro", 12, 4, chanfro=0.015)
    n.torno([(0, 0.27), (0.09, 0.25), (0.09, 0.2), (0.03, 0.19), (0.03, 0)], ["sucata", "aco", "fosso", "brasa"], 16, giro(y=180, em=(0, 1.36, -0.57)))
    for k in range(-2, 3):
        n.bloco((0.025, 0.38 - abs(k) * 0.05, 0.03), (k * 0.075, 1.36, -0.63), "ferro", 0.006)
    n.bloco((0.4, 0.03, 0.03), (0, 1.36, -0.645), "ferro", 0.006)

    # Cabeça: um balde blindado sem pescoço, com mandíbula de escavadeira.
    n.parte("cabeca", 0, 1.6, 0.26)
    n.corpo([(1.5, 0, 0.36, 0.15, 0.14), (1.58, 0, 0.4, 0.175, 0.17), (1.72, 0, 0.4, 0.17, 0.17), (1.82, 0, 0.37, 0.13, 0.13), (1.85, 0, 0.35, 0.07, 0.07)], ["ferro", "fosso", "sucata", "sucata"], 12, 3, chanfro=0.012)
    n.bloco((0.36, 0.055, 0.12), (0, 1.73, 0.53), "ferrugem", 0.018, giro())
    n.corpo([(1.44, 0, 0.43, 0.15, 0.13), (1.5, 0, 0.45, 0.2, 0.17), (1.58, 0, 0.45, 0.205, 0.17)], "ferrugem", 12, 3.4, chanfro=0.012)
    for k in range(-2, 3):
        n.espinho([(k * 0.07, 1.56, 0.6 - abs(k) * 0.012), (k * 0.07, 1.635, 0.61 - abs(k) * 0.012)], 0.028, "aco", 4)
    for s in (1, -1):
        n.bloco((0.1, 0.035, 0.03), (0, 0, 0), "brasa", 0.006, giro(z=s * 16, em=(s * 0.08, 1.675, 0.57)))
    n.corpo([(1.8, 0, 0.36, 0.035, 0.15), (1.9, 0, 0.33, 0.025, 0.1)], "alerta", 8, 3, chanfro=0.008)

    for s, l in ((1, "e"), (-1, "d")):
        n.parte(f"braco-{l}", s * 0.64, 1.52, 0.02)
        n.membro((s * 0.6, 1.54, 0.02), (s * 0.84, 1.02, 0.03), [(0, 0.17, 0.17), (0.5, 0.15, 0.15), (1, 0.12, 0.12)], "ferro", 12)
        n.membro((s * 0.72, 1.3, 0.14), (s * 0.82, 1.06, 0.15), [(0, 0.045, 0.045), (1, 0.045, 0.045)], "aco", 8)
        # Ombreira: a do lado direito é uma roda de serra; a outra, uma tampa com chifres de sucata.
        n.bola((s * 0.74, 1.6, 0.02), (0.29, 0.24, 0.3), "ferrugem" if s > 0 else "sucata", 14, 7, giro(x=0))
        n.corpo([(1.42, s * 0.76, 0.02, 0.27, 0.31), (1.5, s * 0.76, 0.02, 0.31, 0.33), (1.55, s * 0.75, 0.02, 0.29, 0.31)], "ferro", 14, 2.6, chanfro=0.01)
        if s > 0:
            for x, y, z, a in ((0.7, 1.8, 0.14, 0.16), (0.82, 1.78, 0.0, 0.22), (0.74, 1.79, -0.14, 0.16)):
                n.espinho([(x, y - 0.03, z), (x + 0.05, y + a * 0.6, z), (x + 0.03, y + a, z)], 0.055, "aco", 6)
        else:
            serra = giro(y=-90, x=0, em=(-0.98, 1.62, 0.02))
            dentes = [(r * math.cos(a), r * math.sin(a)) for k in range(14) for r, a in ((0.31, k * math.tau / 14), (0.24, (k + 0.25) * math.tau / 14))]
            n.placa(dentes, -0.02, 0.02, "aco", 0, base=True, matriz=giro(z=90, em=(-1.02, 1.62, 0.02)))
            n.torno([(-0.03, 0.12), (0.03, 0.12), (0.06, 0.07), (0.06, 0)], ["alerta", "ferro", "ferro"], 10, serra)

        n.parte(f"antebraco-{l}", s * 0.84, 1.04, 0.03)
        n.bola((s * 0.84, 1.03, 0.03), (0.14, 0.14, 0.15), "aco", 10, 6)
        n.membro((s * 0.85, 1.0, 0.04), (s * 0.9, 0.42, 0.12), [(0, 0.13, 0.13), (0.1, 0.19, 0.2), (0.45, 0.25, 0.26), (0.75, 0.27, 0.28), (0.85, 0.24, 0.25), (0.86, 0.17, 0.17), (1, 0.17, 0.17)],
                 ["ferro", "ferrugem", "ferrugem", "ferrugem", "aco", "fosso"], 14, 3, 0.014)
        n.membro((s * 0.88, 0.72, 0.08), (s * 0.885, 0.64, 0.09), [(0, 0.285, 0.295), (1, 0.29, 0.3)], "alerta", 14, 3, 0.012)
        for dz in (-0.12, 0.12):
            n.membro((s * 1.1, 0.9, 0.06 + dz), (s * 1.14, 0.5, 0.1 + dz), [(0, 0.03, 0.03), (0.55, 0.03, 0.03), (0.56, 0.018, 0.018), (1, 0.018, 0.018)], ["ferro", "aco", "aco"], 8)
        # Punho de prensa: palma em bloco, quatro dedos grossos e o polegar.
        mao = giro(x=-6, em=(s * 0.91, 0.27, 0.14)) @ boneco.Matrix.Scale(1.2, 4)
        n.bloco((0.38, 0.24, 0.38), (0, 0.02, 0), "ferro", 0.03, mao)
        for k in range(4):
            n.bloco((0.13, 0.17, 0.085), (-s * 0.02 + s * 0.12, -0.12, -0.145 + k * 0.097), "sucata", 0.02, mao)
            n.bloco((0.15, 0.09, 0.08), (-s * 0.03, -0.17, -0.145 + k * 0.097), "sucata", 0.018, mao)
            n.bloco((0.04, 0.08, 0.075), (s * 0.2, 0.0, -0.145 + k * 0.097), "aco", 0.012, mao)
        n.bloco((0.12, 0.12, 0.22), (-s * 0.17, -0.06, 0.16), "sucata", 0.025, mao)

        n.parte(f"coxa-{l}", s * 0.25, 0.78, 0)
        n.membro((s * 0.25, 0.82, 0), (s * 0.33, 0.42, 0.04), [(0, 0.17, 0.18), (0.5, 0.18, 0.19), (1, 0.13, 0.14)], "ferro", 12, 2.6)
        n.membro((s * 0.28, 0.76, 0.05), (s * 0.34, 0.5, 0.08), [(0, 0.17, 0.17), (0.5, 0.185, 0.18), (1, 0.15, 0.15)], "sucata", 12, 3, 0.012)

        n.parte(f"canela-{l}", s * 0.33, 0.42, 0.04)
        n.bola((s * 0.33, 0.43, 0.08), (0.15, 0.13, 0.16), "ferrugem", 10, 6)
        n.membro((s * 0.33, 0.44, 0.03), (s * 0.35, 0.1, 0.0), [(0, 0.12, 0.12), (0.3, 0.18, 0.19), (0.8, 0.22, 0.23), (1, 0.2, 0.21)], ["ferro", "ferrugem", "ferrugem"], 12, 3, 0.014)
        n.corpo([(0.0, s * 0.36, 0.08, 0.24, 0.33), (0.07, s * 0.36, 0.08, 0.25, 0.34), (0.17, s * 0.36, 0.04, 0.2, 0.25)], ["fosso", "ferro"], 12, 3.6, chanfro=0.015)
        for k in (-1, 0, 1):
            n.bloco((0.12, 0.11, 0.14), (s * 0.36 + k * 0.15, 0.06, 0.4 - abs(k) * 0.03), "aco", 0.025)
    return n


construir().exportar(pasta().parent / "public" / "modelos" / "ferrugem.glb")
