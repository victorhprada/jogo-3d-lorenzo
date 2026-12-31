// The books of Asgard: Estrondo and the villains of his world, each with the Norse myth behind it.
import type { Book } from '../books.ts';

export const ASGARD_BOOKS: Record<string, Book> = {
  estrondo: {
    title: 'Estrondo, o amigo do trovão',
    about: 'A história dele no jogo e o deus que os vikings ouviam nas tempestades',
    cover: 'estrondo-capa',
    pages: [
      { picture: 'estrondo-berco', title: 'O bebê da tempestade', text: [
        'Em Asgard, quando um bebê chora, alguém canta uma canção. Quando o Estrondo chorava, chovia.',
        'E, quando ele ria, o céu respondia: bum! Os vizinhos dormiam com algodão nos ouvidos.',
        'Ele aprendeu a chamar a tempestade antes de aprender a andar.',
      ] },
      { picture: 'estrondo-machado', title: 'O Racha-Céu', text: [
        'O menino cresceu e virou guardião de Asgard. Ganhou uma armadura azul da cor do mar fundo e uma arma só dele: o Racha-Céu.',
        'De um lado, é machado. Do outro, é martelo. Quando o Estrondo o arremessa, ele dá a volta no ar e retorna para a mão, como um cachorro que busca o graveto.',
      ] },
      { picture: 'estrondo-portal', title: 'Uma porta no céu', text: [
        'Um dia, uma porta de luz se abriu nas nuvens. Do outro lado havia uma ilha, prédios e um herói vermelho lutando sozinho contra muitas naves.',
        'O Estrondo não conhecia ninguém ali. Podia ter ficado em casa.',
        'Ele segurou firme o Racha-Céu e atravessou.',
      ] },
      { picture: 'estrondo-trovoada', title: 'O martelo que espera', text: [
        'O Estrondo tem outra arma, menor, que quase ninguém viu: o martelo Trovoada.',
        'Ele fica guardado. Força demais, na hora errada, quebra o que a gente queria proteger. Por isso, só sai quando a luta pede tudo.',
        'E quando será essa hora? O resto dessa história é você quem joga.',
      ] },
      { picture: 'estrondo-thor', title: 'O carro dos bodes', text: [
        'Há mais de mil anos, os vikings ouviam o trovão e diziam: “Lá vai o Thor!”.',
        'Thor era o deus mais forte de Asgard, de barba ruiva e muita fome. Ele cruzava o céu num carro puxado por dois bodes, e o barulho das rodas era o trovão.',
        'À noite, ele jantava os bodes. De manhã, erguia o martelo sobre os ossos, e os dois ficavam vivos de novo!',
      ] },
      { picture: 'estrondo-cabo', title: 'A mosca e o martelo', text: [
        'O martelo de Thor se chama Mjölnir. Ele foi feito por dois irmãos anões, numa aposta contra Loki.',
        'Para atrapalhar, Loki virou uma mosca e picou o anão que soprava o fogo. Foi só um instante, mas bastou: o cabo saiu curto demais.',
        'Mesmo torto, os deuses acharam que era o melhor presente de todos.',
      ] },
      { picture: 'estrondo-pescaria', title: 'O maior peixe do mundo', text: [
        'Uma vez, Thor foi pescar com um gigante e usou uma cabeça de boi como isca.',
        'Quem mordeu foi Jörmungandr, a serpente que dá a volta no mundo! Thor puxou com tanta força que os pés dele furaram o barco.',
        'O gigante, apavorado, cortou a linha. A serpente afundou no mar, e ninguém nunca soube quem ia ganhar.',
      ] },
      { picture: 'estrondo-fim', title: 'O que nós mudamos', text: [
        'O nosso herói não é o Thor. O Estrondo tem outro nome, outra arma e outra armadura, e o melhor amigo dele voa com um reator no peito.',
        'Dos mitos vieram o trovão, a força e o hábito de proteger os outros.',
        'E o Thor continua por aí: em inglês, quinta-feira é “Thursday”, o dia de Thor.',
      ], note: 'As histórias de Thor estão nas Eddas, escritas na Islândia no século 13.' },
    ],
  },
  thrym: {
    title: 'Thrym, o gigante que queria casar',
    about: 'A história dele no jogo e o casamento mais atrapalhado dos mitos',
    cover: 'thrym-capa',
    pages: [
      { picture: 'thrym-palacio', title: 'O rei do gelo', text: [
        'No lugar mais frio do norte mora Thrym, o rei dos gigantes de gelo.',
        'Ele tem montanhas de ouro, um palácio de cristal e um espelho em cada parede. Todo dia de manhã, ele para na frente de um deles e diz: “Bom dia, lindo!”.',
        'O espelho, de gelo, não responde nada.',
      ] },
      { picture: 'thrym-bolo', title: 'Falta uma coisa', text: [
        'Um dia, Thrym olhou para a mesa enorme e viu só um prato. Quis ter companhia.',
        'Encomendou bolo, ensaiou uma valsa e vestiu uma coroa de flores. Mandou convites para o mundo inteiro.',
        'Só esqueceu de uma coisa: perguntar se alguém queria se casar com ele.',
      ] },
      { picture: 'thrym-trombeta', title: 'A trombeta', text: [
        'Então apareceu um amigo muito simpático, muito sorridente, com um embrulho: “Guarde isto para mim. Eles vão lhe dar o que você quiser para ter de volta!”.',
        'Era a Gjallarhorn, a trombeta que avisa Asgard do perigo.',
        'Thrym guardou. E Asgard ficou em silêncio. O resto dessa história é você quem joga.',
      ] },
      { picture: 'thrym-fundo', title: 'O martelo sumiu', text: [
        'O Thrym existe nos mitos! Num poema antigo, o deus Thor acorda, estica a mão e não acha o martelo.',
        'Quem pegou foi Thrym. Ele o escondeu debaixo da terra, a oito léguas de fundura, e deu o preço: só devolvia se a deusa Freia se casasse com ele.',
        'Freia ficou tão brava que o palácio dos deuses tremeu. A resposta foi não!',
      ] },
      { picture: 'thrym-noiva', title: 'A noiva de barba ruiva', text: [
        'O vigia Heimdall teve uma ideia: e se o Thor fosse no lugar dela?',
        'Vestiram o deus mais forte de Asgard de noiva, com véu, colar e um molho de chaves na cintura. Thor achou péssimo.',
        'Loki achou ótimo e foi junto, vestido de dama de companhia.',
      ] },
      { picture: 'thrym-banquete', title: 'Que noiva faminta!', text: [
        'No banquete, a noiva comeu um boi inteiro, oito salmões e tomou três barris de hidromel. Thrym arregalou os olhos.',
        '“É que ela passou oito noites sem comer, de tanta vontade de vir!”, explicou Loki.',
        'Thrym levantou o véu para dar um beijo e pulou para trás: que olhos de fogo! “Oito noites sem dormir, também!”, disse Loki.',
      ] },
      { picture: 'thrym-fim', title: 'O que nós mudamos', text: [
        'No poema, o martelo é posto no colo da noiva para abençoar o casamento. Thor o segura, tira o véu, e a festa acaba ali, muito mal para os gigantes.',
        'No nosso jogo, o que some é a trombeta, e Thrym só perde a pose.',
        'Ninguém se casa por obrigação, nem no mito nem aqui. Já o bolo, dá para dividir.',
      ], note: 'O poema se chama Þrymskviða, “a canção de Thrym”, e está na Edda poética.' },
    ],
  },
  thjazi: {
    title: 'Thjazi, a águia que queria tudo',
    about: 'A história dele no jogo e o mito das maçãs da juventude',
    cover: 'thjazi-capa',
    pages: [
      { picture: 'thjazi-ninho', title: 'O dono do céu', text: [
        'No pico mais gelado de Asgard há um ninho do tamanho de uma casa. O dono dele é Thjazi, um gigante que se veste de águia.',
        'Se passa um pardal, ele grita: “É meu!”. Se passa uma nuvem: “É minha!”.',
        'O vento nunca lhe deu ouvidos.',
      ] },
      { picture: 'thjazi-noz', title: 'Uma noz na garra', text: [
        'Thjazi ouviu falar das maçãs de Iduna. Quem morde uma delas nunca fica velho.',
        'Ele quis todas. Mas não sabia plantar, nem regar, nem esperar a fruta crescer. Então levou a dona delas.',
        'Para caber na garra, Iduna foi transformada numa noz. Imagine o aperto!',
      ] },
      { picture: 'thjazi-velhinhos', title: 'Os deuses de bengala', text: [
        'Na manhã seguinte, Asgard acordou com dor nas costas. As barbas tinham ficado brancas. O vigia que enxerga tudo procurava os óculos, e eles estavam na testa dele.',
        'Sem Iduna, não havia maçã. Sem maçã, todo mundo envelhecia.',
        'O resto dessa história é você quem joga.',
      ] },
      { picture: 'thjazi-boi', title: 'A carne que não assava', text: [
        'O mito começa com fome. Três deuses, Odin, Hœnir e Loki, tentavam assar um boi, e a carne continuava crua.',
        'Do alto da árvore, uma águia riu: “Sou eu que não deixo! Se me derem um pedaço, ela assa.” Era Thjazi.',
        'Só que ele pegou os melhores pedaços. Loki, furioso, bateu nele com uma vara, ficou grudado e saiu voando!',
      ] },
      { picture: 'thjazi-falcao', title: 'A fuga do falcão', text: [
        'Para se soltar, Loki prometeu entregar Iduna e as maçãs. E cumpriu.',
        'Quando os deuses envelheceram e descobriram tudo, mandaram Loki consertar a confusão. Ele pegou emprestado o manto de penas da deusa Freia e virou falcão.',
        'Achou Iduna sozinha, transformou-a em noz e voou para casa. Atrás dele vinha uma águia enorme!',
      ] },
      { picture: 'thjazi-estrelas', title: 'Dois olhos no céu', text: [
        'Os deuses juntaram lascas de madeira no muro de Asgard. O falcão passou, eles puseram fogo, e a águia, que vinha depressa demais, não conseguiu parar.',
        'Foi o fim de Thjazi no mito. Mas Odin pegou os olhos dele e os jogou para o alto.',
        'Viraram duas estrelas. Ninguém sabe ao certo quais são. Escolha as suas!',
      ] },
      { picture: 'thjazi-pes', title: 'O concurso de pés', text: [
        'Thjazi tinha uma filha, Skadi, que foi a Asgard de capacete e lança, pedir contas aos deuses.',
        'Eles ofereceram a paz: ela podia escolher um marido entre eles, mas só olhando os pés!',
        'Skadi escolheu os mais bonitos, certa de que eram de Balder, o deus mais belo. Eram de Njörd, o deus do mar. De tanto andar na praia, tinha os pés limpinhos.',
      ] },
      { picture: 'thjazi-fim', title: 'O que nós mudamos', text: [
        'No nosso jogo, Thjazi é vencido, mas não morre. Iduna sai da noz e dá maçã para todo mundo.',
        'No mito, quem a leva para fora dos muros é Loki, com a própria cara. No jogo, ele usa a cara de outro. De quem? Jogue para descobrir!',
        'E uma pergunta para você: adianta ter o céu inteiro e ninguém com quem voar?',
      ], note: 'O mito está na Edda em prosa, de Snorri Sturluson, por volta de 1220.' },
    ],
  },
  loki: {
    title: 'Loki, o homem de mil caras',
    about: 'A história dele no jogo e as trapaças que ele fez nos mitos',
    cover: 'loki-capa',
    pages: [
      { picture: 'loki-caras', title: 'Qual é a sua cara?', text: [
        'Em Asgard, todo mundo conhece o Loki. O problema é saber quando é ele.',
        'De manhã, pode ser uma velhinha pedindo ajuda com as sacolas. À tarde, um gato. À noite, você mesmo, acenando do outro lado da rua.',
        '“Eu nunca minto”, ele diz, com um sorriso de lado. “Só mudo de cara.”',
      ] },
      { picture: 'loki-esquilo', title: 'O esquilo errado', text: [
        'Ratatosk é o esquilo mensageiro, o maior fofoqueiro da grande árvore. Todos confiam nele.',
        'Um dia, Ratatosk chamou Iduna, a dona das maçãs, para ver uma árvore nova fora dos muros. Ela foi.',
        'Só que, naquela mesma hora, o verdadeiro Ratatosk estava bem longe dali, comendo nozes.',
      ] },
      { picture: 'loki-elo', title: 'O elo no cinto', text: [
        'Loki ri de tudo. Mas leva no cinto um elo de corrente, partido ao meio, e nunca brinca com ele.',
        'Há muito tempo, os deuses prenderam um filhote de lobo no escuro. Esse filhote era filho dele.',
        'Agora você já sabe por que Loki precisava que todos olhassem para o outro lado. O resto dessa história é você quem joga.',
      ] },
      { picture: 'loki-tesouros', title: 'Problema e solução', text: [
        'Nos mitos, Loki é filho de gigantes, mas mora com os deuses. Ele cria os problemas e depois tem de resolver.',
        'Uma vez, cortou todo o cabelo da deusa Sif enquanto ela dormia! Para consertar, foi pedir ajuda aos anões e voltou cheio de presentes:',
      ], list: ['cabelos de ouro, que cresciam de verdade', 'um navio que cabia no bolso, dobrado', 'uma lança que não errava', 'um anel que fazia outros anéis', 'um javali dourado', 'o martelo de Thor'] },
      { picture: 'loki-sleipnir', title: 'O potro de oito patas', text: [
        'Um construtor apostou que ergueria o muro de Asgard em um inverno, só com a ajuda do seu cavalo. E ia ganhar!',
        'Para atrasar a obra, Loki virou uma égua muito bonita. O cavalo largou as pedras e saiu galopando atrás dela.',
        'Meses depois, Loki voltou com um potrinho cinza de oito patas. Era Sleipnir, que virou o cavalo de Odin, o mais rápido de todos.',
      ] },
      { picture: 'loki-salmao', title: 'Pego na própria rede', text: [
        'Um dia, a brincadeira passou do limite, e Loki teve de fugir. De dia, virava salmão e se escondia numa cachoeira.',
        'Para adivinhar como iam pescá-lo, ele inventou a rede. Ouviu passos e jogou a rede no fogo.',
        'Mas o desenho ficou nas cinzas. Os deuses copiaram, e Thor agarrou o salmão pelo rabo. Dizem que é por isso que o salmão é fininho ali!',
      ] },
      { picture: 'loki-tigela', title: 'Quando a terra treme', text: [
        'Loki foi preso numa caverna, debaixo de uma serpente que pingava veneno.',
        'A mulher dele, Sigyn, não foi embora. Ficou ali, segurando uma tigela para que nenhuma gota caísse nele.',
        'Quando a tigela enche, ela precisa esvaziá-la. Nessa hora, uma gota cai, Loki se sacode, e a terra treme. Era assim que os antigos explicavam os terremotos.',
      ] },
      { picture: 'loki-fim', title: 'O que nós mudamos', text: [
        'No mito, Loki começa como um brincalhão e termina inimigo dos deuses, na última batalha do mundo.',
        'No nosso jogo, ele engana todo mundo por um motivo que qualquer pai entende. Isso não deixa a mentira certa, mas muda o final.',
        'E você, já fez uma coisa errada por um motivo bom? O que daria para fazer diferente?',
      ], note: 'Os mitos de Loki estão nas Eddas, escritas na Islândia no século 13.' },
    ],
  },
  noel: {
    title: 'Noel Malandro, o avesso do Natal',
    about: 'A história dele no jogo e o homem bondoso que virou lenda',
    cover: 'noel-capa',
    pages: [
      { picture: 'noel-cansado', title: 'Presente demais', text: [
        'Este não é o Papai Noel. É outro Noel, que quis ser igual a ele.',
        'Ele embrulhou presentes a noite toda, uma, duas, mil vezes. Ficou esperando que alguém dissesse obrigado.',
        'Ninguém disse, porque ninguém sabia. Em vez de contar que estava triste, ele cruzou os braços: “Pois então, de graça, nunca mais!”.',
      ] },
      { picture: 'noel-oculos', title: 'Óculos escuros à noite', text: [
        'Ele comprou óculos escuros, uma corrente de ouro e aprendeu a andar gingando. Virou o Noel Malandro.',
        'Os pacotes dele têm laço, papel brilhante e cartão. Mas não chegue perto: em vez de brinquedo, fazem bum!',
        'Se ouvir um “ho, ho, ho” com muita gíria, já sabe quem é.',
      ] },
      { picture: 'noel-pegadas', title: 'Só em dezembro', text: [
        'Quando a neve cobre Porto Áureo e Asgard, ele aparece. No dia 1º de janeiro, some.',
        'Já tentaram seguir as pegadas dele. Elas dão três voltas no mesmo lugar, passam por uma padaria e acabam no meio do nada.',
        'O resto dessa história é você quem joga. Mas só no Natal!',
      ] },
      { picture: 'noel-nicolau', title: 'O homem da janela', text: [
        'Há uns 1.700 anos, na cidade de Mira, onde hoje fica a Turquia, vivia um bispo chamado Nicolau.',
        'Conta a lenda que um vizinho muito pobre não tinha como cuidar das três filhas. Nicolau passou lá de noite, escondido, e jogou um saquinho de ouro pela janela. Fez isso três vezes.',
        'Ele não queria que ninguém soubesse quem tinha dado.',
      ] },
      { picture: 'noel-cavalo', title: 'Um cavalo no telhado', text: [
        'Nicolau virou santo, e a história dele viajou. Na Holanda, ganhou o nome de Sinterklaas.',
        'As crianças de lá deixam um sapato perto da lareira, às vezes com uma cenoura para o cavalo dele, que anda pelos telhados. A festa é no comecinho de dezembro.',
        'Diga “Sinterklaas” bem depressa. Foi daí que veio “Santa Claus”, o nome do Papai Noel em inglês!',
      ] },
      { picture: 'noel-mundo', title: 'Quem traz os presentes?', text: [
        'Depende de onde você mora! Cada povo tem o seu jeito de contar:',
        'O que não muda é a surpresa. E alguém pensando em você.',
      ], list: ['na Espanha, os três Reis Magos, em janeiro', 'na Itália, também a Befana, uma velhinha de vassoura', 'na Islândia, treze irmãos travessos, um por noite', 'no Brasil, o Papai Noel, de roupa quente em pleno verão'] },
      { picture: 'noel-fim', title: 'O que nós mudamos', text: [
        'Quase tudo! Nicolau dava presentes escondido e não esperava nada. O Noel Malandro quer aplauso e não dá nada. Um é o avesso do outro.',
        'O Papai Noel não tem culpa nenhuma nessa história e continua trabalhando direitinho.',
        'E o Malandro? Talvez só precise de um presente. Qual você daria para ele?',
      ], note: 'O dia de São Nicolau é 6 de dezembro.' },
    ],
  },
};
