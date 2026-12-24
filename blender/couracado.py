"""Couraçado: a nave inimiga grande, uma barcaça de blindagem em camadas com torre, canhões laterais e quatro motores.

No Blender: aba Scripting > Open > este arquivo, na pasta blender do projeto > Run Script. A nave aparece na coleção
"Couracado" e é gravada em public/modelos/couracado.glb. Só essa coleção é refeita, o resto da cena fica como está.
Pelo terminal: blender --background --python blender/couracado.py

Eixos do jogo: x para o lado, y para cima, nariz em +z. O jogo desenha a nave 3 vezes maior que as medidas daqui.
O tamanho e o centro combinam com a mira e os acertos do jogo: mude os detalhes, mas não o tamanho total.
"""
import importlib
import sys
from pathlib import Path

import bpy

# --- AJUSTES ---------------------------------------------------------------------------------------------------------
LADOS = 14        # lados dos canos e motores: mais = mais redondo e mais pesado
CHANFRO = 0.016   # largura das quinas cortadas
DESGASTE = 1.9    # quanto as quinas são mais claras que as placas (1 = igual)
# nome: cor (sRGB), rugosidade, metal, brilho próprio
CORES = {
    "preto": (0x25242E, 0.5, 0.5, 0),
    "fosso": (0x0E0D12, 0.8, 0.3, 0),
    "aco": (0x646976, 0.36, 0.7, 0),
    "violeta": (0x55287A, 0.34, 0.45, 0),
    "ouro": (0xC9A544, 0.28, 0.9, 0),
    "rosa": (0xFF5CC0, 0.5, 0, 4),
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

CASCO = [(-0.45, 1.05), (0.45, 1.05), (0.95, 0.5), (0.95, -0.65), (0.6, -1), (-0.6, -1), (-0.95, -0.65), (-0.95, 0.5)]


def canhao(n, x, y, z0, z1, r, luz=False):
    """Cano com luva, anéis de resfriamento e freio de boca oco."""
    c = z1 - z0
    n.torno([(z0, 0), (z0, r * 1.25), (z0 + c * 0.2, r * 1.25), (z0 + c * 0.24, r * 0.95), (z0 + c * 0.3, r * 0.95),
             (z0 + c * 0.3, r * 1.18), (z0 + c * 0.35, r * 1.18), (z0 + c * 0.35, r * 0.85), (z0 + c * 0.4, r * 0.85),
             (z0 + c * 0.4, r * 1.12), (z0 + c * 0.45, r * 1.12), (z0 + c * 0.45, r * 0.8),
             (z0 + c * 0.74, r * 0.72), (z0 + c * 0.76, r * 1.08), (z0 + c * 0.85, r * 1.15), (z0 + c * 0.86, r * 0.92), (z0 + c * 0.89, r * 0.92), (z0 + c * 0.9, r * 1.15),
             (z1, r * 1.05), (z1, r * 0.75), (z1 - c * 0.07, r * 0.68), (z1 - c * 0.07, 0)],
            ["preto"] * 4 + ["aco"] * 3 + ["preto"] + ["aco"] * 3 + ["aco"] + ["preto", "preto"] + ["ouro"] * 3 + ["preto"] * 2 + ["fosso"] * 2,
            LADOS, giro(em=(x, y, 0)))
    if luz:
        n.luz_disco(r * 0.7, (x, y, z1 - c * 0.035), 1, 0.01, LADOS)


def motor(n, x, y, z0, z1, r0, r1, aletas):
    """Bocal oco, com cintas, aletas por fora e um miolo escuro na frente da luz."""
    c, m = z1 - z0, giro(em=(x, y, 0))
    n.torno([(z0, 0), (z0, r0), (z0 + c * 0.25, r0 * 1.08), (z0 + c * 0.27, r0 * 1.2), (z0 + c * 0.4, r0 * 1.2), (z0 + c * 0.42, r0 * 1.1),
             (z0 + c * 0.86, r1 * 0.95), (z0 + c * 0.88, r1 * 1.03), (z1, r1), (z1, r1 * 0.86), (z1 - c * 0.3, r1 * 0.7), (z1 - c * 0.3, 0)],
            ["preto", "preto", "aco", "ouro", "aco", "aco", "preto", "preto", "aco", "fosso", "fosso"], LADOS + 2, m)
    for k in range(aletas):
        n.bloco((r1 * 0.13, r1 * 0.2, abs(c) * 0.42), (0, r1 * 1.0, z0 + c * 0.65), "preto", 0.006, m @ giro(z=360 * (k + 0.5) / aletas))
    n.luz_disco(r1 * 0.8, (x, y, z1 - c * 0.12), -1, 0.03, LADOS + 2)
    n.torno([(z1 - c * 0.02, 0), (z1 - c * 0.08, r1 * 0.2), (z1 - c * 0.24, r1 * 0.26), (z1 - c * 0.24, 0)], "preto", 8, m)
    for k in range(3):
        n.bloco((r1 * 0.09, r1 * 0.8, abs(c) * 0.06), (0, r1 * 0.42, z1 - c * 0.08), "preto", 0, m @ giro(z=120 * k))


def grade(n, x, z, largura, fundo, y, laminas):
    """Saída de ar: moldura rasa com lâminas inclinadas sobre um fosso escuro."""
    l, p = largura / 2, fundo / 2
    n.placa([(x - l, z - p), (x + l, z - p), (x + l, z + p), (x - l, z + p)], y - 0.01, y + 0.006, "fosso", 0)
    for s in (-1, 1):
        n.bloco((0.03, 0.04, fundo + 0.05), (x + s * l, y + 0.01, z), "aco", 0.007, base=False)
        n.bloco((largura, 0.04, 0.03), (x, y + 0.01, z + s * p), "aco", 0.007, base=False)
    for i in range(laminas):
        n.bloco((largura - 0.03, 0.01, fundo / laminas * 0.8), (0, 0, 0), "preto", 0, giro(x=-32, em=(x, y + 0.018, z - p + fundo * (i + 0.5) / laminas)))


def construir():
    n = Nave("Couracado", CORES, DESGASTE)

    # Casco: proa em cunha, com uma cinta dourada afundada em volta de toda a nave.
    n.camadas(CASCO, [(-0.2, 0.13), (-0.1, 0.02), (-0.025, 0), (-0.02, 0.022), (0.005, 0.022), (0.01, 0), (0.1, 0.012), (0.2, 0.07)],
              ["preto", "preto", "preto", "ouro", "preto", "preto", "preto"], 0.01)

    # Rosto: testa e queixo de aço em volta dos olhos.
    n.camadas([(-0.44, 1.09), (0.44, 1.09), (0.5, 0.98), (0.42, 0.86), (-0.42, 0.86), (-0.5, 0.98)], [(0.09, 0.0), (0.125, 0), (0.2, 0.09)], "aco", 0.01)
    n.bloco((0.7, 0.028, 0.05), (0, -0.01, 1.055), "aco", 0.008)
    n.camadas([(-0.36, 1.075), (0.36, 1.075), (0.44, 0.9), (0.3, 0.7), (-0.3, 0.7), (-0.44, 0.9)], [(-0.23, 0.12), (-0.13, 0.0), (-0.1, 0.0)], "aco", 0.01)
    for x in (-0.15, 0, 0.15):
        n.bloco((0.03, 0.09, 0.05), (x, -0.165, 1.03), "ouro", 0.007, giro())
    n.luz_bloco((0.6, 0.05, 0.05), (0, 0.05, 1.055))
    n.luz_bloco((0.3, 0.04, 0.05), (0, -0.07, 1.055))

    for s in (1, -1):
        # Placas nas bochechas e nos cantos de trás.
        n.na_parede((s * 0.47, 1.028), (s * 0.94, 0.511), 0.03, 0.15, 0.035, "aco", 2, 0.03, corte=0.04)
        n.na_parede((s * 0.47, 1.028), (s * 0.94, 0.511), -0.12, -0.04, 0.03, "preto", 3, 0.03)
        n.na_parede((s * 0.94, -0.66), (s * 0.61, -0.99), 0.03, 0.14, 0.03, "aco", 1, 0.05, corte=0.04)
        n.na_parede((s * 0.94, -0.66), (s * 0.61, -0.99), -0.12, -0.04, 0.03, "violeta", 1, 0.05)

    # Convés: uma base escura, placas de aço separadas por vãos e um friso dourado em cada vão.
    n.placa([(-0.74, 0.42), (-0.4, 0.88), (0.4, 0.88), (0.74, 0.42), (0.74, -0.53), (-0.74, -0.53)], 0.19, 0.25, "fosso", 0)
    n.placa([(-0.375, 0.845), (0.375, 0.845), (0.675, 0.435), (0.03, 0.435), (0.03, 0.62), (-0.03, 0.62), (-0.03, 0.435), (-0.675, 0.435)], 0.2, 0.335, "aco", CHANFRO, 0.05)
    n.bloco((0.045, 0.06, 0.2), (0, 0.29, 0.54), "ouro", 0.008, base=False)
    for s in (1, -1):
        n.placa(espelho([(0.03, 0.385), (0.715, 0.385), (0.715, 0.06), (0.03, 0.06)], s), 0.2, 0.34, "aco", CHANFRO, 0.03)
        n.placa(espelho([(0.03, 0.01), (0.715, 0.01), (0.715, -0.3), (0.6, -0.3), (0.5, -0.2), (0.03, -0.2)], s), 0.2, 0.34, "aco", CHANFRO, 0.03)
        n.placa(espelho([(0.03, -0.25), (0.47, -0.25), (0.57, -0.35), (0.715, -0.35), (0.715, -0.44), (0.65, -0.51), (0.03, -0.51)], s), 0.2, 0.325, "violeta", CHANFRO, 0.03)
        # Segunda camada, mais curta, só nas placas do meio.
        n.placa(espelho([(0.44, 0.33), (0.62, 0.33), (0.66, 0.28), (0.66, 0.11), (0.44, 0.11)], s), 0.335, 0.362, "preto", 0.008, 0.01)
        n.placa(espelho([(0.44, -0.04), (0.66, -0.04), (0.66, -0.22), (0.6, -0.26), (0.5, -0.15), (0.44, -0.15)], s), 0.335, 0.362, "preto", 0.008, 0.01)
        for z in (0.41, 0.035):
            n.bloco((0.69, 0.08, 0.022), (s * 0.37, 0.285, z), "ouro", 0.005, base=False)
        for x, z in ((0.1, 0.34), (0.68, 0.345), (0.68, 0.1), (0.1, -0.47), (0.68, -0.03)):
            n.torno([(0, 0.015), (0.012, 0.013), (0.012, 0)], "ouro", 6, giro(x=-90, em=(s * x, 0.334 if z > -0.4 else 0.32, z)))
        grade(n, s * 0.3, -0.745, 0.42, 0.27, 0.2, 6)
        n.placa(espelho([(0.6, -0.6), (0.82, -0.6), (0.82, -0.66), (0.6, -0.86)], s), 0.19, 0.235, "aco", 0.01, 0.012)
        n.placa(espelho([(0.79, 0.4), (0.86, 0.45), (0.86, -0.5), (0.79, -0.5)], s), 0.17, 0.225, "violeta", 0.01, 0.01)
    n.bloco((0.07, 0.07, 0.36), (0, 0.22, -0.74), "aco", 0.012, base=False)

    # Torre: anel dourado, corpo facetado, blindagem dos lados, escotilha e dois canhões.
    n.torno([(0.33, 0.4), (0.365, 0.4), (0.375, 0.37), (0.375, 0)], ["preto", "ouro", "preto"], 24, giro(x=-90, em=(0, 0, -0.05)))
    torre = [(-0.15, 0.24), (0.15, 0.24), (0.31, 0.06), (0.31, -0.2), (0.17, -0.38), (-0.17, -0.38), (-0.31, -0.2), (-0.31, 0.06)]
    n.camadas(torre, [(0.37, 0.03), (0.41, 0), (0.45, 0), (0.525, 0.085)], "violeta", 0.012, base=False)
    n.placa([(-0.09, 0.07), (0.09, 0.07), (0.14, 0), (0.14, -0.14), (0.08, -0.26), (-0.08, -0.26), (-0.14, -0.14), (-0.14, 0)], 0.515, 0.54, "preto", 0.008, 0.01)
    n.torno([(0, 0.075), (0.012, 0.07), (0.012, 0.05), (0.004, 0.045), (0.004, 0)], ["ouro", "ouro", "ouro", "aco"], 12, giro(x=-90, em=(0, 0.535, -0.1)))
    for s in (1, -1):
        n.na_parede((s * 0.31, 0.05), (s * 0.31, -0.19), 0.395, 0.465, 0.03, "aco", 2, 0.025, 0.008)
        n.na_parede((s * 0.165, 0.223), (s * 0.3, 0.071), 0.395, 0.465, 0.03, "aco", 1, 0.02, 0.008)
        n.bloco((0.11, 0.12, 0.14), (s * 0.1, 0.455, 0.24), "preto", 0.018)
        canhao(n, s * 0.1, 0.46, 0.24, 0.825, 0.047)
    n.bloco((0.24, 0.06, 0.1), (0, 0.43, -0.4), "preto", 0.012)

    # Barriga: duas placas, quilha dourada e fendas acesas. Elas são do casco: a malha de luzes incha antes do tiro.
    n.camadas([(-0.32, 0.62), (0.32, 0.62), (0.52, 0.22), (0.52, -0.42), (-0.52, -0.42), (-0.52, 0.22)], [(-0.27, 0.01), (-0.19, 0)], "fosso", 0, topo=False)
    for s in (1, -1):
        n.camadas(espelho([(0.05, 0.6), (0.3, 0.6), (0.5, 0.2), (0.5, 0.02), (0.05, 0.02)], s), [(-0.34, 0.05), (-0.2, 0)], "aco", CHANFRO, topo=False)
        n.camadas(espelho([(0.05, -0.03), (0.5, -0.03), (0.5, -0.4), (0.05, -0.4)], s), [(-0.34, 0.05), (-0.2, 0)], "aco", CHANFRO, topo=False)
        n.camadas(espelho([(0.58, 0.3), (0.72, 0.3), (0.72, -0.5), (0.58, -0.5)], s), [(-0.235, 0.02), (-0.19, 0)], "violeta", 0.01, topo=False)
        n.camadas(espelho([(0.14, -0.1), (0.42, -0.1), (0.42, -0.32), (0.14, -0.32)], s), [(-0.355, 0.0), (-0.335, 0)], "preto", 0, topo=False)
        for z in (-0.16, -0.26):
            n.bloco((0.22, 0.014, 0.035), (s * 0.28, -0.356, z), "rosa", 0)
    n.bloco((0.05, 0.08, 1.0), (0, -0.3, 0.1), "ouro", 0.012)

    # Lados: suporte, cápsula violeta em perfil de cunha, saia de aço em três placas, canhão e motor.
    perfil = [(0.43, 0.06), (0.3, 0.21), (-0.4, 0.21), (-0.525, 0.1), (-0.525, -0.12), (-0.4, -0.21), (0.28, -0.21), (0.43, -0.12)]
    for s in (1, -1):
        n.bloco((0.12, 0.26, 0.7), (s * 0.95, 0, -0.05), "fosso", 0)
        # O perfil (z, y) nasce deitado e fica em pé: o que era altura vira x.
        em_pe = pecas.Matrix(((0, s, 0, s * 1.12), (0, 0, 1, 0), (1, 0, 0, 0), (0, 0, 0, 1)))
        n.camadas(perfil, [(-0.15, 0.03), (-0.12, 0), (0.09, 0), (0.15, 0.04)], "violeta", 0.012, matriz=em_pe)
        n.camadas([(z * 0.93, y * 0.75) for z, y in perfil], [(0.14, 0), (0.17, 0)], "fosso", 0, False, matriz=em_pe)
        for z0, z1, corte in ((0.3, 0.09, 0.09), (0.06, -0.18, 0), (-0.21, -0.42, -0.09)):
            meio, fr, tr = 0.25, max(corte, 0), max(-corte, 0)
            forma = [(z0, meio - fr), (z0 - fr, meio), (z1 + tr, meio), (z1, meio - tr), (z1, -meio + tr), (z1 + tr, -meio), (z0 - fr, -meio), (z0, -meio + fr)]
            forma = [p for i, p in enumerate(forma) if p != forma[i - 1]]
            n.camadas(forma, [(0.15, 0.0), (0.195, 0), (0.22, 0.035)], "aco", 0.01, matriz=em_pe)
            c = (z0 + z1) / 2
            n.bloco((0.012, 0.05, abs(z0 - z1) * 0.5), (s * 1.338, 0.09, c), "preto", 0.004)
            for y in (-0.14, 0.17):
                n.torno([(0, 0.014), (0.01, 0.012), (0.01, 0)], "ouro", 6, giro(y=s * 90, em=(s * 1.335, y, c)))
        n.bloco((0.014, 0.022, 0.66), (s * 1.322, -0.03, -0.06), "ouro", 0.004)
        n.placa(espelho([(1.04, 0.24), (1.2, 0.24), (1.2, -0.34), (1.04, -0.34)], s), 0.205, 0.235, "preto", 0.01, 0.012)
        n.bloco((0.24, 0.2, 0.12), (s * 1.12, -0.08, 0.4), "preto", 0.025)
        canhao(n, s * 1.12, -0.08, 0.42, 1.065, 0.082, True)
        motor(n, s * 1.12, 0, -0.48, -0.85, 0.14, 0.175, 6)
        motor(n, s * 0.4, 0.06, -0.93, -1.295, 0.17, 0.215, 8)
        n.bloco((0.5, 0.28, 0.08), (s * 0.4, 0.03, -0.975), "preto", 0.02)
    n.bloco((0.16, 0.12, 0.12), (0, 0.06, -1.02), "aco", 0.02)
    n.bloco((0.05, 0.16, 0.05), (0, 0.06, -1.08), "ouro", 0.01)
    return n


construir().exportar(pasta().parent / "public" / "modelos" / "couracado.glb")
