// The books of the characters: first the story in the game, then the myth or the fact it came from. Pure data, written for children.
// Every page has a picture in public/livros, recorded from the scene of the same name in scenes.ts.
import { ASGARD_BOOKS } from './texts/asgard.ts';
import { ISLAND_BOOKS } from './texts/island.ts';

export interface Page { picture: string; title: string; text: string[]; /** Shown as a list, after the first paragraph. */ list?: string[]; /** Small print at the end. */ note?: string }
export interface Book { title: string; about: string; cover: string; pages: Page[] }

export const BOOKS: Record<string, Book> = {
  carcara: {
    title: 'Carcará, o herói e a ave',
    about: 'A história dele no jogo e a ave do sertão que lhe deu o nome',
    cover: 'carcara-capa',
    pages: [
      { picture: 'carcara-naves', title: 'O dia das naves', text: [
        'Era uma tarde comum em Porto Áureo. O sorveteiro vendia sorvete, os táxis buzinavam, e alguém voltava para casa de camiseta e calça.',
        'Então uma sombra passou pela rua. Depois outra. Eram naves, e não eram dali.',
        'Todo mundo correu para dentro. Alguém ficou parado, olhando para cima.',
      ] },
      { picture: 'carcara-armadura', title: 'O reator azul', text: [
        'Esse alguém pôs a mão no peito, e uma luz azul se acendeu.',
        'Dela saíram pedacinhos de metal, menores do que grãos de arroz. Eles correram pelos braços e desceram pelas pernas, encaixando um no outro, até sobrar só o rosto.',
        'Por último, o capacete se fechou. E ninguém mais soube quem estava ali dentro.',
      ] },
      { picture: 'carcara-voo', title: 'Lá em cima', text: [
        'Voar não foi fácil. Mas, de cima, a ilha inteira cabia num olhar: o porto, as pontes, o parque e as janelas acesas.',
        'Na torre de rádio, a Nina ligou o microfone: “Alô, herói! Está me ouvindo?”. Estava.',
        'Desde essa noite, quando o reator azul acende no céu, a cidade sabe que não está sozinha.',
      ] },
      { picture: 'carcara-dupla', title: 'O segredo', text: [
        'Na ilha, cada um tem um palpite. É a moça da padaria? É o motorista do ônibus? O Carcará só acena e vai embora.',
        'Nas noites mais difíceis, aparece ao lado dele o Estrondo, que chega junto com o trovão.',
        'Quem está debaixo da armadura? Uma pessoa comum, que decidiu não ficar só olhando. O resto dessa história é você quem joga.',
      ] },
      { picture: 'carcara-ave', title: 'A ave de verdade', text: [
        'O carcará existe! É uma ave de rapina que vive em quase todo o Brasil, no campo, no sertão e até perto das cidades.',
        'Ele tem um topete preto que parece um boné, a cara cor de laranja, sem penas, e pernas compridas e amarelas. De asas abertas, mede mais de um metro.',
        'Parece uma águia, mas é parente dos falcões.',
      ] },
      { picture: 'carcara-passeio', title: 'Um caçador que anda a pé', text: [
        'O falcão mergulha do céu. O carcará gosta é de andar pelo chão, e come quase de tudo:',
        'Quando uma máquina trabalha na roça, ele chega perto e espera os bichinhos que saem correndo. Esperto!',
      ], list: ['insetos e minhocas', 'lagartos e cobras', 'ovos e filhotes', 'bichos mortos, o que limpa o campo'] },
      { picture: 'carcara-grito', title: 'O nome é o grito', text: [
        'Na hora de cantar, ele joga a cabeça para trás, até o topete encostar nas costas, e solta um som rouco, como madeira batendo: “cará-cará!”.',
        'Os povos que falavam tupi já o chamavam de karakará, muito antes de existir este jogo. Diga em voz alta: parece ou não parece o grito dele?',
      ] },
      { picture: 'carcara-sertao', title: 'O valente do sertão', text: [
        'No sertão do Nordeste, a chuva pode demorar meses, e o chão racha de tão seco. O carcará continua lá. Por isso ele virou sinal de coragem.',
        'João do Vale, do Maranhão, e José Cândido fizeram uma música sobre ele, “Carcará”. Em 1965, uma cantora de 18 anos, Maria Bethânia, cantou-a num palco do Rio de Janeiro e ficou famosa no Brasil todo.',
      ] },
      { picture: 'carcara-fim', title: 'O que nós mudamos', text: [
        'O topete preto virou um capacete, e a cara cor de laranja virou uma armadura vermelha. As asas viraram painéis de voo.',
        'O reator azul e os mísseis, nós inventamos. Já a coragem de não fugir veio da ave, sem mudar nada.',
        'Da próxima vez que você passar por um campo, olhe para cima. E para o chão também!',
      ], note: 'Nome científico da ave: Caracara plancus.' },
    ],
  },
  fenrir: {
    title: 'Fenrir, o lobo que cresceu demais',
    about: 'A história dele no jogo e o mito de onde ele veio',
    cover: 'fenrir-capa',
    pages: [
      { picture: 'fenrir-filhote', title: 'O filhote', text: [
        'Em Asgard, a cidade dos deuses, vivia um filhote de lobo com olhos de ouro. O nome dele era Fenrir.',
        'Ele tinha patas grandes demais e tropeçava nelas quando corria na neve. E crescia. Crescia no almoço, crescia no jantar, crescia até dormindo.',
      ] },
      { picture: 'fenrir-caverna', title: 'O medo', text: [
        'Os deuses olharam para aquelas patas e fizeram uma conta: se ele já é assim agora, que tamanho vai ter depois?',
        'Ficaram com medo. Levaram o filhote para um lugar escuro e o prenderam com uma corrente. O Fenrir não entendeu. Ele não tinha feito nada.',
      ] },
      { picture: 'fenrir-solta', title: 'O trovão que não era trovão', text: [
        'O lobo cresceu sozinho, puxando a corrente. Puxou no verão e puxou no inverno.',
        'Uma noite, ela se partiu. O barulho foi tão grande que chegou até Porto Áureo. Na torre de rádio, a Nina achou que era um trovão.',
      ] },
      { picture: 'fenrir-gigante', title: 'O lobo solto', text: [
        'Agora o Fenrir anda por Asgard, maior do que as casas. Quando ele uiva, tudo o que voa vem ver.',
        'Muita gente ouve raiva naquele uivo. Quem presta atenção ouve outra coisa: um filhote que ficou tempo demais sozinho.',
        'O resto dessa história é você quem joga.',
      ] },
      { picture: 'fenrir-irmaos', title: 'De onde ele veio', text: [
        'O Fenrir não nasceu no nosso jogo. Os povos do norte da Europa, os vikings entre eles, já contavam a história dele há mais de mil anos.',
        'No mito, ele é filho de Loki, o deus das trapaças, e da giganta Angrboda. Os irmãos dele também são famosos: Jörmungandr, a serpente que dá a volta no mundo, e Hel, a rainha dos mortos, com metade do corpo de cada cor.',
      ] },
      { picture: 'fenrir-correntes', title: 'Duas correntes', text: [
        'O lobo cresceu entre os deuses, mas só um tinha coragem de lhe dar comida: Týr, o mais valente.',
        'Com medo, os deuses inventaram uma brincadeira: “Será que você é forte o bastante para quebrar isto?” A primeira corrente se chamava Leyding. Ele quebrou. A segunda, Drómi, era duas vezes mais forte. Ele quebrou também.',
      ] },
      { picture: 'fenrir-gleipnir', title: 'A fita impossível', text: [
        'Então os deuses pediram ajuda aos anões, que teceram uma fita lisa e macia como seda, a Gleipnir. Ela era feita de seis coisas:',
        'Você nunca viu nenhuma delas? O mito explica: os anões gastaram tudo na fita.',
      ], list: ['o barulho dos passos de um gato', 'a barba de uma mulher', 'as raízes de uma montanha', 'os tendões de um urso', 'o fôlego de um peixe', 'o cuspe de um pássaro'] },
      { picture: 'fenrir-tyr', title: 'A mão de Týr', text: [
        'O Fenrir desconfiou de uma fita tão fininha. Só aceitou a brincadeira se alguém deixasse a mão na boca dele, como promessa de que iam soltá-lo.',
        'Os deuses se olharam, calados. Só Týr estendeu a mão. A fita segurou, ninguém soltou o lobo, e Týr ficou sem ela.',
        'Os deuses quebraram a promessa, e o mais corajoso deles pagou por isso.',
      ] },
      { picture: 'fenrir-fim', title: 'O que nós mudamos', text: [
        'No mito, o Fenrir fica preso até o Ragnarök, a grande batalha do fim do mundo, quando enfim se solta.',
        'No nosso jogo, ele se solta logo no começo, ninguém perde a mão, e o final é outro: o lobo que todos temiam ganha uma segunda chance.',
        'E você? Teria prendido o filhote?',
      ], note: 'O mito está na Edda em prosa, escrita na Islândia por Snorri Sturluson, por volta de 1220.' },
    ],
  },
  ...ISLAND_BOOKS,
  ...ASGARD_BOOKS,
};
