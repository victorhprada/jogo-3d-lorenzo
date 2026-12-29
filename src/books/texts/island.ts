// The books of the villains of Porto Áureo, each with the thing of the real world that gave it a name.
import type { Book } from '../books.ts';

export const ISLAND_BOOKS: Record<string, Book> = {
  ferrugem: {
    title: 'Ferrugem, a máquina esquecida',
    about: 'A história dele no jogo e a ferrugem de verdade, que chega até Marte',
    cover: 'ferrugem-capa',
    pages: [
      { picture: 'ferrugem-porto', title: 'O melhor do porto', text: [
        'Quando era novo, ele brilhava. Trabalhava no porto de Porto Áureo, amassando carro velho, geladeira quebrada e bicicleta sem roda.',
        'Nhac! Virava tudo cubinho. Os cubinhos iam de navio e voltavam como coisas novas.',
        'No fim do dia, alguém lhe dava um tapinha na lataria e dizia: “Bom trabalho!”.',
      ] },
      { picture: 'ferrugem-galpao', title: 'O galpão', text: [
        'Um dia, chegou uma máquina mais moderna. Empurraram a velha para o fundo de um galpão, “só por uns dias”.',
        'Passou um ano. Passaram dez. A chuva entrou pelo telhado, e a lataria foi ficando cor de laranja.',
        'Todo mundo esqueceu. Só que ninguém lembrou de apagar a fornalha.',
      ] },
      { picture: 'ferrugem-acorda', title: 'Bom dia, sucata', text: [
        'Então uma voz no rádio chamou por ferro, e dois olhos se acenderam no escuro.',
        'O Ferrugem só sabia fazer uma coisa. Olhou para a cidade e viu carros, postes, pontes, prédios: quanta sucata!',
        'O resto dessa história é você quem joga.',
      ] },
      { picture: 'ferrugem-ancora', title: 'Ferro, água e ar', text: [
        'A ferrugem existe, e você já deve ter visto uma. Ela aparece quando três coisas se encontram:',
        'Juntas, elas transformam o metal, devagarinho, numa casca laranja que se esfarela. O sal do mar apressa tudo. Por isso um portão enferruja mais depressa perto da praia!',
      ], list: ['ferro', 'água', 'o oxigênio, que está no ar'] },
      { picture: 'ferrugem-marte', title: 'Um planeta enferrujado', text: [
        'Procure Marte no céu, numa noite limpa: é um pontinho alaranjado.',
        'O chão de lá tem muito ferro, e a poeira é cheia de óxido de ferro, o mesmo tipo de material da ferrugem. Faz bilhões de anos que ele tem essa cor.',
        'Ou seja: o maior enferrujado que a gente conhece é um planeta inteiro!',
      ] },
      { picture: 'ferrugem-ima', title: 'Sucata não é lixo', text: [
        'Nos ferros-velhos de verdade, um ímã enorme levanta carros inteiros. Eles são amassados, picados e derretidos num forno.',
        'O aço pode ser reciclado muitas e muitas vezes, sem ficar mais fraco. A panela da sua casa pode já ter sido um pedaço de navio.',
        'Uma coisa velha pode ser o começo de uma nova.',
      ] },
      { picture: 'ferrugem-fim', title: 'O que nós mudamos', text: [
        'Máquina de verdade não fica com raiva nem acorda sozinha. Essa parte nós inventamos.',
        'Mas esquecer as coisas num canto, a gente esquece mesmo. Tem algum brinquedo no fundo do seu armário?',
        'Dê uma olhada nele. Quem sabe ainda funciona. Ou vira o preferido de outra pessoa.',
      ] },
    ],
  },
  vespeira: {
    title: 'Vespeira, a rainha do enxame',
    about: 'A história dela no jogo e os marimbondos, que fazem papel',
    cover: 'vespeira-capa',
    pages: [
      { picture: 'vespeira-coroa', title: 'Ela mesma se coroou', text: [
        'Os Ferrões são naves que só sabem zumbir e obedecer. Um dia, pousou no meio deles alguém de asas douradas.',
        '“Quem manda aqui?”, ela perguntou. Ninguém respondeu: naves não falam.',
        '“Então sou eu”, disse a Vespeira. E pôs a coroa na própria cabeça.',
      ] },
      { picture: 'vespeira-colmeia', title: 'A colmeia de metal', text: [
        'Para uma rainha, um palácio. Os Ferrões trouxeram chapas, parafusos e antenas e montaram uma colmeia inteira de metal.',
        'O zumbido lá dentro era tão forte que os rádios da cidade pararam de funcionar.',
        'A Vespeira achava a música mais linda do mundo. Era a dela.',
      ] },
      { picture: 'vespeira-cidade', title: 'Tudo isto é meu', text: [
        'De cima, os prédios de Porto Áureo parecem favos, cheios de janelinhas. A Vespeira olhou e decidiu: a cidade também era colmeia dela.',
        'Ela é rápida, vaidosa e jura que ninguém escapa do seu ferrão. Será?',
        'O resto dessa história é você quem joga.',
      ] },
      { picture: 'vespeira-marimbondo', title: 'Pode chamar de marimbondo', text: [
        'As vespas existem, e no Brasil muita gente as chama de marimbondos. A palavra veio de Angola, do quimbundo, língua de muitos africanos trazidos à força para cá.',
        'Vespa e abelha são primas. A abelha é peluda. A vespa é lisa e tem a cintura tão fina que parece que vai quebrar.',
      ] },
      { picture: 'vespeira-papel', title: 'Quem inventou o papel?', text: [
        'Muitas vespas raspam madeira com a boca, misturam com saliva e fazem uma massa. Quando seca, vira papel!',
        'Com ele, constroem o ninho: quartinhos de seis lados, um colado no outro, sem sobrar espaço.',
        'Em muitos ninhos, quem começa a obra é a própria rainha, trabalhando sozinha.',
      ] },
      { picture: 'vespeira-jardim', title: 'Brava, mas jardineira', text: [
        'Só as fêmeas têm ferrão, e quase sempre o usam para se defender ou defender o ninho.',
        'Muitas caçam lagartas que comem as plantas e, de flor em flor, ainda carregam pólen. A horta agradece!',
        'Achou um ninho? Não mexa nem jogue nada. Afaste-se devagar e chame um adulto.',
      ] },
      { picture: 'vespeira-fim', title: 'O que nós mudamos', text: [
        'A rainha de verdade não usa coroa nem dá ordens. O trabalho dela é cuidar para que o ninho tenha sempre filhotes, e todas trabalham juntas.',
        'A nossa quis mandar em tudo sozinha. Deve ser por isso que vive tão ocupada e tão brava.',
        'Com quem você divide o trabalho na sua casa?',
      ] },
    ],
  },
  miragem: {
    title: 'Miragem, o mágico dos espelhos',
    about: 'A história dele no jogo e as ilusões que enganam os olhos de verdade',
    cover: 'miragem-capa',
    pages: [
      { picture: 'miragem-palco', title: 'O Grande Miragem', text: [
        'Senhoras e senhores! No teatro de Porto Áureo, a cortina se abria e lá estava ele: o Grande Miragem, o maior ilusionista do porto.',
        'Ele sumia aqui e aparecia ali. Eram dois, eram três! A plateia gritava: “Como ele faz isso?”.',
        'E ele amava essa pergunta mais do que os aplausos.',
      ] },
      { picture: 'miragem-espelho', title: 'O espelho caiu', text: [
        'Numa noite, no meio do número, um espelho escorregou. Atrás dele estava o segredo inteiro.',
        'Alguém riu. Depois, todo mundo riu. Ninguém nunca mais perguntou como ele fazia.',
        'O Miragem recolheu os espelhos, apagou a luz do palco e saiu pela janela.',
      ] },
      { picture: 'miragem-telhados', title: 'O teatro dos telhados', text: [
        'Agora o palco dele são os telhados. Ele se esconde entre reflexos de si mesmo, e já faz tanto tempo que nem o espelho sabe mais quem é quem.',
        'Até a voz ele aprendeu a copiar. A Nina, da torre de rádio, que o diga!',
        'O resto dessa história é você quem joga. Abra bem os olhos.',
      ] },
      { picture: 'miragem-estrada', title: 'Água que não molha', text: [
        'Num dia quente, olhe para longe na estrada. Parece que há uma poça! Você chega perto, e ela foge.',
        'Isso é uma miragem. O asfalto esquenta o ar perto do chão, e a luz faz uma curva ao passar por ele. O que você vê ali não é água: é um pedaço do céu.',
        'Dá até para tirar foto. Não é sonho, é a luz que fez um desvio.',
      ] },
      { picture: 'miragem-navio', title: 'Navios no céu', text: [
        'No mar, às vezes acontece o contrário: o ar frio fica embaixo, e o quente, em cima. Aí um navio distante parece voar, ou aparece de cabeça para baixo!',
        'Essa miragem se chama Fata Morgana, o nome italiano da fada Morgana, a feiticeira das histórias do rei Artur.',
        'Pode ter sido ela que fez tanto marinheiro jurar que viu um navio fantasma.',
      ] },
      { picture: 'miragem-vidro', title: 'O fantasma do teatro', text: [
        'Há mais de 160 anos, um teatro de Londres mostrou um fantasma no palco. Dava para ver através dele!',
        'O truque era um vidro enorme, inclinado. Um ator ficava escondido, bem iluminado, e a plateia via o reflexo dele flutuando.',
        'Faça o teste: à noite, com a luz acesa, olhe pela janela. O fantasma do outro lado é você.',
      ] },
      { picture: 'miragem-fim', title: 'O que nós mudamos', text: [
        'Reflexo de verdade não anda sozinho nem atira. Essa parte é do jogo.',
        'Mas os mágicos existem e estudam muito. A maioria não conta como faz o truque, para não estragar a surpresa.',
        'O nosso Miragem achou que, sem segredo, não valia nada. Você teria rido? Ou pedido para ele ensinar?',
      ] },
    ],
  },
  eclipse: {
    title: 'Barão Eclipse, o inimigo do sol',
    about: 'A história dele no jogo e o dia em que o céu do Ceará ficou famoso',
    cover: 'eclipse-capa',
    pages: [
      { picture: 'eclipse-castelo', title: 'As cortinas fechadas', text: [
        'O Barão mora num castelo em que nenhuma janela abre. Ele não suporta a luz.',
        'No claro, qualquer um via que a capa dele tinha um remendo e que ele comia sozinho. No escuro, ninguém via nada.',
        '“No escuro”, pensou o Barão, “todos são iguais. Menos eu, que vou mandar.”',
      ] },
      { picture: 'eclipse-plano', title: 'Apagar o sol', text: [
        'Ele forjou uma armadura negra, com um sol dourado atrás da cabeça. O único sol que ele aceita é o dele.',
        'E fez um plano: cobrir o céu de Porto Áureo e governar a ilha numa noite sem fim.',
        '“Nada me atinge”, ele repete todos os dias. Quem repete tanto uma coisa quer convencer quem?',
      ] },
      { picture: 'eclipse-radio', title: 'A voz no rádio', text: [
        'Um barão não suja as mãos. De longe, pelo rádio, ele acordou uma máquina, chamou uma rainha e contratou um ilusionista.',
        'Na torre, a Nina ouvia aquela voz fria no meio do chiado e anotava tudo.',
        'Faltava descobrir de onde ela vinha. O resto dessa história é você quem joga.',
      ] },
      { picture: 'eclipse-lua', title: 'Uma sombra em cima da gente', text: [
        'O eclipse do sol existe! Ele acontece quando a Lua passa bem na frente do Sol, e a sombra dela cai na Terra.',
        'O Sol é umas 400 vezes mais largo do que a Lua. Só que também está umas 400 vezes mais longe. Por isso, daqui, os dois parecem do mesmo tamanho.',
        'Em poucos minutos, a Lua anda, e a luz volta.',
      ] },
      { picture: 'eclipse-lobo', title: 'Quem comeu o sol?', text: [
        'Antigamente, o susto era grande, e cada povo tinha uma explicação:',
        'Em muitos lugares, as pessoas batiam panelas para espantar o bicho. E funcionava: o sol sempre voltava!',
      ], list: ['para os vikings, um lobo corria atrás do Sol', 'na China, um dragão o mordia', 'para povos guaranis, uma onça celeste o atacava'] },
      { picture: 'eclipse-sobral', title: 'O dia sem sol de Sobral', text: [
        'Em 29 de maio de 1919, cientistas levaram telescópios para Sobral, no Ceará. Queriam testar uma ideia de Albert Einstein: a de que o Sol entorta a luz das estrelas.',
        'De dia não se veem estrelas. Mas, no eclipse, sim! Eles fotografaram o céu escuro, mediram tudo, e as estrelas pareciam fora do lugar.',
        'Einstein tinha razão, e o sertão ajudou a provar.',
      ] },
      { picture: 'eclipse-fim', title: 'O que nós mudamos', text: [
        'Ninguém consegue apagar o Sol, nem um barão. Um eclipse não faz mal nenhum e passa rapidinho.',
        'Mas atenção: nunca olhe direto para o Sol, nem no eclipse. Machuca os olhos, e óculos escuros não protegem. Só com óculos próprios para eclipse e um adulto por perto.',
        'O Barão tinha medo de que o vissem de verdade. Era só isso.',
      ] },
    ],
  },
};
