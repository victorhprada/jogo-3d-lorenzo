"""Prepara as artes de capas/fotos-jogo para a capa animada do jogo (src/cover.ts).

Para cada arte, grava em public/capa/:
  <nome>.webp               a imagem em Full HD, para celular e telas comuns
  <nome>-4k.webp            a mesma em 4K, para telas grandes
  <nome>-profundidade.webp  o que está perto (claro) e longe (escuro); o shader usa para mover a câmera

As artes têm 1536 x 864. O Real-ESRGAN amplia 4 vezes, recriando os detalhes; leva vários minutos por arte.
O resultado fica na pasta de ampliadas, que não vai para o projeto: apague um arquivo de lá para ampliar de novo.

    pip install onnxruntime numpy opencv-python-headless ncnn
    curl -L -o isnet.onnx https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx
    curl -L -o esrgan.zip https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-ubuntu.zip
    unzip esrgan.zip -d esrgan
    python capas/preparar-capa.py isnet.onnx esrgan/models ampliadas

Arte nova: ponha em ARTES e em SCENES, no src/cover.ts.
"""
import sys
from pathlib import Path

import cv2
import ncnn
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
ESCALA, BLOCO, SOBRA = 4, 256, 16  # a sobra evita emenda entre os blocos

rede = ncnn.Net()
rede.load_param(str(Path(sys.argv[2]) / 'realesrgan-x4plus.param'))
rede.load_model(str(Path(sys.argv[2]) / 'realesrgan-x4plus.bin'))
AMPLIADAS = Path(sys.argv[3])
AMPLIADAS.mkdir(parents=True, exist_ok=True)


def amplia(arte):
    alto, largo = arte.shape[:2]
    comum = cv2.resize(arte, (largo * ESCALA, alto * ESCALA), interpolation=cv2.INTER_LANCZOS4)
    margem = cv2.copyMakeBorder(arte, SOBRA, SOBRA, SOBRA, SOBRA, cv2.BORDER_REFLECT)
    saida = np.zeros((alto * ESCALA, largo * ESCALA, 3), np.float32)
    for y in range(0, alto, BLOCO):
        for x in range(0, largo, BLOCO):
            a, l = min(BLOCO, alto - y), min(BLOCO, largo - x)
            # O ncnn.Mat não guarda a memória do numpy: `bloco` precisa continuar vivo até o clone.
            bloco = np.ascontiguousarray(margem[y:y + a + 2 * SOBRA, x:x + l + 2 * SOBRA, ::-1].transpose(2, 0, 1), np.float32) / 255
            assert bloco.flags.c_contiguous
            passo = rede.create_extractor()
            passo.input('data', ncnn.Mat(bloco).clone())
            pronto = np.array(passo.extract('output')[1]).transpose(1, 2, 0)[:, :, ::-1]
            s = SOBRA * ESCALA
            saida[y * ESCALA:(y + a) * ESCALA, x * ESCALA:(x + l) * ESCALA] = pronto[s:s + a * ESCALA, s:s + l * ESCALA]
            onde = np.s_[y * ESCALA:(y + a) * ESCALA, x * ESCALA:(x + l) * ESCALA]
            desvio = np.abs(saida[onde] - comum[onde] / 255).mean()
            if not desvio < .06:
                raise SystemExit(f'Bloco {x},{y} saiu estragado: desvio de {desvio:.3f} da arte original')
    # Um pouco da arte original devolve o grão que o modelo alisa.
    return np.uint8(np.clip(saida * 255 * .8 + comum * .2, 0, 255))


def grava(nome, imagem, largura, qualidade):
    arquivo = SAIDA / f'{nome}.webp'
    menor = cv2.resize(imagem, (largura, largura * 9 // 16), interpolation=cv2.INTER_AREA)
    cv2.imwrite(str(arquivo), menor, [cv2.IMWRITE_WEBP_QUALITY, qualidade])
    print(arquivo.name, arquivo.stat().st_size // 1000, 'kB', flush=True)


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
    guardada = AMPLIADAS / f'{nome}.png'
    if not guardada.exists():
        cv2.imwrite(str(guardada), amplia(arte))
    grande = cv2.imread(str(guardada))
    grava(nome, grande, 1920, 82)
    grava(f'{nome}-4k', grande, 3840, 78)
    cv2.imwrite(str(SAIDA / f'{nome}-profundidade.webp'), np.uint8(np.clip(fundo, 0, 1) * 255), [cv2.IMWRITE_WEBP_QUALITY, 85])
