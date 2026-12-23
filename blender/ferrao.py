"""Ferrão: a nave inimiga pequena, um corpo fino entre duas asas caídas, com cauda longa e um canhão sob o nariz.

No Blender: aba Scripting > Open > este arquivo, na pasta blender do projeto > Run Script. A nave aparece na coleção
"Ferrao" e é gravada em public/modelos/ferrao.glb. Só essa coleção é refeita, o resto da cena fica como está.
Pelo terminal: blender --background --python blender/ferrao.py

Eixos do jogo: x para o lado, y para cima, nariz em +z. Medidas em metros.
O tamanho e o centro combinam com a mira e os acertos do jogo: mude os detalhes, mas não o tamanho total.
"""
import importlib
import math
import sys
from pathlib import Path

import bpy

# --- AJUSTES ---------------------------------------------------------------------------------------------------------
LADOS = 10          # lados dos canos e motores: mais = mais redondo e mais pesado
CHANFRO = 0.012     # largura das quinas cortadas
DESGASTE = 1.9      # quanto as quinas são mais claras que as placas (1 = igual)
QUEDA_DA_ASA = 12.6 # graus
# nome: cor (sRGB), rugosidade, metal, brilho próprio
CORES = {
    "preto": (0x25242E, 0.5, 0.5, 0),
    "fosso": (0x0E0D12, 0.8, 0.3, 0),
    "aco": (0x646976, 0.36, 0.7, 0),
    "violeta": (0x55287A, 0.34, 0.45, 0),
    "ouro": (0xC9A544, 0.28, 0.9, 0),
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
from pecas import Nave, espelho, giro  # noqa: E402


def construir():
    n = Nave("Ferrao", CORES, DESGASTE)

    # Corpo: focinho reto, peito largo e um pescoço que some na cauda.
    n.fuso([(1.13, 0.17, -0.1, 0.1), (1.09, 0.21, -0.14, 0.14), (0.72, 0.33, -0.17, 0.17), (0.35, 0.42, -0.18, 0.18), (-0.25, 0.4, -0.17, 0.17), (-0.7, 0.33, -0.15, 0.15), (-1.0, 0.13, -0.1, 0.13)], "preto", 0.4, 0.008)
    # Focinho: testa e queixo de aço em volta do olho.
    n.camadas([(-0.17, 1.17), (0.17, 1.17), (0.24, 0.98), (0.2, 0.8), (-0.2, 0.8), (-0.24, 0.98)], [(0.05, 0.0), (0.085, 0), (0.17, 0.07)], "aco", 0.009)
    n.camadas([(-0.14, 1.16), (0.14, 1.16), (0.24, 0.94), (0.16, 0.72), (-0.16, 0.72), (-0.24, 0.94)], [(-0.19, 0.06), (-0.08, 0), (-0.03, 0.01)], "aco", 0.009)
    n.luz_bloco((0.24, 0.045, 0.06), (0, 0.02, 1.15))

    # Costas: três placas em escama, frisos entre elas e uma crista dourada dentada.
    n.camadas([(-0.12, 0.76), (0.12, 0.76), (0.27, 0.22), (0.19, -0.74), (-0.19, -0.74), (-0.27, 0.22)], [(0.12, -0.01), (0.23, 0.01)], "fosso", 0, False)
    n.placa([(-0.11, 0.8), (0.11, 0.8), (0.24, 0.3), (0.08, 0.36), (-0.08, 0.36), (-0.24, 0.3)], 0.14, 0.29, "aco", CHANFRO, 0.035)
    n.placa([(-0.25, 0.26), (-0.08, 0.32), (0.08, 0.32), (0.25, 0.26), (0.23, -0.2), (0.07, -0.14), (-0.07, -0.14), (-0.23, -0.2)], 0.14, 0.32, "aco", CHANFRO, 0.035)
    n.placa([(-0.225, -0.24), (-0.07, -0.18), (0.07, -0.18), (0.225, -0.24), (0.17, -0.74), (-0.17, -0.74)], 0.14, 0.295, "violeta", CHANFRO, 0.035)
    for i, (z, h) in enumerate(((0.26, 0.05), (0.09, 0.08), (-0.08, 0.09), (-0.25, 0.09), (-0.42, 0.07), (-0.57, 0.045))):
        n.camadas([(z + 0.07, 0.3 - 0.02), (z + 0.03, 0.32 + h * 0.4), (z - 0.075, 0.32 + h), (z - 0.05, 0.28)], [(-0.02, 0), (0.02, 0)], "ouro", 0.006,
                  matriz=pecas.Matrix(((0, 1, 0, 0), (0, 0, 1, 0), (1, 0, 0, 0), (0, 0, 0, 1))))
    # Barriga: uma quilha de aço e uma saída de ar.
    n.camadas([(-0.13, 0.62), (0.13, 0.62), (0.24, 0.1), (0.18, -0.6), (-0.18, -0.6), (-0.24, 0.1)], [(-0.225, 0.05), (-0.15, 0)], "aco", CHANFRO, topo=False)
    for z in (-0.2, -0.3, -0.4):
        n.bloco((0.2, 0.012, 0.045), (0, -0.226, z), "fosso", 0)

    # Canhão: berço, luva com anéis e freio de boca oco.
    n.fuso([(0.56, 0.055, -0.31, -0.2), (0.5, 0.08, -0.33, -0.16), (0.1, 0.08, -0.33, -0.16), (0.02, 0.05, -0.27, -0.16)], "preto", 0.4, 0.006)
    n.torno([(0.4, 0), (0.4, 0.075), (0.62, 0.07), (0.64, 0.055), (0.7, 0.055), (0.7, 0.07), (0.74, 0.07), (0.74, 0.05), (0.8, 0.05), (0.8, 0.066), (0.84, 0.066), (0.84, 0.046),
             (1.18, 0.04), (1.19, 0.06), (1.24, 0.062), (1.25, 0.05), (1.28, 0.05), (1.29, 0.062), (1.35, 0.058), (1.35, 0.036), (1.27, 0.03), (1.27, 0)],
            ["preto", "preto", "aco", "aco", "aco", "aco", "aco", "aco", "aco", "aco", "aco", "aco", "preto", "preto", "ouro", "ouro", "ouro", "preto", "preto", "fosso", "fosso"], LADOS, giro(em=(0, -0.27, 0)))

    # Cauda: gomos que afinam e o leme violeta com fio de aço.
    gomos = [(-0.9, 0)]
    for i in range(6):
        z, r = -0.92 - i * 0.145, 0.105 - i * 0.012
        gomos += [(z, r * 0.8), (z - 0.03, r), (z - 0.105, r * 0.95), (z - 0.115, r * 0.72)]
    n.torno([*gomos, (-1.87, 0.03), (-1.87, 0)], ["preto"] + ["aco", "aco", "aco", "preto"] * 6 + ["aco"], 8, giro(em=(0, 0.03, 0)))
    n.camadas([(-0.3, -1.66), (0, -1.5), (0.3, -1.66), (0.05, -1.99), (-0.05, -1.99)], [(-0.028, 0.02), (-0.01, 0), (0.01, 0), (0.028, 0.02)], "violeta", 0)
    for s in (1, -1):
        n.camadas(espelho([(0.02, -1.485), (0.32, -1.65), (0.3, -1.7), (0.02, -1.56)], s), [(-0.036, 0.006), (0.036, 0.006)], "aco", 0.006)

        # Asa: membrana violeta, bordo de ataque em três placas, nervuras e ponta dourada.
        asa = giro(z=-s * QUEDA_DA_ASA)
        n.camadas(espelho([(0.28, 0.42), (0.95, 0.08), (1.63, -0.74), (1.5, -0.8), (1.12, -0.6), (0.8, -0.5), (0.55, -0.52), (0.28, -0.45)], s), [(-0.035, 0.03), (-0.008, 0), (0.008, 0), (0.035, 0.03)], "violeta", 0, matriz=asa)
        for forma in ([(0.33, 0.43), (0.6, 0.3), (0.55, 0.08), (0.33, 0.12)], [(0.63, 0.285), (0.95, 0.13), (1.12, -0.07), (0.94, -0.12), (0.58, 0.06)], [(1.14, -0.095), (1.5, -0.545), (1.4, -0.56), (0.97, -0.145)]):
            n.camadas(espelho(forma, s), [(-0.06, 0.03), (-0.02, 0), (0.02, 0), (0.06, 0.03)], "aco", 0.008, matriz=asa)
        n.camadas(espelho([(1.52, -0.57), (1.66, -0.75), (1.5, -0.81), (1.43, -0.6)], s), [(-0.045, 0.02), (0, 0), (0.045, 0.02)], "ouro", 0, matriz=asa)
        for x0, z0, x1, z1 in ((0.62, 0.05, 0.66, -0.46), (0.9, -0.1, 1.05, -0.53), (1.13, -0.3, 1.38, -0.69)):
            c, l = ((x0 + x1) / 2, (z0 + z1) / 2), math.hypot(x1 - x0, z1 - z0)
            n.bloco((0.035, 0.09, l), (0, 0, 0), "preto", 0.006, asa @ giro(y=s * math.degrees(math.atan2(x1 - x0, z1 - z0)), em=(s * c[0], 0, c[1])))
        # Ombro que prende a asa ao corpo.
        n.fuso([(0.46, 0.05, -0.09, 0.06), (0.36, 0.09, -0.13, 0.1), (-0.3, 0.09, -0.13, 0.1), (-0.42, 0.05, -0.09, 0.06)], "preto", 0.45, 0.008, giro(em=(s * 0.38, -0.05, 0)))
        n.bloco((0.02, 0.03, 0.42), (s * 0.472, -0.03, 0.02), "ouro", 0.005)

        # Olhos laterais entre frisos de aço, com placas embaixo e atrás.
        lado = giro(y=-s * 16, em=(s * 0.327, 0, 0.73))
        n.bloco((0.05, 0.03, 0.4), (0, 0.108, 0), "aco", 0.008, lado)
        n.bloco((0.045, 0.025, 0.34), (0, 0.03, 0), "aco", 0.007, lado)
        n.luz_bloco((0.036, 0.045, 0.3), (0, 0.07, 0), lado)
        n.bloco((0.04, 0.075, 0.2), (0, -0.05, 0.12), "aco", 0.01, lado)
        n.bloco((0.04, 0.075, 0.2), (0, -0.05, -0.11), "violeta", 0.01, lado)
        n.bloco((0.03, 0.09, 0.34), (s * 0.41, 0.075, 0.12), "aco", 0.01)

        # Motor: tomada de ar, cintas, bocal oco e cruz na frente da luz.
        m = giro(em=(s * 0.36, 0.04, 0))
        n.torno([(-0.34, 0), (-0.32, 0.085), (-0.26, 0.1), (-0.26, 0.128), (-0.36, 0.14), (-0.44, 0.142), (-0.45, 0.158), (-0.52, 0.16), (-0.53, 0.146), (-0.74, 0.155), (-0.75, 0.168), (-0.93, 0.158), (-0.93, 0.13), (-0.8, 0.11), (-0.8, 0)],
                ["fosso", "fosso", "aco", "aco", "preto", "ouro", "ouro", "ouro", "preto", "aco", "aco", "aco", "fosso", "fosso"], LADOS + 2, m)
        for k in range(5):
            n.bloco((0.022, 0.03, 0.2), (0, 0.155, -0.64), "aco", 0.005, m @ giro(z=72 * k), base=False)
        n.luz_disco(0.118, (s * 0.36, 0.04, -0.88), -1, 0.03, LADOS + 2)
        n.torno([(-0.92, 0), (-0.9, 0.03), (-0.84, 0.035), (-0.84, 0)], "preto", 6, m)
        for k in range(2):
            n.bloco((0.016, 0.25, 0.02), (0, 0, -0.895), "preto", 0, m @ giro(z=45 + 90 * k))
    return n


construir().exportar(pasta().parent / "public" / "modelos" / "ferrao.glb")
