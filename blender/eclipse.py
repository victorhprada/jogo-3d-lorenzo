"""Barão Eclipse: armadura negra e rubra de tirano, coroa em forma de sol coberto, gola alta e uma capa até o chão.

No Blender: aba Scripting > Open > este arquivo, na pasta blender do projeto > Run Script. O vilão aparece na coleção
"Eclipse", com um objeto por parte do corpo, e é gravado em public/modelos/eclipse.glb. O resto da cena fica como está.
Pelo terminal: blender --background --python blender/eclipse.py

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
    "negro": (0x2A2734, 0.3, 0.7, 0),
    "fosso": (0x0A090D, 0.75, 0.2, 0),
    "ferro": (0x4A4854, 0.35, 0.8, 0),
    "rubro": (0x8E1220, 0.35, 0.45, 0),
    "ouro": (0xD9A63A, 0.25, 0.9, 0),
    "capa": (0x5A0A18, 0.8, 0.02, 0),
    "breu": (0x141018, 0.85, 0.02, 0),
    "coroa": (0xFF3A2A, 0.4, 0, 4.5),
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
    n = Boneco("Eclipse", CORES)
    n.parte("quadril", 0, 1.02, 0)
    n.corpo([(0.88, 0, 0, 0.12, 0.1), (0.95, 0, 0, 0.19, 0.14), (1.06, 0, 0, 0.19, 0.14), (1.14, 0, 0, 0.16, 0.12)], ["fosso", "negro", "negro"], 14, 2.6)
    n.corpo([(1.04, 0, 0, 0.2, 0.15), (1.1, 0, 0, 0.195, 0.147)], "ouro", 14, 2.6, chanfro=0.008)
    n.torno([(0, 0.055), (0.02, 0.05), (0.02, 0.035), (0.03, 0)], ["ouro", "ouro", "coroa"], 12, giro(em=(0, 1.07, 0.145)))
    n.placa([(-0.055, -0.36), (0, -0.42), (0.055, -0.36), (0.08, 0.02), (-0.08, 0.02)], 0, 0.022, "rubro", 0.008, 0.01, matriz=de_pe(4, em=(0, 1.04, 0.15)))
    n.placa([(-0.02, -0.33), (0, -0.37), (0.02, -0.33), (0.028, -0.03), (-0.028, -0.03)], 0.02, 0.03, "ouro", 0.004, 0.004, matriz=de_pe(4, em=(0, 1.04, 0.15)))
    for s in (1, -1):
        for k in range(3):
            n.placa([(-0.085, -0.13), (0.085, -0.13), (0.09, 0.0), (-0.09, 0.0)], 0, 0.024, "negro", 0.008, 0.008, matriz=giro(y=s * 66) @ de_pe(16, em=(0, 1.04 - k * 0.095, 0.17 + k * 0.024)))
            n.bloco((0.17, 0.014, 0.012), (0, 0, 0), "ouro", 0.003, giro(y=s * 66) @ giro(x=-16, em=(0, 0.918 - k * 0.095, 0.213 + k * 0.024)))

    n.parte("tronco", 0, 1.14, 0)
    n.corpo([(1.11, 0, 0, 0.15, 0.115), (1.22, 0, 0, 0.17, 0.125), (1.38, 0, 0.005, 0.245, 0.16), (1.52, 0, 0, 0.26, 0.155), (1.62, 0, -0.01, 0.2, 0.12), (1.68, 0, -0.01, 0.08, 0.08), (1.74, 0, 0, 0.065, 0.065)],
            ["fosso", "negro", "negro", "negro", "negro", "fosso"], 16, 2.6)
    for k in range(3):
        n.placa([(-0.12 - k * 0.012, -0.03), (0, -0.05), (0.12 + k * 0.012, -0.03), (0.12 + k * 0.012, 0.025), (0, 0.01), (-0.12 - k * 0.012, 0.025)], 0, 0.02, "ferro" if k % 2 else "negro", 0.006, 0.006, matriz=de_pe(2, em=(0, 1.17 + k * 0.06, 0.115 + k * 0.01)))
    # O sol coberto no peito: disco preto, borda acesa e raios de ouro.
    sol = giro(x=-4, em=(0, 1.45, 0.155))
    n.torno([(0, 0.105), (0.018, 0.1), (0.022, 0.078)], ["ouro", "coroa"], 24, sol)
    n.torno([(0.012, 0.08), (0.036, 0.074), (0.046, 0.05), (0.05, 0)], "fosso", 24, sol)
    for k in range(12):
        if k in (3, 9): continue
        n.espinho([sol @ boneco.Vector((r * math.cos(k * math.tau / 12), r * math.sin(k * math.tau / 12), z)) for r, z in ((0.1, 0.008), (0.17 if k % 2 else 0.14, -0.004))], 0.017, "ouro", 4)
    for s in (1, -1):
        n.placa(espelho([(0.09, -0.12), (0.2, -0.08), (0.245, 0.02), (0.22, 0.12), (0.1, 0.15), (0.13, 0.05), (0.125, -0.04)], s), 0, 0.035, "rubro", 0.01, 0.016, matriz=de_pe(6, y=s * 14, em=(0, 1.44, 0.15)))
        # Gola: duas folhas altas que abrem para fora.
        def gola(u, v):
            a = math.radians(38 + 118 * u)
            r = 0.13 + 0.15 * v
            return (s * r * math.sin(a), 1.62 + 0.33 * v * (0.45 + 0.55 * math.sin(math.pi * min(1, u * 0.75 + 0.12))), r * math.cos(a) * 0.95 - 0.02)
        n.pano(gola, 8, 4, 0.018, *(("negro", "rubro") if s > 0 else ("rubro", "negro")), "ouro")

    # Cabeça: elmo com fresta em V, bochechas de ouro e a coroa do eclipse atrás.
    n.parte("cabeca", 0, 1.72, 0)
    n.corpo([(1.69, 0, 0.02, 0.06, 0.065), (1.74, 0, 0.03, 0.085, 0.095), (1.82, 0, 0.015, 0.102, 0.12), (1.92, 0, 0.0, 0.106, 0.125), (2.0, 0, -0.015, 0.085, 0.1), (2.04, 0, -0.02, 0.04, 0.05)], "negro", 16, 2.4)
    n.placa([(0, -0.14), (0.03, -0.1), (0.022, 0.04), (0.04, 0.12), (0, 0.17), (-0.04, 0.12), (-0.022, 0.04), (-0.03, -0.1)], 0, 0.028, "ouro", 0.006, 0.01, matriz=de_pe(4, em=(0, 1.85, 0.128)))
    for s in (1, -1):
        n.bloco((0.078, 0.022, 0.02), (0, 0, 0), "coroa", 0.004, giro(y=s * 30, z=s * 20, em=(s * 0.056, 1.862, 0.115)))
        n.bloco((0.1, 0.022, 0.035), (0, 0, 0), "ferro", 0.006, giro(y=s * 30, z=s * 20, em=(s * 0.058, 1.888, 0.12)))
        n.placa(espelho([(0.0, -0.09), (0.03, -0.075), (0.055, 0.02), (0.045, 0.055), (0.01, 0.03)], s), 0, 0.02, "rubro", 0.005, 0.006, matriz=de_pe(2, y=s * 34, em=(s * 0.028, 1.79, 0.125)))
        for k in range(3):
            n.bloco((0.006, 0.05, 0.01), (0, 0, 0), "fosso", 0, giro(y=s * 34, em=(s * (0.045 + k * 0.014), 1.77, 0.137 - k * 0.009)))
    halo = giro(em=(0, 1.96, -0.1))
    n.torno([(-0.014, 0.2), (0.014, 0.2), (0.014, 0.165), (-0.014, 0.165)], ["ouro", "ouro", "fosso", "ouro"], 28, halo, fechado=True)
    n.torno([(-0.006, 0.168), (0.006, 0.168), (0.006, 0.15), (-0.006, 0.15)], "coroa", 28, halo, fechado=True)
    for k in range(9):
        a = math.radians(-10 + 200 * k / 8)
        g = 0.4 if k == 4 else 0.33 if k % 2 == 0 else 0.27
        n.espinho([halo @ boneco.Vector((r * math.cos(a), r * math.sin(a), 0)) for r in (0.185, (0.185 + g) / 2, g)], 0.026, "ouro" if k % 2 == 0 else "ferro", 4)

    # Capa: presa nos ombros, com dobras que abrem até o chão e a barra rasgada.
    n.parte("capa", 0, 1.62, -0.13)
    def capa(u, v):
        x = (u - 0.5) * 2
        larg = 0.27 + 0.33 * v ** 0.8
        dobra = math.cos(x * 11) * 0.045 * v
        y = 1.63 - 0.06 * abs(x) * (1 - v) - 1.56 * v + 0.07 * v ** 6 * math.cos(x * 23)
        return (x * larg, y, -0.15 - 0.03 * (1 - x * x) - 0.3 * v ** 1.4 + dobra + 0.14 * abs(x) ** 2.5 * (0.6 + 0.4 * v))
    n.pano(capa, 30, 12, 0.016, "capa", "breu", "ouro")

    for s, l in ((1, "e"), (-1, "d")):
        n.parte(f"braco-{l}", s * 0.29, 1.54, -0.01)
        n.membro((s * 0.26, 1.56, -0.01), (s * 0.38, 1.22, -0.01), [(0, 0.075, 0.08), (0.5, 0.072, 0.078), (1, 0.055, 0.06)], "fosso", 12)
        n.membro((s * 0.335, 1.38, -0.01), (s * 0.375, 1.25, -0.01), [(0, 0.08, 0.085), (0.5, 0.088, 0.093), (1, 0.072, 0.078)], "negro", 12, 2.5, 0.006)
        # Ombreiras em três folhas, com bordas de ouro e pontas.
        for k in range(3):
            m = giro(z=-s * (20 + k * 17), em=(s * (0.31 + k * 0.035), 1.585 - k * 0.055, -0.01))
            n.corpo([(-0.045, 0, 0, 0.155 - k * 0.018, 0.165 - k * 0.018), (-0.03, 0, 0, 0.158 - k * 0.018, 0.168 - k * 0.018), (0.03, 0, 0, 0.12 - k * 0.018, 0.13 - k * 0.018), (0.055, 0, 0, 0.055, 0.06)], ["ouro", "rubro" if k == 0 else "negro", "rubro" if k == 0 else "negro"], 14, 2.4, m)
        for z, a in ((0.07, 0.15), (-0.02, 0.22), (-0.1, 0.15)):
            n.espinho([(s * 0.36, 1.61, z), (s * 0.43, 1.66 + a * 0.3, z), (s * 0.455, 1.64 + a, z)], 0.036, "ferro", 6)

        n.parte(f"antebraco-{l}", s * 0.38, 1.22, -0.01)
        n.bola((s * 0.38, 1.22, -0.015), (0.062, 0.062, 0.066), "ferro", 10, 6)
        n.espinho([(s * 0.385, 1.23, -0.05), (s * 0.4, 1.25, -0.11), (s * 0.41, 1.31, -0.16)], 0.034, "ouro", 6)
        n.membro((s * 0.38, 1.21, -0.01), (s * 0.42, 0.9, 0.05), [(0, 0.058, 0.062), (0.12, 0.085, 0.09), (0.8, 0.066, 0.07), (0.82, 0.078, 0.082), (0.98, 0.09, 0.095), (0.99, 0.05, 0.055)], ["negro", "negro", "ouro", "rubro", "ouro"], 12, 2.6, 0.006)
        n.bloco((0.014, 0.16, 0.03), (0, 0, 0), "coroa", 0.003, giro(z=s * 7, x=-10, em=(s * 0.478, 1.06, 0.02)))
        n.bloco((0.055, 0.1, 0.09), (s * 0.427, 0.845, 0.06), "fosso", 0.018)
        for k in range(4):
            n.espinho([(s * 0.44, 0.81, 0.025 + k * 0.025), (s * 0.445, 0.75, 0.035 + k * 0.025), (s * 0.42, 0.69, 0.045 + k * 0.024)], 0.016, "ferro", 6)
        n.espinho([(s * 0.4, 0.86, 0.1), (s * 0.385, 0.81, 0.125), (s * 0.38, 0.765, 0.125)], 0.017, "ferro", 6)

        n.parte(f"coxa-{l}", s * 0.115, 0.96, 0)
        n.membro((s * 0.115, 0.98, 0), (s * 0.145, 0.54, 0.02), [(0, 0.095, 0.105), (0.4, 0.092, 0.1), (1, 0.06, 0.065)], "fosso", 12)
        n.membro((s * 0.125, 0.86, 0.015), (s * 0.145, 0.6, 0.03), [(0, 0.095, 0.1), (0.3, 0.1, 0.108), (1, 0.074, 0.08)], "negro", 12, 2.6, 0.008)
        n.bloco((0.03, 0.2, 0.015), (0, 0, 0), "rubro", 0.004, giro(x=6, em=(s * 0.135, 0.74, 0.128)))
        n.parte(f"canela-{l}", s * 0.145, 0.54, 0.02)
        n.espinho([(s * 0.145, 0.47, 0.06), (s * 0.147, 0.56, 0.1), (s * 0.15, 0.68, 0.125)], 0.062, "ouro", 6)
        n.membro((s * 0.145, 0.55, 0.02), (s * 0.155, 0.08, -0.01), [(0, 0.06, 0.065), (0.2, 0.082, 0.095), (0.5, 0.08, 0.09), (0.85, 0.06, 0.066), (1, 0.074, 0.08)], ["fosso", "negro", "negro", "negro"], 12, 2.5)
        n.membro((s * 0.147, 0.44, 0.035), (s * 0.155, 0.12, 0.02), [(0, 0.075, 0.088), (0.5, 0.07, 0.08), (1, 0.056, 0.066)], "rubro", 12, 3, 0.008)
        n.corpo([(0.0, s * 0.158, 0.045, 0.078, 0.155), (0.03, s * 0.158, 0.045, 0.08, 0.158), (0.1, s * 0.157, 0.0, 0.07, 0.1)], ["fosso", "negro"], 12, 2.8)
        n.espinho([(s * 0.158, 0.05, 0.14), (s * 0.158, 0.05, 0.21), (s * 0.158, 0.075, 0.26)], 0.05, "ouro", 6)
    return n


construir().exportar(pasta().parent / "public" / "modelos" / "eclipse.glb")
