"""Prepara as artes de capas/fotos-jogo para a capa animada do jogo (src/cover.ts).

Para cada arte, grava em public/capa/:
  <nome>.webp               a imagem que aparece
  <nome>-profundidade.webp  o que está perto (claro) e longe (escuro); o shader usa para mover a câmera

    pip install onnxruntime numpy opencv-python-headless
    curl -L -o isnet.onnx https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx
    python capas/preparar-capa.py isnet.onnx

Arte nova: ponha em ARTES e em SCENES, no src/cover.ts.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort

AQUI = Path(__file__).parent
SAIDA = AQUI.parent / 'public' / 'capa'
ARTES = {
    'investida': 'Meshy_AI_Cover 1 Charge.png',
    'voo': 'Meshy_AI_Cover 2 Flight Over Porto Aureo.png',
    'trovao': 'Meshy_AI_Cover 3 Thunder in Asgard.png',
    'dupla': 'Meshy_AI_Cover 4 Back to Back.png',
    'ataque': 'Meshy_AI_Cover Combined Attack.png',
    'portal': 'Meshy_AI_Cover Dimensional Portal.png',
    'bifrost': 'Meshy_AI_Cover Estrondo Bifrost Guardian.png',
}
modelo = ort.InferenceSession(sys.argv[1])
entrada = modelo.get_inputs()[0].name
SAIDA.mkdir(parents=True, exist_ok=True)
for nome, arquivo in ARTES.items():
    arte = cv2.imread(str(AQUI / 'fotos-jogo' / arquivo))
    rgb = cv2.resize(arte, (1024, 1024))[:, :, ::-1].astype(np.float32) / 255 - .5
    heroi = modelo.run(None, {entrada: rgb.transpose(2, 0, 1)[None]})[0][0, 0]
    heroi = cv2.resize((heroi - heroi.min()) / np.ptp(heroi), (512, 288), interpolation=cv2.INTER_AREA)
    # O recorte sai com buracos na armadura e fiapos no cenário: fecha uns e apaga os outros.
    heroi = cv2.morphologyEx(np.uint8(heroi > .1), cv2.MORPH_OPEN, np.ones((7, 7)))
    heroi = cv2.morphologyEx(cv2.copyMakeBorder(heroi, 40, 40, 40, 40, cv2.BORDER_CONSTANT), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))[40:-40, 40:-40]
    # Alarga e alisa: assim o contorno do herói anda junto com ele, sem rasgar.
    heroi = cv2.GaussianBlur(np.float32(cv2.dilate(heroi, np.ones((9, 9)))), (0, 0), 7)
    # O chão chega mais perto em direção à borda de baixo.
    chao = np.linspace(-1, 1, 288, dtype=np.float32).clip(0)[:, None] * np.ones((1, 512), np.float32)
    fundo = np.maximum(heroi * .9, chao)
    cv2.imwrite(str(SAIDA / f'{nome}.webp'), arte, [cv2.IMWRITE_WEBP_QUALITY, 82])
    cv2.imwrite(str(SAIDA / f'{nome}-profundidade.webp'), np.uint8(np.clip(fundo, 0, 1) * 255), [cv2.IMWRITE_WEBP_QUALITY, 85])
    print(nome, (SAIDA / f'{nome}.webp').stat().st_size // 1000, 'kB')
