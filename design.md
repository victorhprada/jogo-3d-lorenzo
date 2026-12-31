# Design das páginas de release

Diretrizes do visual de `release.html`, `personagens.html`, `eventos.html` e `historico.html`. Valem para tudo o que entrar nelas. O jogo inteiro também segue este visual: veja “Textos sobre o jogo” e “Telas do jogo”.

Os valores vivem nas variáveis do `:root`, em `src/release.css`, que as quatro páginas usam. Se este texto e o código discordarem, corrija um dos dois.

## A ideia

Um quadro calmo, com cartões que reagem ao toque. A página é neutra, e quem traz a cor são os personagens, a loja e os eventos.

1. **Cada cartão mostra algo de verdade do jogo:** o mapa, as falas, os preços, as moedas de quem visita. Os dados vêm do código, nunca digitados.
2. **Se só enfeita, sai.** Antes de criar um cartão, responda: o que a pessoa descobre sobre o jogo ao mexer nele?
3. **Uma coisa forte por vez.** Poucos cartões grandes ganham de muitos pequenos.
4. **Vilão é charada.** Nenhum cartão conta como vencer; a única dica é o `brief` dele.
5. **O texto explica, o cartão mostra.** Nada importante fica escondido atrás de um toque.

Já saíram da página, por não contarem nada: a contagem de heróis, vilões e itens, a pilha de fotos e o botão de carregar a tempestade.

## Menu do topo

- Fica no alto das quatro páginas: à esquerda, para onde ir; à direita, o botão sol/lua. A página aberta fica na pílula escura.
- Página nova entra no menu das outras, com um nome curto: no celular as páginas ocupam a linha inteira, e o botão sol/lua desce para o canto do título, mostrando só o outro tema.
- Rola junto com a página, para não cobrir os cartões.

## Personagens

- A página principal mostra só os principais: os heróis e o vilão que fecha a última temporada completa de cada mundo. O código escolhe (`MAIN`, em `src/cast.ts`).
- Todos os outros, e a história de cada um, moram em `personagens.html`. Personagem novo entra lá sozinho, com a história em `STORIES`.
- Lá, um palco 3D só fica parado enquanto as histórias passam, e mostra quem está sendo lido. No celular, ele fica no alto.
- Link para um personagem: `/personagens.html#ferrugem`.

## Livros dos personagens

- Um livro por personagem, aberto em tela cheia pelo botão “Abrir o livro” de `personagens.html`. Link direto: `/personagens.html#livro-fenrir`.
- Capa e páginas duplas: ilustração à esquerda, texto curto à direita. No celular, a ilustração fica em cima.
- Duas partes: a história no jogo e o mito ou fato real de onde o personagem veio, com “o que mudamos” no fim. Tudo aberto desde o começo.
- Personagem que é segredo no jogo continua segredo no livro: o rosto de quem veste a armadura do Carcará não aparece.
- O papel (`--page`) continua claro no tema escuro, só mais apagado. A letra é a mesma das outras páginas.
- As ilustrações são gravuras, e o traço vem do lugar de onde o personagem veio. Asgard e o Noel: gravura antiga, em tinta azul-escura, dois tons de cinza e cor só no que brilha.
  Porto Áureo: xilogravura de cordel, em preto cheio, com cortes claros que seguem as formas, cores chapadas e um sol de raios (preto, com um anel de luz, no eclipse).
- As pessoas dos mitos são bonecos simples, de túnica. Só os personagens do jogo aparecem com o modelo completo, e sempre com ele.
- Uma ideia por ilustração, que se entende antes de ler o texto. O personagem inteiro no quadro, sem cortar cabeça nem asa por acaso.
- As folhas viram porque alguém virou. Com menos movimento no aparelho, a troca é direta.

## Histórico de versões

- Mora só em `historico.html`. A página principal não mostra nada dele, além do menu.
- Um cartão por pull request aprovado, do mais novo para o mais antigo, juntos por dia. Os textos ficam em `src/versions.ts`.
- Cada linha conta o que melhorou para quem joga. Nada de nome de arquivo, número técnico ou resposta de charada.

## Ordem da página principal

1. **Abertura:** nome, uma frase, dois botões e os cartões do mapa e do rádio. Mais nada.
2. **Evento especial**, só durante a época dele.
3. Campanha, personagens principais, missões, loja, jogar sem internet.
4. Uma linha com o próximo evento e o caminho para o calendário, antes do rodapé.

## Eventos especiais

O evento em cartaz é a novidade mais importante da página.

- Vem logo depois da abertura. Na primeira tela do computador aparece a borda dele, ou o título inteiro; evite o título cortado ao meio, que parece coberto por outro bloco.
- É uma `<section class="event">` com um cartão só, de fora a fora, feito por `showEvent` (`src/event-card.ts`). Na página principal, só aparece na época, depois do `header`.
- `eventos.html` é o calendário: o mês, a lista do que vem e o cartão do evento escolhido. Os dias usam a cor do evento, e um contorno azul marca hoje. A insígnia fica como surpresa até o evento começar.
- É o único bloco com fundo colorido: uma cor, a do evento. Nunca há dois eventos em cartaz ao mesmo tempo.
- Tem um efeito próprio atrás do texto (no Natal, neve que cai, se junta embaixo e segue o vento do ponteiro; na virada, fogos, e um toque solta mais um; no festival, pipas que seguem o ponteiro). O efeito nunca passa na frente das letras e fica mais fraco atrás delas.
- Mostra quanto tempo falta para acabar ou para começar, e um botão que abre o jogo já no evento.
- Para ver fora de época: `release.html?natal=1`; para ver sem ele: `?natal=0`. Os outros seguem igual: `?virada=1`, `?pipas=1`.

## Cores

| Variável | Claro | Escuro | Uso |
|---|---|---|---|
| `--paper` | `#eef0f1` | `#0c0d0e` | fundo da página |
| `--card` | `#fff` | `#191b1d` | cartões |
| `--well` | `#ebedee` | `#282b2e` | área funda dentro do cartão: pílulas, linha escolhida |
| `--tile` | `#ebedee` | `#434a51` | fundo dos itens da loja, para as skins escuras aparecerem |
| `--ink` | `#101112` | `#f3f4f5` | texto |
| `--soft` | `#62676b` | `#a5abb0` | texto de apoio |
| `--solid` | preto em degradê | branco em degradê | botão principal e pílula escolhida |
| `--blue` | `#1747ff` | `#6d8aff` | o único destaque |
| `--red` | `#c8202f` | `#a31826` | só o Natal |
| `--night` | `#17114d` | `#1d1658` | só a Festa da Virada |
| `--sky` | `#0b6787` | `#0c5570` | só o Festival de Pipas |
| `--page` | `#f4ecdc` | `#e4dac6` | papel dos livros dos personagens |

- **O azul quer dizer “ativo agora”:** progresso, valor escolhido, link, rota. Não serve de enfeite.
- As cores dos vilões aparecem só em pontos pequenos, ao lado do nome ou no fim da linha de missões.
- Sem degradê colorido, brilho neon ou roxo de fundo.
- Cor nova entra nos **dois** `:root`. As cores do mapa ficam em `looks`, em `src/release-cards.ts`.

## Claro e escuro

- A página começa no tema do aparelho. Quem escolhe no botão sol/lua fica com a escolha, guardada no navegador.
- O tema é definido no `<head>`, antes de a página aparecer, para não piscar.
- No escuro, o que era preto vira branco (`--solid`), e os cartões se separam do fundo pela cor, não pela sombra.

## Letras

- `"Helvetica Neue", Helvetica, Arial`, sempre no peso normal. A hierarquia vem do **tamanho**, não do negrito.
- Título da página de 50 a 100 px; de seção, de 36 a 64 px; de cartão, 21 px; texto, 17 px; apoio, 15 px. Nada abaixo de 14 px.
- Títulos grandes com as letras mais juntas (`-.035em` a `-.045em`). Números que mudam usam `tabular-nums`, para não tremer.
- Sem rótulo pequeno em maiúsculas em cima dos títulos.
- Frases curtas, em português simples: uma criança lê esta página.

## Formas e espaço

- Largura máxima de 1240 px. Entre seções, de 80 a 150 px; entre cartões, 20 px; dentro do cartão, 24 px.
- Cantos: cartão 28 px (24 no celular), área interna 20 px, pílula 16 px, botão totalmente redondo. O de dentro é sempre menor que o de fora.
- Uma sombra só, larga e fraca (`--shade`). Sem contorno nos cartões.
- Até 1080 px a abertura vira uma coluna; até 760 px, tudo vira uma coluna.

## Peças prontas

| Peça | Como usar |
|---|---|
| Cartão | `class="card"` |
| Botão | `class="button"`; o principal, `button dark`. Um principal por bloco |
| Escolha com pílula que desliza | `class="pills"` e `choices()`; fora de um cartão, `pills loose` |
| Texto de apoio, número grande, link | `soft`, `big`, `link` |
| Lista de passos | `<ol class="card steps">` |
| Desenho animado | `whileSeen()`, que só gasta quando está na tela |

Cartão novo: uma função em `src/release-cards.ts`, chamada em `startCards`.

## Movimento

- O movimento responde a alguém ou mostra algo acontecendo. Nada de seções que surgem ao rolar a página.
- O que muda de lugar usa a mola `--spring`, por volta de meio segundo. Cor e opacidade, de 0,2 a 0,3 s.
- Ao apertar, o botão encolhe um pouco.
- Quem pede menos movimento no aparelho (`calm`) vê tudo parado, mas completo.

## Textos sobre o jogo

As falas da campanha (`#story`), o painel da missão (`#mission`) e os avisos (`#notice`), no `index.html`.

- São cartões como os daqui: mesma letra, peso normal, cantos de 24 px, área funda de 16 px para a fala.
- Sempre os do tema escuro, como vidro fumê: o herói e a cidade continuam aparecendo atrás, e o desfoque leve mantém a letra legível sobre o céu claro e sobre a noite da festa.
- O ponto azul ao lado do nome diz quem está falando agora. As barras do vilão e do escudo mantêm as cores do jogo.
- No celular ficam menores, para não cobrir a mira nem os botões. Com ele em pé, sobem para o lado do minimapa: o meio da tela é do herói.
- Em tela pequena (até 380 px de largura em pé, ou 370 px de altura deitado) saem os contadores, o nome do evento, o nome do capítulo e a dica de sair da missão. Deitado, a fala ocupa o lugar do objetivo enquanto é dita.

## Telas do jogo

Menu, tutorial, loja, perfil, configurações, conta e lembrança, no `index.html`. As cores ficam no `:root` dele, com os valores do tema escuro daqui: as telas do jogo são sempre escuras.

- As janelas são um cartão do tema escuro, sem transparência, com o jogo desfocado atrás: aqui se lê e se digita. A loja não desfoca nada, porque o herói ao lado prova o item.
- Fechar é sempre o X redondo (`close`), no alto à direita, com nome (`aria-label`).
- Um botão claro (`dark`) por tela, o principal. Os outros não precisam de classe.
- Escolha entre poucas opções é uma pílula (`pills`), com botões ou com `label` e `radio`.
- Campos, avisos e teclas são áreas fundas, sem contorno. Itens da loja e insígnias usam `--tile`, e o escolhido ganha um contorno azul.
- Sobre a capa e a cidade, os botões e a campanha são vidro fumê, como as falas.
- O contorno azul de foco aparece também para quem usa o controle: por isso as janelas usam `:focus`, e não só `:focus-visible`.
- O âmbar ficou só nas moedas, no marcador e na contagem da virada.
- Dá para jogar sem conta, e a tela de conta diz isso. Conta de criança é feita por quem cuida dela, e o texto muda para falar com os dois.
- Janela nova: `<dialog>` com `<header>`, título e X. O resto vem pronto. Confira também em 844 × 390 e 360 × 640.

## Antes de enviar

- [ ] Claro e escuro, em 1440, 900 e 390 px de largura, sem rolagem para o lado.
- [ ] Funciona pelo teclado, com o contorno azul visível, e os botões só de ícone têm nome (`aria-label`).
- [ ] Alvos de toque com 44 px ou mais; o texto se lê bem sobre o fundo.
- [ ] Com `?natal=1` e `?natal=0`.
- [ ] `npm run build` e `npm test`.
