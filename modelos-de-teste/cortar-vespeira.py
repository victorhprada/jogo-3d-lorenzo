"""Corte de teste da Vespeira gerada no Meshy. Rode da pasta do projeto: python modelos-de-teste/cortar-vespeira.py

Grava por cima de public/modelos/vespeira.glb: enquanto a troca não estiver decidida, guarde o resultado em
modelos-de-teste/vespeira-gerada-partes.glb e desfaça com git checkout public/modelos/vespeira.glb.
Quando a troca for feita, isto vira o blender/vespeira.py, como aconteceu com o Ferrugem.

O gerado veio de blender/reduzir.py, com 7.800 triângulos, porque o low-poly do Meshy chegou sem a textura de cor.
Sem os cortes retos do quadril e do ombro: o saiote desce abaixo do quadril e a ombreira é do braço, e o plano os trocava de parte.
"""
import sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "blender"))
from gerado import BRACOS, CINTURA, PERNAS, cortar

cortar("vespeira", material="Vespeira-casca", retos=[BRACOS[0], PERNAS[0], *CINTURA], no_eixo=False, sem_tampa=("asa", "asinha"))
