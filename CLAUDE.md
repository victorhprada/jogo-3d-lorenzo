# Jogo do Carcará

Jogo 3D no navegador: three.js, TypeScript e Vite, sem outro motor. Dois heróis (Carcará e Estrondo) e dois mundos (Porto Áureo e Asgard).
Textos do jogo, documentos, commits e scripts do Blender em português; código e comentários de `src/` em inglês.

- `npm run dev` abre o jogo, `npm test` roda os testes, `npm run build` confere os tipos e gera a versão final.
- O teste "scene stays within budget" também mede tempo: rode os testes sem outra coisa pesada ao mesmo tempo.
- O site sai da `main`, pelo Vercel. Os outros ramos não geram publicação (`vercel.json`), para não gastar o limite diário do plano: rode `npm run build` e `npm test` antes do merge.
- `src/hero`, `src/combat`, `src/missions`, `src/city`: herói, naves inimigas, missões e vilões, cidade. `src/post.ts`: imagem final.
- `src/cover`: capa animada e tutorial. Abrem antes do jogo (`src/start.ts`). As artes de `public/capa` saem de `capas/preparar-capa.py`, em Full HD e em 4K (`-4k`, só em tela grande e fora do pacote sem internet).
  Mudou um controle? Mude também o tutorial, no `index.html`: teclado, controle e toque.
- Ícone do jogo: cena 3D em `src/icon.ts` (veja em `icone.html?versao=capacete`), gravada em `public/` por `capas/icone.mjs --usar <versao>`. O `icone.svg` antigo fica só como referência da moeda.
- `src/missions/campaign.ts`: uma campanha para cada mundo, em temporadas: uma por mês, com quatro capítulos, cada um com falas, missões em ordem e um vilão no fim. A tela de release lista os capítulos sozinha. O navegador guarda quantos passos foram vencidos em cada mundo: passos novos, só no fim.
- **Duas cidades, duas histórias.** Porto Áureo e Asgard têm cada uma a sua campanha, com temporadas próprias, um mês para cada uma: janeiro do Porto, fevereiro de Asgard, e assim por diante. Só os eventos especiais (Natal, Virada) valem nas duas ao mesmo tempo.
- A história de Asgard está planejada em `historia-asgard.md`: cada capítulo entra com o vilão dele. A temporada 2, para fevereiro de 2027, está em `historia-asgard-2.md`. Vilões só de Asgard ficam em `NORSE` (`villain-body.ts`).
- A temporada 2 de Porto Áureo está em `historia-porto-2.md`, um capítulo por semana. Vilões só do Porto, a partir dela, ficam em `TIDE`.
- A temporada 3 de Porto Áureo, para março de 2027, está em `historia-porto-3.md`.
- A temporada 3 de Asgard, para abril de 2027, está em `historia-asgard-3.md`.
- As temporadas de maio (Porto, `historia-porto-4.md`), junho (Asgard, `historia-asgard-4.md`) e julho de 2027 (Porto, `historia-porto-5.md`) seguem o mesmo formato.
- A temporada 5 de Asgard, para agosto de 2027, está em `historia-asgard-5.md`.
- A temporada 6 de Porto Áureo, para setembro de 2027, está em `historia-porto-6.md`.
  O Saci em 3D (`src/missions/saci.ts`) é um amigo, e não um vilão: aparece na luta do Romãozinho e ao lado dele em `personagens.html`.
- A temporada 6 de Asgard, para outubro de 2027, está em `historia-asgard-6.md`.
- A temporada 7 de Porto Áureo, para novembro de 2027, está em `historia-porto-7.md`.
- A temporada 7 de Asgard, para dezembro de 2027, está em `historia-asgard-7.md`.
- **Toda melhoria nova entra também na tela de release** (`release.html` e `src/release.ts`), na mesma entrega. Sem contagem de heróis, vilões ou itens.
- **Não conte como vencer os vilões**, nem no jogo nem na release: o `brief` deles é uma charada, e as falas só dão pistas. A resposta fica nos comentários de `villains.ts`.
- `release.html`: página de release. **Leia `design.md` antes de mudar o visual dela.** `src/release.ts` cuida do 3D, da campanha e da loja; `src/release-cards.ts`, dos cartões que reagem ao toque. Eles usam dados do jogo (mapa, falas, preços): não escreva números à mão.
- `personagens.html`: todos os personagens em 3D, com a história de cada um. Na release ficam só os principais. Textos em `src/cast.ts` (vilão novo: a história dele em `STORIES`), palco em `src/cast-stage.ts`, página em `src/characters.ts`.
- Livros dos personagens (`src/books`): textos em `books.ts`, leitor em `reader.ts`, ilustrações nas cenas de `fenrir.ts` e `carcara.ts`, com os modelos do jogo, as ferramentas de `studio.ts` e o traço de `engraving.ts` (gravura antiga) ou, com `cut` na cena, de `woodcut.ts` (xilogravura de cordel). A ave do livro do Carcará só existe ali (`bird.ts`).
  Livro novo: o texto em `BOOKS`, um arquivo de cenas somado em `scenes.ts`, com uma cena para cada página; o botão aparece sozinho em `personagens.html`. Mudou uma cena ou o modelo do personagem? Grave de novo em `public/livros`: `node capas/gravuras.mjs <nome>`, com o `npm run dev` aberto. Veja em `gravura.html?nome=fenrir-filhote`.
  O livro conta o mito inteiro, sem trancar nada, mesmo quando ele lembra a luta; só não explica a luta do jogo.
  As imagens não vão no pacote sem internet: o livro fica guardado no aparelho de quem o abre (`worker.js`).
- `historico.html`: histórico de versões, com o que cada pull request aprovado trouxe. **Todo pull request que muda o jogo põe a sua entrada no começo de `src/versions.ts`**, escrita para quem joga, sem termo técnico.
  As quatro páginas dividem `src/release.css` e `src/release-base.ts` (pílulas e temas).
  Tem tema claro e escuro: cor nova entra como variável nos dois `:root`, e a do mapa em `looks`. Confira nos dois.
- `src/offline`: jogo sem internet. O `npm run build` lista todos os arquivos em `dist/sw.js`; no `npm run dev` fica desligado.
  A versão nova entra sozinha: nas páginas, assim que termina de baixar; no jogo, só no menu e se ninguém jogou ainda, senão espera o botão `#update` (`src/start.ts`). Página nova chama `watchVersion()`.
- `src/shop`: moedas e loja. Preços e itens em `catalog.ts`, quanto se ganha em `PAY` (`wallet.ts`). As chaves do catálogo ficam salvas no navegador de quem comprou: não renomeie.
- Insígnias (`src/shop/badges.ts`, `medal.ts`): quem termina os quatro capítulos até o dia `until` da temporada (`campaign.ts`) pega a medalha de graça na loja e a vê no Perfil (`src/profile`).
  O palco 3D dela (`medal-stage.ts`) é o mesmo no Perfil e na loja; a fita só aparece nele. Para ver sozinha: `medalha.html?nome=insignia-porto-1`.
  Temporada nova: ponha o `until` e uma insígnia no catálogo. A medalha sai do desenho do catálogo, em código, e não de um script do Blender. Tudo fica só no navegador do jogador.
- Eventos especiais: nomes, datas e textos em `src/events.ts`, de onde saem o jogo (`EVENT`, em `layout.ts`), a release e o calendário (`eventos.html`, `src/event-calendar.ts`). O cartão com efeito de cada um é o `src/event-card.ts`.
  Evento novo: entrada em `EVENTS`, efeito em `EFFECTS`, missão em `PARTY` e aviso em `HELLO` (`missions.ts`), dica no menu (`<id>-dica`, no `index.html`) e insígnia do ano no catálogo. As datas não podem se cruzar: há um teste.
- Festival de Pipas, de 16 a 24/1 (`PIPAS`; `?pipas=1` ou `0` força): pipas em `src/party/kites.ts`, missão `kites`.
- Festa da Virada, em 31/12 e 1/1 (`VIRADA`; `?virada=1` ou `0` força): noite em `materials.ts`, fogos e contagem em `src/party`, missão `fireworks`, que só existe na festa (`PARTY`).
  Um evento de cada vez: na release só aparece o que está em cartaz. O calendário mostra todos, mas a insígnia é surpresa até o evento começar (`shownOn`, em `badges.ts`).
  A insígnia de um evento tem `party`, com os dias, no lugar de `world` e `season`. Ano novo, insígnia nova no catálogo.
- Cada item da loja tem um jeito próprio, tudo no catálogo: `finish` nas skins (`src/hero/dye.ts`), `style` nos rastros (`createTrails`, em `effects.ts`), `paint` e `glow` nos companheiros.
- Lembranças (`src/shop/keepsake.ts`): a estatueta de cada item, que quem comprou abre em 3D no próprio aparelho (`ar.ts`: câmera no celular, arquivo no computador).
  Os arquivos ficam em `public/loja/<item>.glb`. **Mudou um item, a medalha ou o modelo do Carcará ou de uma nave? Grave de novo:** `node loja/lembrancas.mjs`, com o `npm run dev` aberto.
  Veja em `lembranca.html?nome=skin-gelo` (`&arquivo` mostra o arquivo já gravado). Só materiais simples: o que o jogo faz por shader é pintado na textura ou nos cantos. Não ficam guardadas para jogar sem internet.
- As skins acham as placas dos heróis pela cor da textura (`src/hero/dye.ts`). Mudou as cores no Blender, confira as skins na loja.
- `src/quality.ts`: níveis de gráficos (alto, médio, baixo) e a queda automática quando o jogo fica lento. `?graficos=baixo` força um nível.

# Modelos 3D

Todo modelo nasce de um script em `blender/`, que grava `public/modelos/<nome>.glb`. Mude o script e rode de novo; nunca edite o GLB.
Exceção provisória: os vilões de Asgard e os de Porto Áureo a partir da temporada 2 são esculpidos em código (`src/missions/bodies/`, com as ferramentas de `sculpt.ts`) até o modelo refinado chegar.
Para trocar, grave o GLB com os mesmos nomes de partes e materiais e tire o vilão de `HAND_MADE`, em `villain-body.ts`.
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
| Lembrança da loja: skin / os outros itens | | 2.100 / 700 kB |

Quem manda são os testes em `src/`; `conferir.py` repete os números. Mudar um limite é decisão de quem pediu o modelo: não aumente para passar.
Modelo novo: ponha em `MODELOS`, no `conferir.py`, e crie o teste dele.
