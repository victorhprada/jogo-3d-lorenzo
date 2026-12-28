"""Vespeira, a Rainha do Enxame: armadura fina preta e dourada, quatro asas, olhos de inseto e um ferrão em cada braço.

O corpo não é feito de peças: veio pronto, com textura, de um gerador 3D (Meshy), a partir dos recortes em
modelos-de-teste/pranchas/vespeira/. As quatro asas continuam as do modelo de peças, que o gerado fazia claras e lisas demais.

    python blender/vespeira.py

Lê blender/fontes/vespeira-meshy.glb (o gerado, reduzido a 7.800 triângulos por blender/reduzir.py, porque o low-poly do Meshy
veio sem a textura de cor) e blender/fontes/vespeira-gabarito.glb (a Vespeira de peças: nomes das partes, juntas, tamanho e asas).
Grava public/modelos/vespeira.glb, com um objeto por parte, de nome Vespeira-<parte> e origem na junta. O corpo usa o material
Vespeira-casca, com textura; as asas, os materiais antigos Vespeira-asa, -preto e -ouro, pintados nas quinas.
O jogo acerta o contraste, acende os olhos e desenha as nervuras das asas em src/missions/skins/vespeira.ts.

O corte está em blender/gerado.py. Aqui, sem os cortes retos do quadril e do ombro: o saiote desce abaixo do quadril e a ombreira
é do braço, e o plano os trocava de parte. As asas não levam tampa. Frente para -Y, como os vilões.
Mudou o gerado: confira a folha, o peso (600 kB) e rode npm test.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gerado import BRACOS, CINTURA, PERNAS, cortar

ASAS = ("asa", "asinha")
cortar("vespeira", material="Vespeira-casca", retos=[BRACOS[0], PERNAS[0], *CINTURA], no_eixo=False, sem_tampa=ASAS, do_gabarito=ASAS)
