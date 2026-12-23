"""Drone comum: um corpo redondo claro com faixa ciano e três hélices em aros. Até 50 voam ao mesmo tempo, então é leve.

No Blender: aba Scripting > Open > este arquivo, na pasta blender do projeto > Run Script. O drone aparece na coleção
"Drone" e é gravado em public/modelos/drone.glb. Só essa coleção é refeita, o resto da cena fica como está.
Pelo terminal: blender --background --python blender/drone.py

Eixos do jogo: x para o lado, y para cima. Medidas em metros.
O tamanho e o centro combinam com a mira e os acertos do jogo: mude os detalhes, mas não o tamanho total.
"""
import importlib
import sys
from pathlib import Path

import bpy

# --- AJUSTES ---------------------------------------------------------------------------------------------------------
LADOS = 12        # lados do corpo: mais = mais redondo, e cada triângulo conta 50 vezes
LADOS_ARO = 14    # lados de cada aro
# nome: cor (sRGB), rugosidade, metal, brilho próprio
CORES = {
    "branco": (0xE8ECEF, 0.38, 0.15, 0),
    "grafite": (0x2B2F36, 0.45, 0.5, 0),
    "ciano": (0x18B7C9, 0.35, 0.2, 0.9),
    "lente": (0x18B7C9, 0.2, 0.1, 2.5),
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


def construir():
    n = Nave("Drone", CORES)
    de_pe = giro(x=-90)  # o eixo do torno passa a ser a altura

    # Corpo de cima para baixo: tampa, domo claro, sulco, faixa ciano, bacia escura e a lente.
    n.torno([(0.21, 0), (0.21, 0.15), (0.18, 0.3), (0.06, 0.42), (-0.06, 0.47), (-0.075, 0.55), (-0.115, 0.58), (-0.165, 0.58), (-0.205, 0.54),
             (-0.215, 0.47), (-0.38, 0.33), (-0.4, 0.2), (-0.44, 0.17), (-0.47, 0)],
            ["grafite", "grafite", "branco", "branco", "grafite", "branco", "ciano", "branco", "grafite", "grafite", "grafite", "ciano", "lente"], LADOS, de_pe)
    for i in range(3):
        b = giro(y=120 * i)
        # Braço que afina, com capa clara, e o aro de perfil em gota.
        braco = b @ giro(y=90)
        n.fuso([(0.36, 0.1, -0.06, 0.06), (1.22, 0.05, -0.03, 0.03)], "grafite", 0.5, 0, braco)
        n.placa([(-0.07, 0.4), (0.07, 0.4), (0.04, 0.8), (-0.04, 0.8)], 0.04, 0.085, "branco", 0, 0.015, matriz=braco)
        aro = b @ giro(em=(1.25, 0.05, 0)) @ de_pe
        n.torno([(-0.06, 0.41), (-0.02, 0.49), (0.12, 0.44), (0.03, 0.38)], ["grafite", "branco", "branco", "grafite"], LADOS_ARO, aro, fechado=True)
        n.torno([(-0.09, 0), (-0.07, 0.07), (0.03, 0.07), (0.07, 0)], ["grafite", "grafite", "ciano"], 6, aro)
        for k in range(3):
            n.bloco((0.33, 0.012, 0.06), (0.22, 0, 0), "grafite", 0, b @ giro(em=(1.25, 0.03, 0)) @ giro(y=120 * k + 25) @ giro(x=18))
    return n


construir().exportar(pasta().parent / "public" / "modelos" / "drone.glb")
