# Estrondo — evolução de modelagem

O arquivo de produção é `public/modelos/estrondo.glb`. Este gerador reproduz a variante evoluída sem alterar as ferramentas utilizadas pelos outros personagens. O gerador legado `../estrondo.py` continua disponível.

## Regenerar a partir da raiz do projeto

Blender 4.3.2 com NumPy e Python externo com Pillow/WebP:

```sh
TEXTURA=2048 AMOSTRAS=16 SAIDA=/tmp/estrondo-evoluido.png.glb blender -b -P blender/estrondo-evolucao/estrondo.py
python blender/estrondo-evolucao/corrigir_luz.py /tmp/estrondo-evoluido.png.glb
python blender/estrondo-evolucao/comprimir.py /tmp/estrondo-evoluido.png.glb public/modelos/estrondo.glb
```

A versão mantém juntas, nomes das peças e os encaixes do Racha-Céu e da Trovoada.
As texturas mantêm 2048 × 2048; a compressão WebP de base, normal e ORM tem perdas e a emissiva não.

## Comparação visual

```sh
ORIGINAL=/caminho/estrondo-original.glb NOVO=/tmp/estrondo-evoluido.png.glb OUTPUT=/tmp/estrondo-comparativo.png blender -b -P blender/estrondo-evolucao/render-comparacao.py
```

## Validação
- Original: 2.110.040 bytes; nova versão PNG: 10.098.992 bytes; WebP: 2.737.112 bytes.
- Rig: 88.646 triângulos antes, 86.886 depois; limite de 90.000.
- Testes de geometria, encaixe das armas e orçamento do GLB; testes de combate, voo, raio, tempestade, arremesso e supremo usando o GLB de produção sem texturas no Node.
- Chromium com interface móvel 844 × 390 e toque simulados: carregamento das texturas 2K e entrada no jogo sem erros ou avisos no console. Download isolado em rede de 10 Mbps e 60 ms: 2,34 s.
- FPS em dispositivo físico não aferido.

- PR: 25 testes direcionados aprovados e build TypeScript/Vite aprovado (aviso de tamanho de bundle existente).
