"""Miragem, o Ilusionista: um manto sem pernas que flutua, máscara branca rachada e um halo de cacos de espelho nas costas.

No Blender: aba Scripting > Open > este arquivo, na pasta blender do projeto > Run Script. O vilão aparece na coleção
"Miragem", com um objeto por parte do corpo, e é gravado em public/modelos/miragem.glb. O resto da cena fica como está.
Pelo terminal: blender --background --python blender/miragem.py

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
    "manto": (0x2A2F78, 0.75, 0.05, 0),
    "forro": (0x7A1F6E, 0.7, 0.05, 0),
    "noite": (0x15163A, 0.8, 0.05, 0),
    "vazio": (0x05050C, 1, 0, 0),
    "mascara": (0xEDE8F2, 0.25, 0.05, 0),
    "prata": (0xB9C2D8, 0.18, 0.95, 0),
    "espelho": (0xCDE9FF, 0.06, 1, 0.08),
    "magia": (0x37F2E6, 0.4, 0, 3.6),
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
from boneco import Boneco  # noqa: E402
from pecas import giro  # noqa: E402


def construir():
    n = Boneco("Miragem", CORES)
    # Saia do manto: gomos fundos, barra em pontas e forro colorido.
    n.parte("quadril", 0, 1.1, 0)
    def saia(raio, alto, baixo, gomos, abre):
        def forma(u, v):
            a = u * math.tau
            onda = 1 + 0.13 * v * math.sin(a * gomos)
            r = (raio + abre * v ** 1.35) * onda
            y = alto - (alto - baixo) * v - 0.13 * v ** 3 * (0.5 + 0.5 * math.cos(a * gomos + 1))
            return (r * math.cos(a), y, r * math.sin(a) * 0.86 - 0.1 * v * v)
        return forma
    n.pano(saia(0.14, 1.14, 0.2, 9, 0.3), 54, 9, 0.014, lambda u, v: "prata" if 0.86 < v < 0.95 else "manto", "forro", "prata")
    n.pano(saia(0.11, 1.0, 0.16, 7, 0.2), 42, 6, 0.012, "noite", "vazio")
    n.corpo([(1.08, 0, 0, 0.17, 0.14), (1.16, 0, 0, 0.17, 0.14)], "prata", 16, chanfro=0.01)
    n.torno([(0, 0.06), (0.02, 0.055), (0.035, 0.03), (0.035, 0)], ["prata", "prata", "magia"], 8, giro(em=(0, 1.12, 0.135)))
    for s in (1, -1):
        n.pano(lambda u, v: (s * (0.02 + 0.085 * u + 0.03 * v), 1.1 - 0.62 * v - 0.05 * u, 0.15 + 0.15 * v + 0.012 * math.sin(v * 7)), 2, 6, 0.012, "forro", "forro", "prata")

    n.parte("tronco", 0, 1.16, 0)
    n.corpo([(1.12, 0, 0, 0.145, 0.115), (1.25, 0, 0, 0.165, 0.125), (1.42, 0, -0.005, 0.215, 0.14), (1.53, 0, -0.02, 0.19, 0.125), (1.6, 0, -0.02, 0.08, 0.08)], "manto", 16, 2.3)
    for s in (1, -1):
        n.pano(lambda u, v: (s * (0.015 + 0.13 * v + 0.05 * u), 1.16 + 0.4 * v, 0.128 + 0.03 * math.sin(math.pi * v) - 0.05 * v * v - 0.02 * u), 2, 6, 0.016, "forro", "forro", "prata")
    # Pelerine em duas camadas sobre os ombros.
    for alto, baixo, r, cor in ((1.56, 1.3, 0.38, "noite"), (1.6, 1.42, 0.31, "manto")):
        def pelerine(u, v, alto=alto, baixo=baixo, r=r):
            a = u * math.tau
            k = 0.09 + (r - 0.09) * math.sin(v * math.pi / 2)
            return (k * math.cos(a), alto - (alto - baixo) * v ** 2.2 - 0.05 * v ** 3 * abs(math.cos(a * 5)), k * math.sin(a) * 0.62 - 0.02)
        n.pano(pelerine, 40, 6, 0.014, lambda u, v, c=cor: "prata" if v > 0.84 else c, "vazio", "prata")
    n.torno([(0, 0.05), (0.025, 0.04), (0.035, 0)], ["prata", "magia"], 6, giro(em=(0, 1.52, 0.155)))

    # Cabeça: capuz fundo e, no escuro dele, a máscara.
    n.parte("cabeca", 0, 1.6, 0)
    def capuz(u, v):
        # u dá a volta de um lado do rosto ao outro, por trás; v sobe da nuca à ponta.
        a = (u - 0.5) * math.tau * (0.78 + 0.24 * min(1, max(0, (v - 0.55) / 0.3)))
        larg = 0.165 * math.sin(math.pi * (0.2 + 0.68 * v)) + 0.015
        fundo = 0.19 * math.sin(math.pi * (0.22 + 0.62 * v)) + 0.02
        frente = max(0, -math.cos(a)) * 0.05
        return (larg * math.sin(a), 1.55 + 0.45 * v + 0.05 * max(0, -math.cos(a)) * v, 0.0 - fundo * math.cos(a) + frente - 0.13 * max(0, v - 0.7) ** 1.0)
    n.pano(capuz, 26, 10, 0.02, "vazio", "manto", "prata")
    n.bola((0, 1.96, -0.03), (0.1, 0.045, 0.12), "manto", 12, 6)
    n.espinho([(0, 1.93, -0.1), (0, 1.97, -0.2), (0, 1.93, -0.31)], 0.085, "manto", 8)
    n.bola((0, 1.76, -0.01), (0.105, 0.15, 0.1), "vazio", 12, 8)
    antes = len(n.pontos)
    n.corpo([(1.61, 0, 0.085, 0.02, 0.025), (1.65, 0, 0.085, 0.055, 0.05), (1.71, 0, 0.075, 0.084, 0.07), (1.79, 0, 0.065, 0.094, 0.075), (1.86, 0, 0.055, 0.08, 0.065), (1.9, 0, 0.05, 0.045, 0.045)], "mascara", 16, 2.1)
    for s in (1, -1):
        olho = giro(y=s * 22, z=s * 20, em=(s * 0.04, 1.775, 0.13))
        n.bloco((0.058, 0.03, 0.02), (0, 0, 0), "vazio", 0.006, olho)
        n.bloco((0.048, 0.013, 0.012), (0, 0, 0.007), "magia", 0, olho)
        n.espinho([(s * 0.045, 1.745, 0.132), (s * 0.05, 1.7, 0.132), (s * 0.046, 1.66, 0.122)], 0.008, "magia", 4)
    # Sorriso fino e a rachadura.
    sorriso = [(-0.05, 1.69, 0.128), (-0.025, 1.672, 0.139), (0, 1.667, 0.142), (0.025, 1.672, 0.139), (0.05, 1.69, 0.128)]
    for a, b in zip(sorriso, sorriso[1:]):
        n.espinho([a, b], 0.006, "vazio", 4, 0.005)
    rachadura = [(0.02, 1.9, 0.09), (0.035, 1.865, 0.112), (0.022, 1.845, 0.127), (0.045, 1.815, 0.13)]
    for a, b in zip(rachadura, rachadura[1:]):
        n.espinho([a, b], 0.005, "vazio", 4, 0.004)
    # A máscara inteira um pouco maior e mais para fora do capuz.
    for p in n.pontos[antes:]:
        p[:] = (p.x * 1.14, 1.76 + (p.y - 1.76) * 1.12, p.z * 1.05 + 0.025)

    # Halo: um aro fino e oito cacos de espelho.
    n.parte("halo", 0, 1.58, -0.26)
    n.torno([(-0.012, 0.46), (0, 0.475), (0.012, 0.46), (0, 0.445)], "prata", 40, giro(em=(0, 1.58, -0.26)), fechado=True)
    n.torno([(-0.008, 0.395), (0, 0.402), (0.008, 0.395), (0, 0.388)], "magia", 40, giro(em=(0, 1.58, -0.26)), fechado=True)
    for k in range(8):
        g = 0.3 if k % 2 == 0 else 0.19
        n.camadas([(-0.05, 0.02), (0.03, -0.03), (0.075, 0.08), (0.012, g), (-0.045, 0.12)], [(-0.012, 0.012), (0, 0), (0.012, 0.012)], "espelho", 0, matriz=giro(em=(0, 1.58, -0.26)) @ giro(z=45 * k) @ giro(x=-90, em=(0, 0.5, 0)))

    for s, l in ((1, "e"), (-1, "d")):
        n.parte(f"braco-{l}", s * 0.2, 1.48, -0.02)
        n.membro((s * 0.17, 1.5, -0.02), (s * 0.34, 1.2, 0.0), [(0, 0.075, 0.08), (0.5, 0.075, 0.08), (1, 0.085, 0.09)], "manto", 12)
        n.parte(f"antebraco-{l}", s * 0.33, 1.21, 0)
        # Manga em sino, aberta, com a mão de prata solta dentro dela.
        cano = boneco.entre((s * 0.33, 1.24, 0), (s * 0.42, 0.82, 0.12))
        def manga(u, v):
            a = u * math.tau
            r = 0.08 + 0.1 * v ** 1.8
            return cano @ boneco.Vector((r * math.cos(a), 0.44 * v + 0.12 * v * v * max(0, -math.sin(a)), r * math.sin(a) * 1.15 - 0.05 * v * v))
        n.pano(manga, 18, 6, 0.012, "forro", lambda u, v: "prata" if v > 0.84 else "manto", "prata")
        n.bola((0, 0.4, 0.0), (0.035, 0.055, 0.045), "prata", 10, 6, cano)
        for k in range(4):
            z = (k - 1.5) * 0.024
            n.espinho([cano @ boneco.Vector(p) for p in ((0, 0.44, z), (-s * 0.012, 0.51, z * 1.4), (-s * 0.035, 0.575, z * 1.6))], 0.013, "prata", 6)
        n.espinho([cano @ boneco.Vector(p) for p in ((-s * 0.02, 0.4, 0.035), (-s * 0.05, 0.45, 0.06), (-s * 0.055, 0.5, 0.06))], 0.013, "prata", 6)
        n.bola((-s * 0.1, 0.52, 0.01), (0.045, 0.045, 0.045), "magia", 10, 6, cano)
    return n


construir().exportar(pasta().parent / "public" / "modelos" / "miragem.glb")
