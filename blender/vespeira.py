"""Vespeira, a Rainha do Enxame: armadura fina preta e dourada, quatro asas, olhos de inseto e um ferrão em cada braço.

No Blender: aba Scripting > Open > este arquivo, na pasta blender do projeto > Run Script. O vilão aparece na coleção
"Vespeira", com um objeto por parte do corpo, e é gravado em public/modelos/vespeira.glb. O resto da cena fica como está.
Pelo terminal: blender --background --python blender/vespeira.py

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
    "preto": (0x1C1B22, 0.32, 0.6, 0),
    "fosso": (0x0C0B10, 0.7, 0.3, 0),
    "ouro": (0xF0A818, 0.28, 0.75, 0),
    "couro": (0x3A2A1E, 0.7, 0.1, 0),
    "aco": (0x9DA2AE, 0.25, 0.9, 0),
    "asa": (0xF6C766, 0.2, 0.1, 0.25),
    "olho": (0x9CFF2E, 0.3, 0, 3.2),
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
    n = Boneco("Vespeira", CORES)
    n.parte("quadril", 0, 1.04, 0)
    n.corpo([(0.9, 0, 0, 0.09, 0.08), (0.97, 0, 0, 0.17, 0.125), (1.05, 0, 0, 0.175, 0.125), (1.14, 0, 0, 0.115, 0.09)], ["fosso", "preto", "couro"], 14, 2.3)
    n.corpo([(1.05, 0, 0, 0.183, 0.133), (1.085, 0, 0, 0.17, 0.125)], "ouro", 14, 2.3, chanfro=0.006)
    n.placa([(-0.05, -0.2), (0, -0.27), (0.05, -0.2), (0.075, 0.03), (-0.075, 0.03)], 0, 0.02, "ouro", 0.006, 0.008, matriz=de_pe(4, em=(0, 1.05, 0.13)))
    for s in (1, -1):
        for k, a in enumerate((38, 80)):
            n.placa([(-0.06, -0.2), (0, -0.25), (0.06, -0.2), (0.075, 0.02), (-0.075, 0.02)], 0, 0.018, "preto" if k else "ouro", 0.006, 0.008, matriz=giro(y=s * a) @ de_pe(14, em=(0, 1.05, 0.15 + k * 0.015)))

    n.parte("tronco", 0, 1.14, 0)
    n.corpo([(1.12, 0, 0, 0.105, 0.085), (1.2, 0, 0, 0.115, 0.09), (1.3, 0, 0.005, 0.155, 0.115), (1.42, 0, 0, 0.19, 0.12), (1.5, 0, -0.01, 0.17, 0.1), (1.55, 0, -0.01, 0.07, 0.065), (1.6, 0, 0, 0.05, 0.05)],
            ["couro", "couro", "preto", "preto", "preto", "fosso"], 16, 2.3)
    for k in range(3):
        n.corpo([(1.135 + k * 0.05, 0, 0.004, 0.115 + k * 0.006, 0.093 + k * 0.004), (1.16 + k * 0.05, 0, 0.004, 0.118 + k * 0.007, 0.095 + k * 0.004)], "ouro", 16, 2.3, chanfro=0.005)
    # Peitoral em V, com uma joia no meio.
    for s in (1, -1):
        n.placa(espelho([(0.008, -0.1), (0.08, -0.06), (0.15, 0.02), (0.165, 0.1), (0.09, 0.12), (0.008, 0.05)], s), 0, 0.035, "ouro", 0.01, 0.016, matriz=de_pe(10, y=s * 16, em=(0, 1.37, 0.118)))
        n.placa(espelho([(0.02, 0.07), (0.1, 0.13), (0.17, 0.12), (0.15, 0.17), (0.04, 0.17)], s), 0, 0.025, "preto", 0.008, 0.01, matriz=de_pe(24, y=s * 16, em=(0, 1.37, 0.118)))
        # Gola alta e pontuda.
        n.espinho([(s * 0.1, 1.5, -0.06), (s * 0.17, 1.62, -0.1), (s * 0.2, 1.76, -0.15)], 0.045, "ouro", 6)
    n.torno([(0, 0.04), (0.02, 0.032), (0.035, 0)], ["ouro", "olho"], 6, giro(em=(0, 1.37, 0.135)))
    n.corpo([(1.24, 0, -0.1, 0.07, 0.05), (1.34, 0, -0.12, 0.11, 0.06), (1.46, 0, -0.11, 0.1, 0.06), (1.52, 0, -0.08, 0.06, 0.04)], "ouro", 10, 2.4, chanfro=0.006)

    # Cabeça: capacete liso em gota, dois olhos enormes, mandíbulas e antenas.
    n.parte("cabeca", 0, 1.6, 0)
    n.corpo([(1.58, 0, 0.03, 0.045, 0.05), (1.62, 0, 0.045, 0.07, 0.085), (1.69, 0, 0.025, 0.098, 0.115), (1.78, 0, 0.0, 0.112, 0.13), (1.86, 0, -0.02, 0.095, 0.115), (1.91, 0, -0.04, 0.055, 0.07), (1.925, 0, -0.045, 0.02, 0.03)],
            ["preto", "preto", "preto", "preto", "preto", "ouro"], 16)
    n.corpo([(1.6, 0, -0.045, 0.06, 0.07), (1.72, 0, -0.08, 0.1, 0.085), (1.86, 0, -0.1, 0.085, 0.085), (1.95, 0, -0.16, 0.035, 0.05), (1.97, 0, -0.2, 0.01, 0.012)], "ouro", 12)
    n.placa([(0, -0.07), (0.022, 0.0), (0.03, 0.1), (0, 0.15), (-0.03, 0.1), (-0.022, 0.0)], 0, 0.03, "ouro", 0.006, 0.01, matriz=de_pe(18, em=(0, 1.755, 0.122)))
    for s in (1, -1):
        n.bola((0, 0, 0), (0.05, 0.072, 0.032), "olho", 12, 6, giro(y=s * 38, z=s * 24, em=(s * 0.066, 1.735, 0.095)))
        n.espinho([(s * 0.05, 1.63, 0.1), (s * 0.055, 1.59, 0.14), (s * 0.02, 1.555, 0.155)], 0.02, "aco", 6)
        n.espinho([(s * 0.04, 1.87, 0.05), (s * 0.09, 1.99, 0.12), (s * 0.15, 2.06, 0.24), (s * 0.19, 2.05, 0.34)], 0.015, "preto", 5, 0.007)
        n.bola((s * 0.19, 2.05, 0.345), (0.017, 0.017, 0.026), "ouro", 8, 4)

    # Abdome listrado, que balança atrás e termina no ferrão.
    n.parte("cauda", 0, 1.1, -0.1)
    eixo = [(0, 1.12, -0.09), (0, 1.12, -0.2), (0, 1.07, -0.32), (0, 0.98, -0.42), (0, 0.87, -0.49), (0, 0.76, -0.52), (0, 0.66, -0.51)]
    raios = [0.055, 0.12, 0.15, 0.148, 0.122, 0.085, 0.045]
    for k, (a, b) in enumerate(zip(eixo, eixo[1:])):
        n.membro(a, b, [(-0.12, raios[k] * 0.86, raios[k] * 0.82), (0.05, raios[k] * 1.03, raios[k]), (0.95, raios[k + 1] * 1.05, raios[k + 1]), (1.1, raios[k + 1] * 0.8, raios[k + 1] * 0.8)], "ouro" if k % 2 else "preto", 12)
    n.espinho([(0, 0.68, -0.51), (0, 0.55, -0.48), (0, 0.44, -0.4)], 0.036, "aco", 8)

    for s, l in ((1, "e"), (-1, "d")):
        # Asas: painéis dourados presos a nervuras escuras, em leque.
        for nome, (x, y), pontas in (("asa", (0.07, 1.44), ((1.25, 2.12), (1.36, 1.86), (1.18, 1.62), (0.78, 1.46))), ("asinha", (0.07, 1.34), ((0.86, 1.3), (0.9, 1.08), (0.72, 0.9), (0.42, 0.98)))):
            n.parte(f"{nome}-{l}", s * x, y, -0.14)
            raiz, bordas = (x, y, -0.14), [(px, py, -0.2 - 0.05 * k) for k, (px, py) in enumerate(pontas)]
            def folha(u, v, bordas=bordas, raiz=raiz):
                t = u * (len(bordas) - 1)
                k = min(int(t), len(bordas) - 2)
                f = t - k
                a, b = bordas[k], bordas[k + 1]
                r = v * (1 + 0.05 * math.sin(math.pi * f))
                return [(raiz[i] + ((a[i] + (b[i] - a[i]) * f) - raiz[i]) * r) * (s if i == 0 else 1) + (0.03 * math.sin(math.pi * v) if i == 2 else 0) for i in range(3)]
            n.pano(lambda u, v: folha(u, 0.06 + 0.94 * v), 9, 5, 0.008, "asa", "asa", "preto")
            for k in range(len(bordas)):
                n.espinho([folha(k / (len(bordas) - 1), v) for v in (0, 0.25, 0.5, 0.75, 0.99)], 0.024 if k == 0 else 0.015, "preto", 4, 0.006)
            for v in (0.42, 0.72):
                n.espinho([folha(u, v) for u in (0, 0.17, 0.34, 0.5, 0.67, 0.84, 1)], 0.008, "preto", 4, 0.006)
            n.bola((s * x, y, -0.14), (0.035, 0.035, 0.035), "ouro", 8, 5)

        n.parte(f"braco-{l}", s * 0.215, 1.46, -0.01)
        n.membro((s * 0.2, 1.48, -0.01), (s * 0.3, 1.18, -0.02), [(0, 0.05, 0.055), (0.4, 0.052, 0.055), (1, 0.038, 0.04)], "couro", 10)
        for k in range(3):
            n.bola((0, 0, 0), (0.088 - k * 0.014, 0.05, 0.095 - k * 0.012), "preto" if k % 2 else "ouro", 12, 5, giro(z=-s * 34, em=(s * (0.235 + k * 0.024), 1.5 - k * 0.048, -0.01)))
        n.espinho([(s * 0.25, 1.52, -0.02), (s * 0.35, 1.58, -0.04), (s * 0.41, 1.68, -0.08)], 0.034, "ouro", 6)

        n.parte(f"antebraco-{l}", s * 0.3, 1.18, -0.02)
        n.bola((s * 0.3, 1.18, -0.02), (0.045, 0.045, 0.048), "ouro", 10, 5)
        n.membro((s * 0.3, 1.18, -0.02), (s * 0.34, 0.9, 0.05), [(0, 0.038, 0.04), (0.25, 0.058, 0.06), (0.8, 0.048, 0.05), (0.86, 0.056, 0.058), (0.95, 0.054, 0.056), (0.96, 0.032, 0.034)], ["preto", "preto", "ouro", "ouro", "ouro"], 12)
        n.bola((s * 0.342, 0.865, 0.06), (0.03, 0.05, 0.042), "fosso", 10, 6)
        for k in range(3):
            n.espinho([(s * 0.342, 0.84, 0.04 + k * 0.022), (s * 0.338, 0.79, 0.055 + k * 0.022), (s * 0.325, 0.755, 0.06 + k * 0.02)], 0.013, "ouro", 5)
        # O ferrão do braço, por fora do punho.
        n.membro((s * 0.365, 1.1, 0.02), (s * 0.4, 0.88, 0.075), [(0, 0.02, 0.025), (0.3, 0.036, 0.04), (1, 0.028, 0.03)], "ouro", 8, 2.6, 0.005)
        n.espinho([(s * 0.4, 0.89, 0.075), (s * 0.42, 0.72, 0.12), (s * 0.43, 0.5, 0.2)], 0.024, "aco", 6)

        n.parte(f"coxa-{l}", s * 0.095, 0.98, 0)
        n.membro((s * 0.095, 1.0, 0), (s * 0.125, 0.54, 0.02), [(0, 0.085, 0.095), (0.25, 0.088, 0.1), (0.7, 0.066, 0.075), (1, 0.05, 0.055)], ["couro", "preto", "preto"], 12)
        n.membro((s * 0.108, 0.86, 0.02), (s * 0.125, 0.62, 0.035), [(0, 0.075, 0.085), (0.4, 0.078, 0.09), (1, 0.055, 0.062)], "ouro", 12, 2.4, 0.006)
        n.parte(f"canela-{l}", s * 0.125, 0.54, 0.02)
        n.espinho([(s * 0.125, 0.5, 0.05), (s * 0.128, 0.57, 0.09), (s * 0.132, 0.66, 0.11)], 0.045, "ouro", 6)
        n.membro((s * 0.125, 0.55, 0.02), (s * 0.135, 0.09, -0.02), [(0, 0.05, 0.055), (0.25, 0.066, 0.078), (0.6, 0.05, 0.058), (0.95, 0.036, 0.04), (1, 0.04, 0.045)], "preto", 12)
        for k in range(3):
            n.membro((s * 0.128, 0.44 - k * 0.09, 0.01 - k * 0.006), (s * 0.129, 0.41 - k * 0.09, 0.008 - k * 0.006), [(0, 0.072 - k * 0.009, 0.082 - k * 0.011), (1, 0.066 - k * 0.009, 0.076 - k * 0.011)], "ouro", 12, 2, 0.004)
        n.membro((s * 0.135, 0.1, -0.03), (s * 0.14, 0.02, 0.17), [(0, 0.042, 0.045), (0.5, 0.045, 0.036), (1, 0.014, 0.012)], "preto", 10)
        n.espinho([(s * 0.135, 0.1, -0.05), (s * 0.135, 0.05, -0.075), (s * 0.135, 0.0, -0.08)], 0.02, "ouro", 6)
    return n


construir().exportar(pasta().parent / "public" / "modelos" / "vespeira.glb")
