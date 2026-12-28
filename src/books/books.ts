// The books of the characters: first the story in the game, then the myth or the fact it came from. Pure data, written for children.
// Every page has a picture in public/livros, recorded from the scene of the same name in scenes.ts.
export interface Page { picture: string; title: string; text: string[]; /** Shown as a list, after the first paragraph. */ list?: string[]; /** Small print at the end. */ note?: string }
export interface Book { title: string; about: string; cover: string; pages: Page[] }

export const BOOKS: Record<string, Book> = {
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
};
