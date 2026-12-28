# Jogo do Carcará

Jogo 3D no navegador: three.js, TypeScript e Vite, sem outro motor. Dois heróis (Carcará e Estrondo) e dois mundos (Porto Áureo e Asgard).
Textos do jogo, documentos, commits e scripts do Blender em português; código e comentários de `src/` em inglês.

- `npm run dev` abre o jogo, `npm test` roda os testes, `npm run build` confere os tipos e gera a versão final.
- O teste "scene stays within budget" também mede tempo: rode os testes sem outra coisa pesada ao mesmo tempo.
- `src/hero`, `src/combat`, `src/missions`, `src/city`: herói, naves inimigas, missões e vilões, cidade. `src/post.ts`: imagem final.
- `src/shop`: moedas e loja. Preços e itens em `catalog.ts`, quanto se ganha em `PAY` (`wallet.ts`). As chaves do catálogo ficam salvas no navegador de quem comprou: não renomeie.
- As skins acham as placas dos heróis pela cor da textura (`src/hero/dye.ts`). Mudou as cores no Blender, confira as skins na loja.
- `src/quality.ts`: níveis de gráficos (alto, médio, baixo) e a queda automática quando o jogo fica lento. `?graficos=baixo` força um nível.

# Modelos 3D

Todo modelo nasce de um script em `blender/`, que grava `public/modelos/<nome>.glb`. Mude o script e rode de novo; nunca edite o GLB.
O começo de cada script diz as medidas, os eixos e o que o jogo espera dele. Leia antes de mexer.

    pip install bpy                       # uma vez; precisa da versão do Python que o pacote pede
    python blender/ferrugem.py            # refaz o modelo
    python blender/conferir.py ferrugem   # mede e monta a folha de vistas

## Passo a passo

1. **Referência.** Antes de modelar, tenha imagens de frente, lado e costas, sem perspectiva, em fundo liso. Se faltar, peça.
   Tire dela as medidas em proporção à altura (cabeça, ombros, cintura, mãos) e anote no script. Não estime de olho.
2. **Formas grandes primeiro.** Silhueta e proporções certas nas quatro vistas; só depois peças, quinas e detalhes. Uma parte por vez.
3. **Confira a cada mudança.** Rode `conferir.py` com `--ref` e **abra a folha** `conferencia/<nome>.png`. Compare vista por vista:
   silhueta, proporções, cores, peças que faltam. Escreva as diferenças e corrija as maiores.
4. **Até 3 rodadas.** Se ainda não estiver bom, pare e mostre a folha, dizendo o que falta, em vez de continuar tentando.
5. **No jogo.** Rode `npm test` e veja o modelo no jogo, na distância em que ele aparece. A folha não mostra a luz nem os materiais do jogo.

## Regras

- **Medidas:** metros. Pessoas e heróis com os pés no zero e a origem entre eles; peças que giram, com a origem na junta.
- **Frente:** siga o começo do script. Vilões, naves e portal saem do Blender olhando para -Y; heróis, pedestres e carros, para +Y.
- **Nomes:** o jogo acha partes e materiais pelo nome (`Ferrugem-braco-e`, `seda-perto`). Não renomeie sem mudar `src/`.
- **Quinas:** chanfre as quinas duras (`chanfro` em `pecas.py`, `bisel` em `ferramentas.py`), com menos da metade do lado mais fino da peça.
- **Encaixe:** as peças entram um pouco umas nas outras. O que a conferência marcar com OLHE ou é de propósito ou é erro: decida olhando.
- **Materiais:** poucos e com função clara; reaproveite os do script. Cor lisa serve para objeto pequeno ou distante.
  O que fica perto da câmera precisa de variação: desgaste, sujeira ou relevo, como `ferramentas.py` pinta nos heróis e a pele faz nos vilões.
- **Formas orgânicas** (rosto, pano, pelo) saem duras quando feitas com blocos. Use formas fundidas e alisadas, como em `noel.py`, ou use o gerador 3D ("Modelos gerados no Meshy").
- **Colisão e mira** usam o tamanho dos modelos. Mudou o tamanho, procure as medidas em `src/`.

## Pele dos vilões

O desgaste dos vilões não está no GLB: é um trecho de GLSL em `src/missions/skins/<nome>.ts`, somado às cores do Blender.
`src/missions/skin.ts` explica o que o trecho lê e muda; `eclipse.ts` é o exemplo. Vilão novo: crie o arquivo e ponha em `SKINS`.
O Ferrugem é a exceção: veio com textura de um gerador 3D, e `blender/ferrugem.py` só o corta nas juntas, a partir de `blender/fontes/`. O trecho dele acerta o contraste e acende os olhos e a fornalha.
A Vespeira também: corpo gerado, com as asas do modelo de peças (`do_gabarito`, em `blender/vespeira.py`), que a pele continua desenhando.
Outro modelo gerado segue o mesmo caminho: veja "Modelos gerados no Meshy".

- Veja com `npm run dev` em `vilao.html?nome=ferrugem` (`&giro=200`, `&perto=2.4&alto=0.65`, `&fria`, `&liso` para comparar sem a pele).
- Em movimento: `&ato=walk` toca uma ação e `&ato=todos` põe todas lado a lado. Mexeu em pose ou em proporção, olhe e rode `npm test`:
  o teste "neither sinks into the ground nor floats" acusa a parte que atravessa o chão. As pernas se apoiam sozinhas; braço, capa e cauda, não.
- A luz do jogo é bem diferente, com sol baixo: confira também na cidade. No `npm run dev`, `window.game` dá acesso à cena e à câmera.
- O desgaste conta uma história e respeita o desenho: as cores do vilão continuam reconhecíveis de longe, e o que brilha fica limpo.

## Modelos gerados no Meshy

Para trocar um modelo de peças por um gerado, com textura. O Ferrugem é o exemplo pronto: siga a mesma ordem.
A geração é feita por quem tem a conta do Meshy; o resto é por script.

1. **Recortes.** `python blender/pranchas.py <nome>` grava `modelos-de-teste/pranchas/<nome>/` com uma imagem por vista,
   quadrada, em fundo branco e na mesma escala. O Meshy pede as vistas separadas, nunca uma folha com todas juntas:
   `frente.png` na visualização principal, e `cima`, `esquerda`, `tras`, `direita` e `baixo` nos campos de mesmo nome.
   Esquerda e direita são os lados do personagem. Se já houver uma prancha realista (como `imagens/soldado-*.png`), use-a.
2. **Geração.** No Meshy: multi-vista, com textura, low-poly. Baixe o low-poly em GLB; o modelo inteiro passa de 1 milhão de triângulos.
   Confira se o low-poly tem a textura de cor. Se veio só com a forma, baixe o modelo inteiro e reduza aqui:
   `python blender/reduzir.py <inteiro.glb> blender/fontes/<nome>-meshy.glb --triangulos 8000`.
3. **Fontes.** Antes de trocar, copie o modelo de peças para `blender/fontes/<nome>-gabarito.glb`: dele vêm os nomes das partes,
   as juntas e o tamanho. O gerado vai em `blender/fontes/<nome>-meshy.glb`. Os arquivos brutos do Meshy não vão para o repositório.
4. **Corte.** `blender/<nome>.py` chama `cortar` de `blender/gerado.py`, como `blender/ferrugem.py`, dizendo o material e os cortes retos.
   Abra `conferencia/<nome>-partes.png`: cada parte de uma cor, cortes nas juntas, frente para o mesmo lado do gabarito.
5. **Peso.** Texturas de 1024 px (768 nas de relevo) em WebP 60 e posições sem compactar, para as juntas não saírem do lugar.
   Não coube no limite: peça um low-poly menor ao Meshy ou diminua a textura. O limite não muda para passar.
6. **Pele.** A textura do gerado é feita para luz de estúdio. O trecho em `src/missions/skins/<nome>.ts` acerta o contraste e acende o que brilha.
7. **Conferência.** `python blender/conferir.py <nome>`, `npm test`, `vilao.html?nome=<nome>&ato=todos` e uma luta na cidade.
8. **Antes e depois.** Com a versão antiga e a nova abertas em dois `npm run dev` (a antiga num `git worktree` da main),
   `node modelos-de-teste/antes-depois.cjs <nome> <antiga> <nova>` grava as imagens de comparação, deitadas e em pé, de frente e de costas.
   Faça antes de a troca entrar na main: depois, a versão antiga só existe no histórico.

- Asa transparente, capa, halo e outras partes finas ou soltas costumam sair fundidas ao corpo, e o gerado tem um material só.
  Decida antes se a parte fica do modelo de peças (`do_gabarito`, como as asas da Vespeira) ou se vale gerar em separado.
  Para escolher olhando: `comparar.html?nome=<nome>&arquivos=<arquivo de modelos-de-teste>` põe o do jogo e os de teste lado a lado.
- Heróis: as skins acham as placas pela cor da textura e a armadura abre em peças. Teste lado a lado antes de trocar.
- Sessão na nuvem: o que ela grava só chega ao computador pelo GitHub (`git fetch origin <ramo>` e
  `git checkout FETCH_HEAD -- modelos-de-teste/pranchas`), e o GLB do Meshy chega a ela por um push ou anexado na conversa.
  Para renderizar lá: `apt-get install -y libegl1 libgl1-mesa-dri`.

## Limites

| Modelo | Triângulos | Arquivo |
|---|---|---|
| Carcará, montado e com os efeitos | 70 mil | |
| Estrondo, montado | 90 mil | |
| Vilão | 12 mil | 600 kB |
| Noel, só em dezembro | 60 mil | 2.300 kB |
| Couraçado / Ferrão / Drone | 12 mil / 6 mil / 950 | 700 / 350 / 80 kB |
| Moeda, mais de 100 por vez | 700 | 60 kB |
| Pedestre, de perto / médio / longe | 2.600 / 560 / 130 | 500 kB no total |

Quem manda são os testes em `src/`; `conferir.py` repete os números. Mudar um limite é decisão de quem pediu o modelo: não aumente para passar.
Modelo novo: ponha em `MODELOS`, no `conferir.py`, e crie o teste dele.
