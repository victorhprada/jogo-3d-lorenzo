# Carcará — evolução de modelagem
O arquivo de produção é public/modelos/carcara.glb. Este gerador isolado reproduz a variante evoluída sem alterar as ferramentas compartilhadas pelos outros personagens. O script ../carcara.py preserva o gerador legado.

## Regenerar a partir da raiz do repositório
Blender 4.3.2 com NumPy e Python externo com Pillow/WebP:

```sh
TEXTURA=2048 AMOSTRAS=12 SAIDA=/tmp/carcara-evoluido.png.glb blender -b -P blender/carcara-evolucao/carcara.py
python blender/carcara-evolucao/corrigir_luz.py /tmp/carcara-evoluido.png.glb
python blender/carcara-evolucao/comprimir.py /tmp/carcara-evoluido.png.glb public/modelos/carcara.glb
```

A versão do jogo mantém as juntas, os nomes das peças e os efeitos. A variante cinematográfica opcional usa CINEMA=1 e TEXTURA=4096, produzindo uma malha mais pesada; não deve substituir o arquivo de produção.

## Validação
- Modelo original: 1.747.428 bytes; novo PNG: 9.736.536 bytes; novo WebP: 2.405.088 bytes.
- Geometria, UVs, normais, índices e cores por vértice idênticos entre os dois arquivos evoluídos. As texturas 2K têm compressão WebP (base, normal e ORM com perdas; mapa emissivo sem perdas).
- Carcará evoluído: 42 draw calls e 46.440 triângulos com efeitos (limite 60/70.000).
- Jogo em navegador Chromium e interface Android simulada 844 × 390: carregamento, armadura e toque; joystick e hover verificados na versão PNG de geometria idêntica.
- Download isolado a 10 Mbps/60 ms: original 1,52 s; PNG 8,04 s; WebP 2,03 s.
- FPS real não aferido: GPU por software, não um dispositivo físico.
