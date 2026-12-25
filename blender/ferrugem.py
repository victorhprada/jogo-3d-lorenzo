"""Ferrugem, o Esmagador: um brutamontes de sucata, com punhos de prensa e uma fornalha acesa nas costas, que é o ponto fraco.

Este modelo não é feito de peças: veio pronto, com textura, de um gerador 3D (Meshy), a partir da prancha em
modelos-de-teste/ferrugem-frente.png, -lado.png e -costas.png. O script só o corta nas partes que o jogo gira.

    /Applications/Blender.app/Contents/MacOS/Blender -b --python blender/ferrugem.py

Lê blender/fontes/ferrugem-meshy.glb (o gerado, peça única, texturas de 2048) e blender/fontes/ferrugem-gabarito.glb
(o Ferrugem antigo, feito de peças: dele vêm os nomes das partes e o lugar das juntas).
Grava public/modelos/ferrugem.glb, com um objeto por parte, de nome Ferrugem-<parte> e origem na junta, um material só,
Ferrugem-lata, e texturas menores em WebP; e conferencia/ferrugem-partes.png, com cada parte de uma cor, para ver os cortes.
O jogo acerta o contraste e acende os olhos e a fornalha em src/missions/skins/ferrugem.ts.

O corte está em blender/gerado.py, que serve para qualquer modelo gerado. Aqui o gerado saiu mais estreito que o gabarito
e é esticado até a caixa dele. Frente para -Y, como os vilões.
Mudou o gerado: confira a folha, o peso (600 kB) e rode npm test.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gerado import BRACOS, CINTURA, PERNAS, cortar

cortar("ferrugem", material="Ferrugem-lata", retos=[BRACOS[0], *PERNAS, *CINTURA, BRACOS[1]])
