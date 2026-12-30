import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Foe, Hero, World } from '../contracts.ts';
import type { createCombat } from '../combat/combat.ts';
import { createShipMaterial, dressShip } from '../combat/ships.ts';
import { level } from '../difficulty.ts';
import { EVENT, INNER, NATAL } from '../city/layout.ts';
import type { EventId } from '../events.ts';
import { contains, inset } from '../city/polygon.ts';
import { rosterOf, VILLAINS } from './villain-body.ts';
import type { Villain } from './villain-body.ts';
import { createVillains } from './villains.ts';

/** brief: how a mission is won. For a villain it is only a riddle: finding out how is part of the duel. */
export const KINDS = {
  swarm: { name: 'Enxame', brief: 'Derrube três ondas de Ferrões', color: 0xff3fa4, fight: true },
  race: { name: 'Rota Veloz', brief: 'Atravesse os anéis antes do tempo acabar', color: 0x3fe0ff, fight: false },
  heavy: { name: 'Couraçado', brief: 'Destrua a máquina blindada', color: 0xffa02e, fight: true },
  chase: { name: 'Perseguição', brief: 'Derrube o mensageiro antes que ele escape', color: 0x8dff4a, fight: true },
  delivery: { name: 'Entrega Expressa', brief: 'Pouse nos telhados marcados antes do tempo acabar', color: 0xffe45c, fight: false },
  guard: { name: 'Vigília', brief: 'Proteja a antena até o sinal ser enviado', color: 0x6a7dff, fight: true },
  tour: { name: 'Volta à Ilha', brief: 'Voe pelos feixes brancos, de uma ponta da cidade à outra', color: 0xf2f4ff, fight: false },
  fireworks: { name: 'Fogos da Virada', brief: 'Desça em cada feixe dourado e acenda os fogos antes do tempo acabar', color: 0xffc21a, fight: false },
  kites: { name: 'Pipas ao Vento', brief: 'Alcance no ar cada pipa que se soltou antes que o vento leve', color: 0xff6fb5, fight: false },
  ferrugem: { name: 'Ferrugem, o Esmagador', brief: 'Carrego fogo comigo, mas nunca vi a minha própria fogueira', color: 0xff6a1f, fight: true },
  vespeira: { name: 'Vespeira, a Rainha do Enxame', brief: 'Quem tem pressa de picar perde o rumo quando erra', color: 0xffc400, fight: true },
  miragem: { name: 'Miragem, o Ilusionista', brief: 'Somos cinco iguais, mas só quatro têm sono', color: 0x1ff0d8, fight: true },
  eclipse: { name: 'Barão Eclipse', brief: 'Três luas vermelhas me guardam. Sem elas, tenho medo de você', color: 0xff2a2a, fight: true },
  noel: { name: 'Noel Malandro', brief: 'Dar presente é comigo. Receber de volta eu detesto', color: 0xff4d5e, fight: true },
  thrym: { name: 'Thrym, o Rei do Gelo', brief: 'Quanto mais forte eu bato, mais o meu coração se parte', color: 0x8fdcff, fight: true },
  thjazi: { name: 'Thjazi, a Águia Gigante', brief: 'O céu inteiro é meu, mas nunca faço ninho perto da lareira', color: 0x9a86ff, fight: true },
  loki: { name: 'Loki, o Homem de Mil Caras', brief: 'Roubo a cara dos outros, e o ponto fraco vem junto', color: 0x35d07a, fight: true },
  fenrir: { name: 'Fenrir, o Lobo Gigante', brief: 'Ferro nenhum me prende. Já um laço de fita, quando perco o fôlego…', color: 0xffc9f4, fight: true },
  tenaz: { name: 'Mestre Tenaz, o Eremita', brief: 'Minha casa vai comigo. O problema é o dia da mudança', color: 0x3d8bff, fight: true },
  boto: { name: 'O Boto', brief: 'Danço com qualquer vento, menos o que mexe com a minha elegância', color: 0xff6fb5, fight: true },
  boitata: { name: 'Boitatá, a Cobra de Fogo', brief: 'Enxergo tudo o que corre. O resto, para mim, é escuridão', color: 0xb8ff4a, fight: true },
  nidhogg: { name: 'Nidhogg, o Dragão Roedor', brief: 'Mordo antes de pensar. Pensar, só quando não consigo mais abrir a boca', color: 0xff8f3a, fight: true },
  hrungnir: { name: 'Hrungnir, o Gigante de Pedra', brief: 'Meu escudo para qualquer golpe. Só preciso saber de onde ele vem', color: 0xe6d3a3, fight: true },
  hel: { name: 'Hel, a Senhora do Mundo de Baixo', brief: 'Metade de mim sente tudo. A outra agradece a visita', color: 0x2fd0b0, fight: true },
  hrym: { name: 'Hrym, o Capitão do Naglfar', brief: 'Cortam, e eu cresço. Só perco a paciência quando ando em círculos', color: 0xb87a45, fight: true },
  cuca: { name: 'Cuca, a que Não Consegue Dormir', brief: 'Já fiz dormir o mundo inteiro. Comigo ninguém conseguiu, com esse barulho todo', color: 0xb59cf0, fight: true },
  lobisomem: { name: 'Lobisomem', brief: 'Perco a cabeça uma vez por mês. O que eu não posso perder são os recibos', color: 0xd8b06a, fight: true },
  mula: { name: 'Mula sem Cabeça', brief: 'Todo mundo foge da minha frente. Ninguém nunca me fez companhia', color: 0xff7a1a, fight: true },
  iara: { name: 'Iara', brief: 'Todos param para me olhar. Quem será que não olharia?', color: 0x2fd6a8, fight: true },
  curupira: { name: 'Curupira', brief: 'Siga os meus passos e nunca vai me achar', color: 0x9be04a, fight: true },
  skrymir: { name: 'Skrymir, o Dorminhoco', brief: 'Caiu uma folha? Duas? Ora, é só mexer a cama que eu acordo', color: 0x8fb4ff, fight: true },
  hugi: { name: 'Hugi, o Veloz', brief: 'Já cheguei. E você, já pensou em parar?', color: 0x3f8cff, fight: true },
  elli: { name: 'Elli, a Vovó Campeã', brief: 'Ninguém me vence em pé. Os que me esperam chegar são os meus preferidos', color: 0xe58fc0, fight: true },
  utgarda: { name: 'Utgarda-Loki', brief: 'Olhe bem para mim. Não, não ali. Para MIM', color: 0xe0324a, fight: true },
  cabra: { name: 'Cabra Cabriola', brief: 'Abra a porta, sou eu. Pode confiar: eu nunca digo a verdade', color: 0xffb21a, fight: true },
  vaqueiro: { name: 'Vaqueiro Misterioso', brief: 'Laço meu não solta. Às vezes me arrependo', color: 0xc9762f, fight: true },
  mae: { name: 'Mãe do Ouro', brief: 'Sirva-se. Todos se servem. Um dia alguém ainda me surpreende', color: 0xffe08a, fight: true },
  boi: { name: 'O Boi', brief: 'Todo ano eu caio. Todo ano é igual. Só falta alguém mudar o fim', color: 0xf25aa0, fight: true },
  anoes: { name: 'Fjalar e Galar, os Irmãos do Pote', brief: 'Eu começo a frase, ele termina. Só não fique no meio da conversa', color: 0xd9e04a, fight: true },
  baugi: { name: 'Baugi, o Furador', brief: 'Para um lado, eu aperto. Do outro, prefiro nem falar', color: 0x2f9ab0, fight: true },
  gunnlod: { name: 'Gunnlöð, a Guardiã', brief: 'Canto uma vez só. Quem escuta sabe o que responder', color: 0xc9671f, fight: true },
  bragi: { name: 'Bragi, o Poeta sem Ideia', brief: 'Já ouvi essa. Essa também. Faz cem anos que ninguém me conta uma nova', color: 0xf3ead2, fight: true },
  perna: { name: 'Perna Cabeluda', brief: 'Quem tem o pé no chão não cai. Está escrito na minha sola', color: 0x9a5fe0, fight: true },
  fulo: { name: 'Comadre Fulozinha', brief: 'Entraram sem bater na porta. Em casa alheia, primeiro vem o agrado', color: 0x3fae5a, fight: true },
  pisa: { name: 'Pisadeira', brief: 'Desta cidade eu só conheço o topo. Tenho horror a olhar para cima', color: 0x2fb8c8, fight: true },
  romao: { name: 'Romãozinho', brief: 'Correndo, ninguém me pega. Só me pega quem não tem pressa', color: 0xd8202c, fight: true },
  ran: { name: 'Rán, a Dona da Rede', brief: 'Cada nó eu dei à mão. Tenho mil malhas perfeitas. Quase mil', color: 0x2fc4c9, fight: true },
  garm: { name: 'Garm, o Cão da Porta', brief: 'Nunca saio da porta. Só por uma coisa. E ninguém nunca joga', color: 0xe08a2e, fight: true },
  nott: { name: 'Nótt, a Senhora de Preto', brief: 'Acenda uma luz, e eu me mudo para o lado. Sempre sobra um canto para mim', color: 0x8a7bff, fight: true },
  surt: { name: 'Surt, o Vigia do Fogo', brief: 'Não posso sair daqui. Alguém tem de ficar no meu lugar', color: 0xff3b30, fight: true },
  alamoa: { name: 'Alamoa, a Moça de Luz', brief: 'Ilumino todo mundo. E a mim, quem ilumina?', color: 0xff8c78, fight: true },
  barba: { name: 'Barba Ruiva, o das Três Idades', brief: 'Na água eu nasço de novo todo dia. Longe dela, nem quero saber', color: 0xff5a26, fight: true },
  caninana: { name: 'Maria Caninana, a Irmã Divertida', brief: 'Sempre tenho uma saída. E ninguém nunca foi me esperar na porta', color: 0xffc81f, fight: true },
  cobra: { name: 'Cobra Grande, a Anfitriã', brief: 'Venho acesa, de porta aberta e mesa posta. Todos olham. Ninguém entra', color: 0xffdf94, fight: true },
  treze: { name: 'Senhor Treze, um Homem Muito Comum', brief: 'Sou um senhor alto e muito comum. Repare: não estou balançando', color: 0xc98a4b, fight: true },
  leppa: { name: 'Leppalúði, o Pai no Sofá', brief: 'Daqui eu não saio. Quem se mexe é o sofá, e só para onde eu não olho', color: 0x5fae7f, fight: true },
  gato: { name: 'O Gato do Natal', brief: 'Não corro atrás de ninguém. Quem corre atrás é cachorro. …O que é aquilo no chão?', color: 0x9a86e8, fight: true },
  gryla: { name: 'Grýla, a Dona da Lista', brief: 'No meu saco cabe tudo. Já coube até um inverno. Só nunca olhei o fundo dele', color: 0xc77bd8, fight: true },
  velha: { name: 'Velha do Bosque de Ferro', brief: 'O que é de ferro vem para o meu colo. O que não é, eu nem enxergo', color: 0x9fb4c8, fight: true },
  alviss: { name: 'Alvíss, o Sabe-Tudo', brief: 'Sei o nome de tudo, em todas as línguas. Só não me pergunte que horas são', color: 0xb08aff, fight: true },
  logi: { name: 'Logi, o Fogo Comilão', brief: 'Como a carne, o osso e o prato. Só não aceito o que me servem no copo', color: 0xff6a14, fight: true },
  skoll: { name: 'Sköll, o Lobo que Alcançou o Sol', brief: 'Passei a vida correndo atrás. Nunca olhei se vinha alguém na frente', color: 0xffb52e, fight: true },
  mapinguari: { name: 'Mapinguari, o Guardador de Horas', brief: 'Engoli todas as horas. De vez em quando, uma delas quer sair', color: 0xd9702e, fight: true },
  papao: { name: 'Bicho-Papão, o do Embaixo da Cama', brief: 'De longe, sou do tamanho do seu medo. De perto, prefiro que ninguém repare', color: 0x7a55d8, fight: true },
  matinta: { name: 'Matinta Perera, a Dona do Assobio', brief: 'Nenhum vento me derruba. Já uma boa educação me faz sentar', color: 0xe0a060, fight: true },
  jormungandr: { name: 'Jörmungandr, a Serpente do Mundo', brief: 'Dei a volta no mundo inteiro e só encontrei a mim mesma', color: 0xa45cff, fight: true },
} as const;
export type Kind = keyof typeof KINDS;
/** The mission of an event, on the island only while it lasts. */
export const PARTY: Partial<Record<EventId, Kind>> = { virada: 'fireworks', pipas: 'kites' };
const ONLY = Object.values(PARTY);
/** Said when the game starts. */
const HELLO: Record<EventId, string> = {
  natal: 'O Noel Malandro está à solta! Siga o gorro vermelho no mapa.',
  virada: 'É noite de virada! Siga o feixe dourado e acenda os fogos da festa.',
  pipas: 'É o Festival de Pipas! Siga o feixe rosa: algumas se soltaram, e o vento está levando.',
};
export const isVillain = (kind: Kind): kind is Villain => (VILLAINS as readonly string[]).includes(kind);
/** What each villain says at the start and when beaten. */
const LINES: Record<Villain, [string, string]> = {
  ferrugem: ['Vou transformar você em sucata!', 'O Ferrugem desmontou! A cidade agradece.'],
  vespeira: ['Ninguém escapa do meu ferrão!', 'A Vespeira caiu e o enxame ficou sem rainha!'],
  miragem: ['Tem certeza de que está me vendo?', 'O Miragem foi desmascarado!'],
  noel: ['Ho, ho, ho! Você foi um herói levado: seu presente é uma bomba!', 'O Noel Malandro foi vencido! O Natal está salvo.'],
  thrym: ['Você não é a noiva!', 'O Thrym derreteu! A Gjallarhorn está de volta.'],
  thjazi: ['Tudo o que voa em Asgard é meu!', 'O Thjazi caiu do céu! Iduna e as maçãs estão a salvo.'],
  loki: ['Eu nunca minto. Só mudo de cara.', 'As máscaras do Loki acabaram!'],
  fenrir: ['Auuuuu!', 'A fita segurou! E o Fenrir… virou filhote?'],
  tenaz: ['Alugado! Este porto está alugado!', 'O Mestre Tenaz se rendeu! Agora ele só quer um cantinho para morar.'],
  boitata: ['Fogo contra fogo. Ninguém passa.', 'O Boitatá baixou a cabeça. Ele não era o inimigo.'],
  nidhogg: ['Quem foi que me chamou de minhoca?', 'O Nidhogg largou a raiz! Ele só queria um pedido de desculpas.'],
  hrungnir: ['Pedra não chora!', 'O Hrungnir sentou no escudo e… está chorando?'],
  hel: ['Fique. Todo mundo sempre vai embora.', 'A Hel se sentou… e alguém pulou no colo dela!'],
  cuca: ['Silêncio… por favor. É só uma noite.', 'Shhh… A Cuca dormiu.'],
  lobisomem: ['Auuu… com licença. Auuuuu!', 'O Lobisomem ajeitou a gravata, pediu desculpas pela mordida e entregou um cartão de visita.'],
  mula: ['Hiiiiinhóóó! (O Saci traduz: “ela disse boa noite”.)', 'O freio de ferro caiu no chão. A Mula sem Cabeça balançou o rabo, e a fogueira ficou do tamanho de uma vela de aniversário.'],
  iara: ['Chegue mais perto. Eu só quero companhia.', 'A Iara riu, ajeitou a flor no cabelo e soltou os barcos. O porto inteiro acordou com torcicolo.'],
  curupira: ['Perdido, eu? Quem está perdido é você!', 'O Curupira parou, olhou para um lado, olhou para o outro e disse, bem baixinho: “Tá bom. Eu me perdi.”'],
  skrymir: ['Zzzz… hum… mais cinco minutinhos… zzzz…', 'Skrymir acordou, pediu desculpas pelo ronco, carimbou os ingressos e voltou a dormir. Agora, fora da pista.'],
  hugi: ['Já ganhei. Quer que eu espere você começar?', 'Hugi ficou de mãos nos joelhos, tentando lembrar como se respira. É a primeira vez que alguém chega antes dele em algum lugar: na linha de chegada, parado.'],
  elli: ['Não tenha pressa, meu bem. Eu alcanço todo mundo.', 'Elli bateu palmas, tirou a medalha do próprio pescoço e pôs no seu. “Comigo todo mundo cai um dia. Você caiu com elegância.”'],
  utgarda: ['Bem-vindo à última prova! As regras mudaram enquanto você lia esta frase.', 'O rei tirou a coroa torta e fez uma reverência. “Eu perdi. Nossa. Então é assim? Nem dói tanto.”'],
  cabra: ['Toc, toc, toc! Quem bate? É a Nina! Bééé… quer dizer, é a Nina!', 'A Cabra cuspiu uma bandeirinha, quase inteira. “Bééé. Está bem. Desta vez a voz é minha mesmo.”'],
  vaqueiro: ['Boa noite. Não leve a mal, moço: é serviço.', 'Ele tirou o chapéu, só um pouquinho. “Pela primeira vez, fico até o fim. Quer ouvir uma história?”'],
  mae: ['Que armadura bonita. Brilha. Então deve ser minha.', 'Ela guardou a bola de fogo no bolso. “Fique com o Boi. E com isto: nenhum recibo.” Do chapéu do Lobisomem saiu um gemido.'],
  boi: ['Já sei como termina. Sempre termina igual. Vamos acabar logo com isso.', 'O Boi se levantou devagar, e ninguém tinha mandado. “Então… dá para acabar assim?” E a festa começou!'],
  anoes: ['Bem-vindo à nossa… —loja! Palavra fresca, no… —vidrinho! Quer levar… —PANCADA?', 'Os irmãos se abraçaram, com um galo em cada testa. “A gente promete que…” “…devolve o troco!”'],
  baugi: ['Quem mandou parar a obra? Eu tenho hora marcada! Medi duas vezes: você está bem no meio do meu buraco.', 'Baugi olhou para a broca, caída no chão. “Eu nunca perguntei o que tinha dentro. Ninguém me disse que podia perguntar.”'],
  gunnlod: ['“Eu prometi guardar três potes, e nunca quebrei uma promessa. Você veio me trazer notícias… ou veio buscar?”', 'Ela riu, pela primeira vez em muito tempo. “Você ouviu. Alguém finalmente ouviu!” E destampou os potes.'],
  bragi: ['“Não leia a folha. Por favor. Não tem nada nela. Não tem nada nela há cem anos.”', 'Bragi olhou para as folhas e respirou fundo. “Fui eu. Eu escondi o mel. Achei que, se ninguém tivesse palavras, ninguém ia notar que as minhas acabaram.”'],
  perna: ['TOC. TOC. TOC-TOC-TOC. (O Saci traduz: “ela disse que hoje ninguém fica de pé”.)', 'A Perna dobrou o joelho, numa reverência. Preso no cadarço, há um fio de lã vermelha.'],
  fulo: ['“Quem entrou na minha mata sem pedir licença? E ainda de sapato!”', '“Briga boa. Volte quando quiser. Mas bata na porta.” E ela acenou, contente.'],
  pisa: ['TOC, TOC, TOC! “Quem é que anda pisando no MEU telhado?”', '“Está bem, está bem! Pise onde quiser. Mas de meia, que eu quero dormir.”'],
  romao: ['“O Saci já era! Agora o Saci sou EU!” O vento girou, rindo.', '“Vocês… sabem o meu nome?” Ele parou de rodar. E sorriu, com um dente a menos.'],
  ran: ['Caiu no mar, é meu. Âncora, guarda-chuva, herói… Eu guardo tudo.', '“Está bem, está bem. Você passou por onde ninguém passa.” Ela dobrou a rede e arrumou o cabelo. “E o meu neto, já dormiu?”'],
  garm: ['AU.', '“Au!” Ele lambeu você da cabeça aos pés e deixou a porta aberta. A mancha no peito tem cheiro de morango.'],
  nott: ['No escuro, todos se acham corajosos.', '“Eu não levo cor nenhuma, meu bem. Só cubro. De manhã, devolvo todas.” Ela alisou a crina do cavalo. “E ele, já dormiu?”'],
  surt: ['Quem vem lá? …Ninguém nunca vem.', '“Você ficou. Ninguém nunca tinha ficado.” Ele soprou a espada, e o fogo voltou, vermelho como no primeiro dia.'],
  alamoa: ['“Boa noite, plateia! A luz sou eu.”', 'Ela fez uma reverência comprida. “Obrigada, obrigada. Vocês viram? Eu sou MUITO bonita. Alguém podia ter avisado.”'],
  barba: ['“Vem cá! Ninguém mais me abraça! Vem cá!”', 'Você deu o abraço. Ele chorou um pouquinho, mas já estava molhado mesmo.'],
  caninana: ['“Quer ver como se vira um herói?”', 'Ela cruzou os braços. “Está bem. Você é divertido. Um POUCO.” E devolveu o quepe. De quem era o quepe?'],
  cobra: ['“Boa noite. A mesa está posta há sessenta anos.”', 'Ela apitou, baixinho, só para você. “Obrigada pela visita. Eu estava com tanta saudade de ter visita.”'],
  treze: ['“Boa noite. Inspeção de colheres. Sou um adulto. Tenho até boletos.”', '“Está bem! Somos treze!” E o casaco espirrou treze vezes, uma de cada voz.'],
  leppa: ['“Visita? A essa hora? Pode começar sem mim.” Ele nem se levantou.', '“Pronto. Cansei.” E dormiu no mesmo instante, de boca aberta.'],
  gato: ['“Miau.” …Isso é um casaco do ano PASSADO?', 'Ele parou, cheirou o cachecol que a cidade fez para ele, deu três voltas e se deitou em cima da rua. RONROM.'],
  gryla: ['“Quem foi? Não precisa falar. Eu sei quem foi. Foram TODOS.”', 'Do fundo do saco saiu a lista mais antiga. Nela, com letra de criança, havia um nome só: “Grýla”.'],
  velha: ['Leve tudo. Menos a lanterna. Por favor, menos a lanterna.', 'A Velha do Bosque de Ferro baixou as agulhas. No vaso vazio dela, alguma coisa verde se mexeu.'],
  alviss: ['Na verdade, tecnicamente, você está errado.', 'O Alvíss fechou o livro, coçou a barba e disse três palavras que nunca tinha dito: “eu não sei”.'],
  logi: ['Você vai terminar esse telhado?', 'Buuurp! O Logi pediu desculpas e devolveu os bancos da praça. Meio chamuscados.'],
  skoll: ['E agora? Alguém me explica o que se faz DEPOIS de alcançar?', 'Hic! Ele cuspiu o pedaço do sol!'],
  mapinguari: ['Não abro a boca! Prometi!', 'Buuurp! O Mapinguari soltou um arroto, e os relógios voltaram para a cidade.'],
  papao: ['Buu! Não? Nem um pouquinho?', 'O Bicho-Papão sentou no chão e abraçou o ursinho. Medo de quem, mesmo?'],
  matinta: ['Prometeu, tem que cumprir!', 'A Matinta Perera pousou de vez! Agora ela quer saber se tem mais bolo.'],
  hrym: ['Todos a bordo! Não é pergunta.', 'O Naglfar encalhou, e o capitão cruzou os braços!'],
  jormungandr: ['Onde está o meu irmão?', 'O círculo se fechou! A serpente dormiu em volta da ilha.'],
  boto: ['Tire o pé do chão, meu bem, e não toque no chapéu.', 'Fim do baile! O Boto devolveu a lâmpada do farol.'],
  eclipse: ['O sol desta cidade se apaga hoje!', 'O Barão Eclipse foi derrotado! O sol volta a brilhar.'],
};

const FOES = 10, WAVES = [3, 4, 6], STING_HEALTH = 3, HEAVY_HEALTH = 60, HEAVY_SIZE = 3;
const BOLTS = 48, BOLT_SPEED = 45, BOLT_LIFE = 3, FIRE_RANGE = 95, REST = 4, REGEN = 0.12;
const RINGS = 10, RING_RADIUS = 7, PACE = 24, HEAD_START = 8, REACH = 7;
const RUNNER_HEALTH = 45, RUNNER_SPEED = 27, RUNNER_ROUTE = 18;
const COPIES = 3; // beacons of each kind; there is only one of each villain
const DUEL_REACH = 14;
const NOEL_TRIES = 6000; // the streets of Porto Áureo leave few places for him
const OFF_ROAD = 4; // room between a waiting villain and the road
const CLEAR = 4; // and the leaves
const NOEL_NEAR = 160, NOEL_FAR = 420; // how far from the hero Noel hides
const TOUR_ROWS = 4, TOUR_REACH = 14, TOUR_PACE = 42;
const DROPS = 5, DROP_PACE = 11, FUSES = 6, FUSE_PACE = 17, FUSE_REACH = 9, FUSE_HIGH = 14, KITES = 6, KITE_ROOM = 2, KITE_SPEED = 7, KITE_PACE = 17, KITE_REACH = 6, GUARD_TIME = 75, CORE_HEIGHT = 7, CORE_DAMAGE = 0.035;

interface Enemy extends Foe { velocity: THREE.Vector3; goal: THREE.Vector3; health: number; /** Health at the start. */ full: number; size: number; reload: number; hidden: number; flash: number; /** What it shoots at. */ prey: THREE.Vector3 }
export interface Beacon { kind: Kind; position: THREE.Vector3; mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> }

const LAND = inset(INNER, 10);
const rand = (n: number) => (Math.random() - 0.5) * 2 * n;
const between = (a: number, b: number) => a + Math.random() * (b - a);

const DARK = 0x1d1c24, STEEL = 0x565a66, VIOLET = 0x4a2468, TRIM = 0xb9a14a;
type Piece = [geo: THREE.BufferGeometry, hex: number];
function weld(pieces: Piece[]) {
  return mergeGeometries(pieces.map(([geo, hex]) => {
    const out = geo.index ? geo.toNonIndexed() : geo, c = new THREE.Color(hex), n = out.getAttribute('position').count;
    out.deleteAttribute('uv');
    return out.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => c.toArray()).flat(), 3));
  }));
}
/** A flat plate from an outline of [across, along] points; the nose is towards +Z. */
const plate = (outline: [number, number][], thick: number) =>
  new THREE.ExtrudeGeometry(new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, z))), { depth: thick, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }).rotateX(Math.PI / 2).translate(0, thick / 2, 0);
const mirrored = (outline: [number, number][], side: number) => outline.map(([x, z]): [number, number] => [x * side, z]);
const box = (w: number, h: number, d: number, x: number, y: number, z: number) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const tube = (r: number, back: number, length: number, x: number, y: number, z: number) => new THREE.CylinderGeometry(r, back, length, 10).rotateX(Math.PI / 2).translate(x, y, z);

// The ships below are simple shapes, shown until the models made in Blender arrive. The models keep their size and centre.
/** Ferrão: a slim body between two drooping wings, with a long tail and a gun under the nose. */
export const stingGeometry = () => weld([
  [plate([[-0.2, 1.15], [0.2, 1.15], [0.42, 0.35], [0.34, -0.7], [0.12, -1], [-0.12, -1], [-0.34, -0.7], [-0.42, 0.35]], 0.3), DARK],
  [plate([[-0.12, 0.8], [0.12, 0.8], [0.26, 0.2], [0.18, -0.75], [-0.18, -0.75], [-0.26, 0.2]], 0.16).translate(0, 0.24, 0), STEEL],
  [box(0.06, 0.1, 1, 0, 0.36, -0.15), TRIM],
  [tube(0.05, 0.09, 1, 0, -0.27, 0.85), STEEL], [box(0.16, 0.18, 0.5, 0, -0.24, 0.3), DARK],
  [tube(0.09, 0.03, 0.95, 0, 0.03, -1.4), STEEL], [plate([[-0.3, -1.65], [0, -1.5], [0.3, -1.65], [0, -2]], 0.05), VIOLET],
  ...[1, -1].flatMap((s): Piece[] => [
    [plate(mirrored([[0.3, 0.45], [0.95, 0.1], [1.65, -0.75], [1.5, -0.8], [0.8, -0.5], [0.3, -0.45]], s), 0.07).rotateZ(-s * 0.22), VIOLET],
    [plate(mirrored([[0.35, 0.4], [0.95, 0.14], [1.62, -0.7], [0.9, 0]], s), 0.12).rotateZ(-s * 0.22), STEEL],
    [tube(0.13, 0.17, 0.6, s * 0.36, 0.04, -0.6), DARK],
  ]),
]);
/** Couraçado: a wide barge in layered armour, with a turret, side guns and four engines. Drawn HEAVY_SIZE times larger. */
export const heavyGeometry = () => weld([
  [plate([[-0.45, 1.05], [0.45, 1.05], [0.95, 0.5], [0.95, -0.65], [0.6, -1], [-0.6, -1], [-0.95, -0.65], [-0.95, 0.5]], 0.36), DARK],
  [plate([[-0.38, 0.85], [0.38, 0.85], [0.72, 0.4], [0.72, -0.5], [-0.72, -0.5], [-0.72, 0.4]], 0.14).translate(0, 0.27, 0), STEEL],
  [plate([[-0.3, 0.6], [0.3, 0.6], [0.5, 0.2], [0.5, -0.4], [-0.5, -0.4], [-0.5, 0.2]], 0.14).translate(0, -0.27, 0), STEEL],
  [new THREE.CylinderGeometry(0.26, 0.34, 0.2, 10).translate(0, 0.44, -0.05), VIOLET], [tube(0.05, 0.06, 0.75, 0.1, 0.46, 0.45), STEEL], [tube(0.05, 0.06, 0.75, -0.1, 0.46, 0.45), STEEL],
  ...[0.45, 0.15, -0.15].map((z): Piece => [box(1.5, 0.03, 0.05, 0, 0.355, z - 0.12), TRIM]),
  ...[1, -1].flatMap((s): Piece[] => [
    [box(0.3, 0.42, 0.95, s * 1.12, 0, -0.05), VIOLET], [box(0.08, 0.5, 0.7, s * 1.3, 0, -0.05), STEEL],
    [tube(0.08, 0.1, 0.7, s * 1.12, -0.08, 0.7), STEEL], [tube(0.17, 0.22, 0.4, s * 0.4, 0.06, -1.08), STEEL], [tube(0.14, 0.18, 0.35, s * 1.12, 0, -0.65), DARK],
  ]),
]);
/** The antenna of the guard mission: a tripod, a mast and two dishes. */
const antennaGeometry = () => weld([
  [new THREE.CylinderGeometry(1.5, 1.8, 0.5, 6).translate(0, 0.25, 0), DARK], [new THREE.CylinderGeometry(0.14, 0.26, 6.4, 8).translate(0, 3.4, 0), STEEL],
  ...[0, 1, 2].map((i): Piece => [new THREE.CylinderGeometry(0.07, 0.07, 3.6, 6).rotateZ(0.42).translate(0.75, 1.9, 0).rotateY((i * Math.PI * 2) / 3), STEEL]),
  ...[1, -1].map((s): Piece => [new THREE.CylinderGeometry(0.75, 0.2, 0.35, 12).rotateX(s * 1.2).translate(0, 4.7, s * 0.45), TRIM]),
]);
/** What glows: narrow eyes in front, engines behind. */
export const stingGlow = () => mergeGeometries([box(0.24, 0.045, 0.04, 0, 0.02, 1.19), ...[1, -1].flatMap((s) => [box(0.05, 0.05, 0.3, s * 0.36, 0.09, 0.72), tube(0.11, 0.11, 0.03, s * 0.36, 0.04, -0.92)])].map((g) => g.toNonIndexed()));
export const heavyGlow = () => mergeGeometries([box(0.6, 0.05, 0.05, 0, 0.05, 1.08), box(0.3, 0.04, 0.05, 0, -0.07, 1.08), ...[1, -1].flatMap((s) => [tube(0.16, 0.16, 0.03, s * 0.4, 0.06, -1.29), tube(0.05, 0.05, 0.03, s * 1.12, -0.08, 1.06), tube(0.12, 0.12, 0.03, s * 1.12, 0, -0.84)])].map((g) => g.toNonIndexed()));

export function createMissions(scene: THREE.Scene, hero: Hero, city: World, combat: ReturnType<typeof createCombat>, natal = NATAL, roster = rosterOf(natal), event = EVENT) {
  const chest = new THREE.Vector3(), to = new THREE.Vector3(), spot = new THREE.Vector3(), probe = new THREE.Vector3(), matrix = new THREE.Matrix4();
  const quat = new THREE.Quaternion(), scale = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), FORWARD = new THREE.Vector3(0, 0, 1);
  const instanced = (geo: THREE.BufferGeometry, material: THREE.Material, n: number) => {
    const mesh = new THREE.InstancedMesh(geo, material, n);
    mesh.frustumCulled = false;
    mesh.visible = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(mesh);
    return mesh;
  };
  const glow = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
  const armour = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.42, flatShading: true }), light = glow(4, 0.4, 2.4);
  // Small enemies first, then the heavy: [hull, glow] each.
  const looks = [[stingGeometry(), stingGlow()], [heavyGeometry(), heavyGlow()]].map(([hull, lamps]) => {
    const pair = [instanced(hull, armour, FOES), instanced(lamps, light, FOES)];
    pair[0].castShadow = true;
    return pair;
  });
  const painted = createShipMaterial();
  (['ferrao', 'couracado'] as const).forEach((name, i) => void dressShip(name, painted, looks[i][0], looks[i][1]));
  const shots = instanced(new THREE.CapsuleGeometry(0.13, 0.9, 3, 6).rotateX(Math.PI / 2), glow(5, 0.7, 3), BOLTS);
  const rings = [glow(0.6, 3.4, 4.5), glow(0.12, 0.6, 0.8)].map((m) => {
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(RING_RADIUS, 0.3, 8, 40), m);
    mesh.visible = false;
    scene.add(mesh);
    return mesh;
  });

  const antenna = new THREE.Mesh(antennaGeometry(), armour), lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.45).translate(0, CORE_HEIGHT, 0), glow(0.9, 1.3, 5));
  antenna.castShadow = true;
  antenna.visible = false;
  antenna.add(lamp);
  scene.add(antenna);
  const core = new THREE.Vector3();

  const enemies: Enemy[] = Array.from({ length: FOES }, () => {
    const e: Enemy = {
      position: new THREE.Vector3(), velocity: new THREE.Vector3(), goal: new THREE.Vector3(),
      health: 0, full: 1, size: 1, radius: 1.5, reload: 0, hidden: 0, flash: 0, prey: chest, wait: Infinity, visible: false, hostile: true,
      hurt(damage) {
        if (e.wait > 0) return;
        e.health -= damage;
        e.flash = 1;
        if (e.health > 0) return;
        remove(e);
        missions.kills++;
      },
    };
    return e;
  });
  combat.foes.push(...enemies);
  const alive = () => enemies.filter((e) => e.wait <= 0);
  function remove(e: Enemy) {
    e.wait = Infinity;
    e.visible = false;
    combat.burst(e.position, e.size > 1 ? 2 : 0.8);
  }

  /** A free point in the air around another. */
  function around(centre: THREE.Vector3, out: THREE.Vector3, near: number, far: number, radius: number) {
    for (let i = 0; i < 24; i++) {
      const a = Math.random() * Math.PI * 2, d = between(near, far);
      out.set(centre.x + Math.cos(a) * d, Math.max(centre.y + between(2, 17), 9), centre.z + Math.sin(a) * d);
      if (!combat.blocked(out, radius)) return true;
    }
    return false;
  }
  function arrive(e: Enemy) {
    if (!around(e.prey, e.position, 40, 70, e.radius + 1)) e.position.copy(e.prey).y += 60;
    e.velocity.set(0, 0, 0);
    e.goal.copy(e.position);
    e.hidden = 0;
    e.reload = between(1.5, 3);
  }
  function send(count: number, size = 1, prey = chest) {
    for (const e of enemies.filter((x) => x.wait > 0).slice(0, count)) {
      e.size = size;
      e.prey = prey;
      e.radius = 1.5 * size;
      e.health = e.full = (size > 1 ? HEAVY_HEALTH : STING_HEALTH) * level.health;
      e.wait = 0;
      e.flash = 0;
      arrive(e);
    }
  }

  const bolts = Array.from({ length: BOLTS }, () => ({ at: new THREE.Vector3(), dir: new THREE.Vector3(), life: 0, damage: 0, size: 1 }));
  function launch(from: THREE.Vector3, dir: THREE.Vector3, damage: number, size = 1) {
    const b = bolts.find((x) => x.life <= 0);
    if (!b) return;
    b.at.copy(from);
    b.dir.copy(dir);
    Object.assign(b, { life: BOLT_LIFE, damage, size });
  }
  /** The hero is hit. */
  function strike(damage: number) {
    if (level.safeDodge && hero.dodge > 0) return;
    rest = REST;
    missions.shield = Math.max(0, missions.shield - damage * level.damage);
    missions.hit = 1;
    hero.shake = Math.max(hero.shake, 0.45);
  }
  function shoot(e: Enemy) {
    const heavy = e.size > 1, spread = heavy ? [-0.12, -0.06, 0, 0.06, 0.12] : [0];
    const lead = e.prey === chest ? (e.position.distanceTo(chest) / BOLT_SPEED) * 0.6 * level.lead : 0;
    for (const turn of spread) {
      to.copy(e.prey).addScaledVector(hero.velocity, lead).sub(e.position).normalize().applyAxisAngle(UP, turn);
      launch(spot.copy(e.position).addScaledVector(to, 1.2 * e.size), to, heavy ? 0.12 : 0.08);
    }
    e.reload = (heavy ? between(1.6, 2.2) : between(1.8, 3.2)) * level.pause;
  }

  function fight(e: Enemy, dt: number) {
    e.flash = Math.max(0, e.flash - 5 * dt);
    e.hidden = e.visible || e.prey !== chest ? 0 : e.hidden + dt;
    const distance = e.position.distanceTo(e.prey);
    // Whoever is left behind or stuck behind a building comes back into the fight.
    if (distance > 170 || e.hidden > 6) return arrive(e);
    const speed = (e.size > 1 ? 9 : 20) * level.speed;
    // Above the antenna any height will do: the way over a tower is long.
    const astray = e.prey === chest ? e.goal.distanceTo(chest) : Math.hypot(e.goal.x - e.prey.x, e.goal.z - e.prey.z);
    if (astray > 60 || to.subVectors(e.goal, e.position).length() < 4) around(e.prey, e.goal, 18, 42, e.radius + 1);
    e.velocity.lerp(to.subVectors(e.goal, e.position).setLength(speed), 1 - Math.exp(-2.5 * dt));
    spot.copy(e.position).addScaledVector(e.velocity, dt);
    if (!combat.blocked(spot, e.radius)) e.position.copy(spot);
    else {
      e.velocity.set(0, 0, 0);
      // Nobody brings back the ones after the antenna, so with a building in between they go up the wall and over the roof.
      const behind = e.prey !== chest && !!city.raycast(e.position, to.subVectors(e.prey, e.position).normalize(), distance - 1);
      if (behind && !combat.blocked(spot.copy(e.position).setY(e.position.y + speed * dt), e.radius)) { e.position.copy(spot); e.goal.set(e.prey.x, e.position.y + 4, e.prey.z); }
      else around(e.prey, e.goal, 18, 42, e.radius + 1);
    }
    e.reload -= dt;
    if (e.reload > 0 || distance > FIRE_RANGE) return;
    if (e.prey === chest ? e.visible : !city.raycast(e.position, to.subVectors(e.prey, e.position).normalize(), distance - 1)) shoot(e);
    else if (e.prey !== chest) { e.reload = 1; around(e.prey, e.goal, 18, 42, e.radius + 1); }
  }

  let tick = 0, rest = 0, shotColor = 0xff4fb0;
  function flyBolts(dt: number) {
    tick++;
    const speed = BOLT_SPEED * level.speed;
    bolts.forEach((b, i) => {
      if (b.life > 0) {
        // Each bolt looks four frames ahead, so only a quarter of them need a ray per frame.
        if ((tick + i) % 4 === 0) {
          const hit = city.raycast(b.at, b.dir, speed * dt * 5);
          if (hit) b.life = Math.min(b.life, hit.distance / speed);
        }
        b.at.addScaledVector(b.dir, speed * dt);
        b.life -= dt;
        if (b.at.distanceTo(chest) < 1.3 + b.size * 0.2) { b.life = 0; strike(b.damage); }
        // The antenna cannot dodge, so the hard level spares it the extra damage.
        if (missions.active === 'guard' && b.life > 0 && b.at.distanceTo(core) < 1.8) { b.life = 0; power -= CORE_DAMAGE * Math.min(1, level.damage); }
        if (b.life <= 0) city.scare?.(b.at, 12);
        if (b.life <= 0) for (let k = 0; k < 5; k++) combat.particles.emit(b.at.x, b.at.y, b.at.z, rand(6), rand(6), rand(6), 0.3, 0.35, shotColor, 0);
      }
      if (b.life > 0) matrix.compose(b.at, quat.setFromUnitVectors(FORWARD, b.dir), scale.setScalar(b.size)); else matrix.makeScale(0, 0, 0);
      shots.setMatrixAt(i, matrix);
    });
    shots.instanceMatrix.needsUpdate = true;
  }

  const beaconGeo = new THREE.CylinderGeometry(4, 4, 170, 28, 1, true).translate(0, 85, 0);
  const common = (Object.keys(KINDS) as Kind[]).filter((kind) => !isVillain(kind) && (!ONLY.includes(kind) || kind === PARTY[event!]));
  // Villains first: they get the best places, one in each quarter of the island.
  const beacons: Beacon[] = [...roster, ...Array.from({ length: COPIES }, () => common).flat()].map((kind) => {
    const mesh = new THREE.Mesh(beaconGeo, new THREE.ShaderMaterial({
      uniforms: { color: { value: new THREE.Color(KINDS[kind].color) }, power: { value: 1 } },
      vertexShader: 'varying float vUp; void main() { vUp = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 color; uniform float power; varying float vUp; void main() { gl_FragColor = vec4(color * power * (0.5 * pow(1.0 - vUp / 170.0, 2.0) + 1.4 * exp(-vUp * 1.6)), 1.0); }',
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    }));
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { kind, position: new THREE.Vector3(Infinity, 0, 0), mesh };
  });
  /** A flat, open spot on a street, square or roof, or null. */
  function flat(x: number, z: number, low: number) {
    if (!contains(LAND, x, z)) return null;
    const y = city.groundHeight(x, z, 500);
    if (y < low || y > 60 || combat.blocked(spot.set(x, y + 2.3, z), 4)) return null;
    if ([[4, 0], [-4, 0], [0, 4], [0, -4]].some(([u, w]) => Math.abs(city.groundHeight(x + u, z + w, 500) - y) > 0.3)) return null;
    return new THREE.Vector3(x, y, z);
  }
  /** Roofs to land on, one after the other; looks further away where low roofs are rare. */
  function plotDrops(from: THREE.Vector3) {
    const drops: THREE.Vector3[] = [];
    let last = from;
    for (let i = 0; i < 60000 && drops.length < DROPS; i++) {
      const a = Math.random() * Math.PI * 2, d = between(90, Math.min(190 + i * 0.2, 1200)), p = flat(last.x + Math.cos(a) * d, last.z + Math.sin(a) * d, 8);
      if (!p || drops.some((o) => o.distanceTo(p) < 60)) continue;
      drops.push(p);
      last = p;
    }
    return drops;
  }
  /** Places in the open, on streets and low roofs, to set the fireworks off from. */
  function plotFuses(from: THREE.Vector3) {
    const fuses: THREE.Vector3[] = [];
    let last = from;
    for (let i = 0; i < 20000 && fuses.length < FUSES; i++) {
      const a = Math.random() * Math.PI * 2, d = between(110, 210), p = flat(last.x + Math.cos(a) * d, last.z + Math.sin(a) * d, 0);
      if (!p || (city.crownGap?.(p.x, p.z) ?? Infinity) < 2 || [from, ...fuses].some((o) => o.distanceTo(p) < 90)) continue;
      fuses.push(p);
      last = p;
    }
    return fuses;
  }
  const lengthOf = (points: THREE.Vector3[], from: THREE.Vector3) => points.reduce((sum, p, i) => sum + p.distanceTo(i ? points[i - 1] : from), 0);
  /** Moves a beacon to the emptiest of some random spots, also away from where it was; its own kind counts as twice as near. */
  function settle(b: Beacon) {
    const noel = b.kind === 'noel', order = VILLAINS.indexOf(b.kind as Villain), quarter = order < 4 ? order : -1; // whoever came later takes the emptiest place
    let best: THREE.Vector3 | null = null, room = 0;
    for (let i = 0, found = 0; i < (noel ? NOEL_TRIES + 2000 : 2000) && found < 30; i++) {
      if (noel && i === NOEL_TRIES && best) break;
      let x = rand(575), z = rand(1180);
      if (quarter >= 0) { x = Math.abs(x) * (quarter % 2 ? 1 : -1); z = Math.abs(z) * (quarter < 2 ? -1 : 1); }
      // Noel hides close enough to be found on the first walk; if there is no room, anywhere will do.
      if (noel && i < NOEL_TRIES) { const a = rand(Math.PI), d = between(NOEL_NEAR, NOEL_FAR); x = hero.position.x + Math.cos(a) * d; z = hero.position.z + Math.sin(a) * d; }
      const p = flat(x, z, 0);
      if (!p || Math.hypot(hero.position.x - p.x, hero.position.z - p.z) < 100) continue;
      const berth = b.kind === 'hrym' ? 8 : 4.5; // villains are tall and wide, and one of them is a ship
      if (isVillain(b.kind) && combat.blocked(spot.copy(p).setY(p.y + 4.5), berth)) continue;
      if (isVillain(b.kind) && (p.y > 1 || city.nearRoad?.(p.x, p.z, OFF_ROAD))) continue; // on the ground, away from the cars
      if (isVillain(b.kind) && (city.crownGap?.(p.x, p.z) ?? Infinity) < CLEAR) continue; // no leaves may hide them
      found++;
      const gap = Math.min(...beacons.map((o) => Math.hypot(o.position.x - p.x, o.position.z - p.z) / (o.kind === b.kind ? 2 : 1)));
      if (gap > room) { best = p; room = gap; }
    }
    if (best) b.position.copy(best);
    b.mesh.position.copy(b.position);
  }
  /** One stop in every part of the island: up one side and down the other, from the part nearest to the start. */
  function plotTour(from: THREE.Vector3) {
    const stops: THREE.Vector3[] = [];
    for (let i = 0; i < TOUR_ROWS * 2; i++) {
      const side = i < TOUR_ROWS ? -1 : 1, row = i < TOUR_ROWS ? i : TOUR_ROWS * 2 - 1 - i;
      for (let tries = 0; tries < 300; tries++) {
        const p = flat(side * between(120, 520), -1100 + ((row + between(0.2, 0.8)) * 2200) / TOUR_ROWS, 0);
        // One on top of the beacon would be done before the tour starts.
        if (p && p.distanceTo(from) > TOUR_REACH * 2) { stops.push(p); break; }
      }
    }
    const first = stops.reduce((a, p, i) => (p.distanceTo(from) < stops[a].distanceTo(from) ? i : a), 0);
    return [...stops.slice(first), ...stops.slice(0, first)];
  }

  /** Whether something this wide goes from one point to the other without touching a wall. */
  function clearWay(a: THREE.Vector3, b: THREE.Vector3, radius: number) {
    const steps = Math.ceil(a.distanceTo(b) / radius);
    for (let i = 0; i <= steps; i++) if (combat.blocked(probe.lerpVectors(a, b, i / steps), radius)) return false;
    return true;
  }
  /** Points in open air, each in sight of the one before. room: also with this many metres free all the way between them. */
  function plotRoute(from: THREE.Vector3, length: number, room = 0) {
    let best: THREE.Vector3[] = [];
    for (let attempt = 0; attempt < 12 && best.length < length; attempt++) {
      const route: THREE.Vector3[] = [];
      let last = spot.copy(from).setY(from.y + 22).clone(), heading = Math.random() * Math.PI * 2;
      for (let tries = 0; tries < 400 && route.length < length; tries++) {
        const a = heading + rand(tries % 40 < 25 ? 1 : Math.PI), d = between(70, 115);
        const p = new THREE.Vector3(last.x + Math.cos(a) * d, between(18, 75), last.z + Math.sin(a) * d);
        if (!contains(INNER, p.x, p.z) || combat.blocked(p, RING_RADIUS + 1)) continue;
        if (city.raycast(last, to.subVectors(p, last).normalize(), p.distanceTo(last))) continue;
        if (room && route.length && !clearWay(last, p, room)) continue; // the first leg starts at the beacon, and only the hero flies it
        route.push(p);
        last = p;
        heading = a;
      }
      if (route.length > best.length) best = route;
    }
    return best;
  }

  let here: Beacon | null = null, wave = 0, pause = 0, left = 0, next = 0, heavy: Enemy | null = null, runner: Enemy | null = null, power = 1, leg = 1; // leg: 1 when the kite goes down the wind, 0 when it comes back
  let route: THREE.Vector3[] = [], noticeTime = 0, warn = !!event; // announced when the game starts, not over the menu
  const say = (text: string, seconds = 5) => { missions.notice = text; noticeTime = seconds; };
  const villains = createVillains(scene, { hero, chest, city, combat, around, shoot: launch, strike, send, helpers: () => alive().length, say }, roster);

  function begin(b: Beacon) {
    here = b;
    missions.active = b.kind;
    missions.shield = 1;
    rest = 0;
    missions.caught = 0;
    if (b.kind === 'swarm') { wave = 0; send(WAVES[0]); }
    if (b.kind === 'heavy') { send(1, HEAVY_SIZE); heavy = alive()[0]; send(2); }
    if (b.kind === 'race') {
      route = plotRoute(b.position, RINGS);
      next = 0;
      left = HEAD_START + lengthOf(route, b.position) / PACE;
    }
    if (b.kind === 'chase') {
      route = plotRoute(b.position, RUNNER_ROUTE);
      next = 1;
      send(1);
      runner = alive()[0];
      runner.health = runner.full = RUNNER_HEALTH * level.health;
      runner.reload = 9; // it only runs
      runner.position.copy(route[0]);
      send(2);
    }
    if (b.kind === 'delivery') {
      route = plotDrops(b.position);
      next = 0;
      left = HEAD_START + lengthOf(route, b.position) / DROP_PACE;
    }
    if (b.kind === 'fireworks') {
      route = plotFuses(b.position);
      next = 0;
      left = HEAD_START + lengthOf(route, b.position) / FUSE_PACE;
    }
    if (b.kind === 'kites') {
      // Each kite goes back and forth on one leg of the route, which is known to be clear.
      route = plotRoute(b.position, KITES * 2 + 1, KITE_ROOM);
      next = 0;
      left = HEAD_START + lengthOf(route, b.position) / KITE_PACE;
      release(0);
    }
    if (b.kind === 'tour') {
      route = plotTour(b.position);
      next = 0;
      left = HEAD_START + lengthOf(route, b.position) / TOUR_PACE;
    }
    if (b.kind === 'guard') {
      antenna.position.copy(b.position);
      core.copy(b.position).y += CORE_HEIGHT;
      power = 1;
      left = GUARD_TIME;
      pause = 0;
    }
    shotColor = isVillain(b.kind) ? KINDS[b.kind].color : 0xff4fb0;
    if (isVillain(b.kind)) (shots.material as THREE.MeshBasicMaterial).color.setHex(shotColor).multiplyScalar(4);
    else (shots.material as THREE.MeshBasicMaterial).color.setRGB(5, 0.7, 3);
    if (isVillain(b.kind)) {
      villains.begin(b.kind, b.position);
      const hello = (b.kind === 'jormungandr' && hero.thunder ? 'Você outra vez? ' : '') + LINES[b.kind][0];
      say(`${hello.startsWith('“') ? hello : `“${hello}”`} ${KINDS[b.kind].brief}${/[.…?!]$/.test(KINDS[b.kind].brief) ? '' : '.'}`, 9);
    } else say(KINDS[b.kind].brief);
  }
  function end(won: boolean, text: string) {
    for (const e of alive()) remove(e);
    for (const b of bolts) b.life = 0;
    flyBolts(0);
    for (const r of rings) r.visible = false;
    if (won) {
      const { kind } = here!;
      missions.done++;
      missions.won.push({ kind, first: isVillain(kind) && !missions.beaten.has(kind) });
      if (isVillain(kind)) missions.beaten.add(kind);
    }
    villains.end(won);
    missions.boss = null;
    if (won) settle(here!);
    else here!.mesh.position.copy(here!.position);
    here = heavy = runner = missions.active = missions.target = missions.kite = null;
    if (!won) missions.caught = 0;
    missions.shield = 1;
    missions.objective = '';
    say(text);
  }

  /** The next loose kite. */
  function release(i: number) {
    next = i;
    missions.kite = route[i * 2 + 1].clone();
    leg = 1;
  }

  function flee(e: Enemy, dt: number) {
    e.flash = Math.max(0, e.flash - 5 * dt);
    // Straight from point to point: those lines are known to be clear.
    const left = to.subVectors(route[next], e.position).length(), speed = RUNNER_SPEED * level.speed, step = speed * dt;
    e.velocity.copy(to).setLength(speed);
    if (left > step) e.position.addScaledVector(e.velocity, dt);
    else { e.position.copy(route[next]); next++; }
  }

  function run(dt: number) {
    const foes = alive();
    if (missions.active === 'swarm') {
      if (foes.length) pause = 2;
      else if (wave === WAVES.length - 1) return end(true, 'Enxame derrotado!');
      else if ((pause -= dt) <= 0) send(WAVES[++wave]);
      missions.objective = `Onda ${wave + 1} de ${WAVES.length}: ${foes.length ? `faltam ${foes.length}` : 'preparar'}`;
    } else if (missions.active === 'heavy') {
      if (heavy!.wait > 0) return end(true, 'Couraçado destruído!');
      missions.objective = `Blindagem do Couraçado: ${Math.ceil((heavy!.health / heavy!.full) * 100)}%`;
    } else if (missions.active === 'chase') {
      if (runner!.wait > 0) return end(true, 'Mensageiro interceptado!');
      if (next >= route.length) return end(false, 'O mensageiro escapou. O feixe continua lá se quiser repetir.');
      const remaining = runner!.position.distanceTo(route[next]) + lengthOf(route.slice(next + 1), route[next]);
      missions.objective = `Mensageiro: ${Math.ceil((runner!.health / runner!.full) * 100)}%, escapa em ${Math.ceil(remaining / (RUNNER_SPEED * level.speed))} s`;
    } else if (missions.active === 'delivery') {
      const p = route[next];
      left -= dt;
      if (hero.state === 'ground' && Math.hypot(p.x - chest.x, p.z - chest.z) < 6 && Math.abs(p.y - hero.position.y) < 1.5) {
        for (let k = 0; k < 20; k++) combat.particles.emit(p.x + rand(3), p.y + 0.5, p.z + rand(3), rand(3), 6 + rand(4), rand(3), 0.8, 0.5, 0xffe45c, 0);
        if (++next === route.length) return end(true, `Entregas feitas, com ${left.toFixed(1)} s de sobra!`);
      }
      if (left <= 0) return end(false, 'O tempo acabou. O feixe continua lá se quiser repetir.');
      here!.mesh.position.copy(route[next]);
      missions.objective = `Entrega ${next + 1} de ${route.length}: ${Math.ceil(left)} s`;
    } else if (missions.active === 'fireworks') {
      const p = route[next];
      left -= dt;
      if (Math.hypot(p.x - chest.x, p.z - chest.z) < FUSE_REACH && chest.y < p.y + FUSE_HIGH) {
        missions.lit.push(p);
        for (let k = 0; k < 24; k++) combat.particles.emit(p.x + rand(3), p.y + 0.5, p.z + rand(3), rand(5), 8 + rand(6), rand(5), 0.9, 0.5, 0xffc21a, 0);
        if (++next === route.length) return end(true, `O céu está em festa, com ${left.toFixed(1)} s de sobra!`);
      }
      if (left <= 0) return end(false, 'O tempo acabou. O feixe continua lá se quiser repetir.');
      here!.mesh.position.copy(route[next]);
      missions.objective = `Fogos ${next + 1} de ${route.length}: ${Math.ceil(left)} s`;
    } else if (missions.active === 'kites') {
      const count = Math.floor((route.length - 1) / 2), at = missions.kite!, goal = route[next * 2 + 1 + leg], step = KITE_SPEED * dt;
      left -= dt;
      if (to.subVectors(goal, at).length() > step) at.addScaledVector(to.normalize(), step); else leg = 1 - leg;
      if (at.distanceTo(chest) < KITE_REACH) {
        missions.caught++;
        for (let k = 0; k < 30; k++) combat.particles.emit(at.x + rand(2), at.y + rand(2), at.z + rand(2), rand(9), rand(9), rand(9), 0.9, 0.5, [0xff2f7a, 0xffe03a, 0x18d0e0][k % 3], 0);
        if (next + 1 === count) return end(true, `Todas as pipas a salvo, com ${left.toFixed(1)} s de sobra!`);
        release(next + 1);
      }
      if (left <= 0) return end(false, 'O vento levou a pipa. O feixe continua lá se quiser repetir.');
      missions.objective = `Pipa ${next + 1} de ${count}: ${Math.ceil(left)} s`;
    } else if (missions.active === 'tour') {
      const p = route[next];
      left -= dt;
      if (Math.hypot(p.x - chest.x, p.z - chest.z) < TOUR_REACH && chest.y < p.y + 170) {
        for (let k = 0; k < 24; k++) combat.particles.emit(chest.x + rand(4), chest.y + rand(4), chest.z + rand(4), rand(8), rand(8), rand(8), 0.7, 0.5, 0xf2f4ff, 0);
        if (++next === route.length) return end(true, `Volta completa, com ${left.toFixed(1)} s de sobra!`);
      }
      if (left <= 0) return end(false, 'O tempo acabou. O feixe continua lá se quiser repetir.');
      here!.mesh.position.copy(route[next]);
      missions.objective = `Parada ${next + 1} de ${route.length}: ${Math.ceil(left)} s`;
    } else if (missions.active && isVillain(missions.active)) {
      if (villains.update(dt)) return end(true, LINES[missions.active][1]);
      missions.boss = villains.health;
      const left = villains.cores.filter((c) => c.wait <= 0).length, helpers = foes.length ? ` Ferrões por perto: ${foes.length}.` : '';
      missions.objective = missions.active === 'eclipse' ? (left ? `O escudo dele está ligado${left < 3 ? ', mas enfraqueceu!' : '.'}` : 'O escudo caiu!')
        : missions.active === 'loki' ? (villains.form === 'loki' ? 'É o Loki de verdade!' : `Aquele é mesmo o ${KINDS[villains.form].name.split(',')[0]}?`)
        : missions.active === 'fenrir' && villains.loops.some((l) => l.on) ? `Ele está sem fôlego! Fita: ${villains.loops.filter((l) => l.done).length} de ${villains.loops.length}`
        : missions.active === 'tenaz' && !villains.home ? 'Ele está sem casa!'
        : missions.active === 'jormungandr' && villains.act === 'stun' ? 'O círculo se fechou!'
        : missions.active === 'hel' && villains.act === 'leap' ? 'Ela está mudando de lado!'
        : missions.active === 'cuca' && villains.act === 'leap' ? 'Uaaaaah…'
        : missions.active === 'cuca' && !left ? 'Ela está cochilando… Shhh.'
        : missions.active === 'lobisomem' ? (villains.act === 'stun' ? 'Ele largou tudo para juntar os papéis!' : 'Ele se desvia de tudo, com muita educação.')
        : missions.active === 'mula' ? (villains.act === 'stun' ? 'Ela parou, e o freio está à mostra!' : villains.ridden ? 'Ela sentiu alguém ali. Segure firme!' : 'Os golpes só atiçam o fogo dela.')
        : missions.active === 'iara' ? (villains.act === 'stun' ? 'Ela saiu da onda para ver quem é você!' : villains.act === 'dash' ? 'Que música bonita… o escudo está indo embora…' : 'A onda dela apara tudo.')
        : missions.active === 'curupira' ? (villains.act === 'stun' ? 'Ele caiu da moita, todo enroscado!' : villains.lair >= 0 ? 'Ele se escondeu! Ficaram só as pegadas.' : 'No aberto, ninguém acerta esse menino.')
        : missions.active === 'skrymir' ? (villains.act === 'stun' ? 'Ele acordou, sentado e zonzo!' : 'Ele luta dormindo, e nem sente os golpes.')
        : missions.active === 'hugi' ? (villains.act === 'stun' ? 'Ele tropeçou e ficou sem fôlego!' : 'Ele se desvia antes de o golpe sair.')
        : missions.active === 'elli' ? (villains.act === 'stun' ? 'Ela se sentou para descansar!' : 'Nada tira a vovó do lugar.')
        : missions.active === 'utgarda' ? (villains.act === 'stun' ? 'A cortina caiu! Ele é pequenininho!' : 'Os golpes atravessam o rei.')
        : missions.active === 'cabra' ? (villains.act === 'stun' ? 'A voz está pedindo para você não atacar…' : villains.act === 'dash' ? 'A voz está mandando você atacar!' : 'Que voz é essa no rádio?')
        : missions.active === 'vaqueiro' ? (villains.act === 'stun' ? 'Ele caiu do cavalo!' : villains.roped ? 'Você está no laço dele!' : villains.act === 'leap' ? 'O laço está girando…' : 'O cavalo se desvia de tudo.')
        : missions.active === 'mae' ? (villains.act === 'stun' ? 'Ela desceu para olhar você de perto!' : villains.act === 'dash' ? 'Quanto ouro! “Sirva-se!”' : 'O brilho dela engole os golpes.')
        : missions.active === 'boi' ? (villains.act === 'stun' ? (villains.vigil > 0 ? 'O Boi está olhando para você…' : 'A plateia pede: “O último golpe!”') : 'Ele luta dançando. Ou dança lutando.')
        : missions.active === 'anoes' ? (villains.act === 'stun' ? 'Um acertou o outro! Estão vendo estrelas!' : villains.act === 'dash' ? 'Eles ergueram as colheres!' : 'Cada um defende o irmão.')
        : missions.active === 'baugi' ? (villains.act === 'stun' ? 'A broca caiu! Ele está de cabeça descoberta!' : villains.act === 'dash' ? villains.loosened ? 'A broca está balançando…' : 'Baugi gira, gira e não sai do lugar.' : 'A broca dele está bem apertada.')
        : missions.active === 'gunnlod' ? (villains.act === 'stun' ? 'Ela parou para ouvir a canção!' : villains.act === 'dash' ? `♪ ${villains.note || '…'}` : villains.answered ? `A canção continua: ${villains.answered} de 3.` : villains.waiting ? 'Ela espera uma resposta.' : 'Os três potes flutuam em volta dela.')
        : missions.active === 'bragi' ? (villains.act === 'stun' ? 'Ele largou a harpa e está ouvindo!' : villains.heard.length ? `Folhas escritas: ${villains.heard.length} de 3.` : 'As três folhas estão em branco.')
        : missions.active === 'perna' ? (villains.act === 'stun' ? 'Ela caiu de sola para cima!' : villains.act === 'dash' ? 'Ela tirou o pé do chão!' : 'O pé dela está firme no chão.')
        : missions.active === 'fulo' ? (villains.act === 'stun' ? 'Licença pedida. Ela prendeu o cabelo!' : villains.gift ? 'O pote de mel está com você.' : 'O cabelo dela segura tudo.')
        : missions.active === 'pisa' ? (villains.act === 'stun' ? 'Ela caiu sentada!' : villains.climbs > 1 ? 'As telhas estão acabando.' : villains.climbs ? 'Ela não aguenta ver ninguém acima dela.' : 'Tudo o que vem de baixo bate no tamanco.')
        : missions.active === 'romao' ? (villains.tamed ? 'Acabou o vento: o gorro está com o Saci!' : villains.act === 'stun' ? 'Ele caiu sentado, sem o gorro!' : villains.act === 'dash' ? 'Dentro do vento, nada o atinge.' : 'O Saci veio, devagar, com uma peneira.')
        : missions.active === 'ran' ? (villains.act === 'stun' ? 'Ela se enrolou na própria rede!' : villains.act === 'dash' ? 'A rede se abriu no ar e vem vindo!' : 'A rede dela não deixa passar nada.')
        : missions.active === 'garm' ? (villains.act === 'stun' ? 'Barriga para cima! Ninguém está na porta!' : villains.act === 'dash' ? 'Ele esqueceu a porta e saiu correndo!' : 'Ele não sai da porta e rebate tudo com a pata.')
        : missions.active === 'nott' ? (villains.act === 'stun' ? 'Não sobrou sombra! O manto está aberto!' : 'O manto dela engole tudo o que chega perto.')
        : missions.active === 'surt' ? (villains.act === 'stun' ? 'Ele se sentou! Alguém está no posto!' : villains.act === 'dash' ? 'Ele está olhando para você. E para o posto.' : 'Nenhum golpe passa pela espada dele.')
        : missions.active === 'alamoa' ? (villains.act === 'stun' ? 'Ela parou para se olhar!' : villains.act === 'dash' ? 'A lanterna dela está atrás de você!' : 'Os golpes passam por ela como se passa pela luz.')
        : missions.active === 'barba' ? (villains.act === 'stun' ? 'A barba dele secou!' : villains.act === 'dash' ? 'Ele correu de volta para a poça!' : villains.puddle.wet > 0.95 ? 'A água o deixa novo a cada golpe.' : villains.puddle.wet > 0.5 ? 'Ele vem atrás de você, pingando.' : 'Ele quase não pinga mais.')
        : missions.active === 'caninana' ? (villains.act === 'stun' ? 'Ela ficou entalada!' : villains.act === 'dash' ? 'Ela sumiu. Por onde ela sai?' : 'Ela se dobra, e nenhum golpe pega.')
        : missions.active === 'cobra' ? (villains.act === 'stun' ? 'Ela está feliz demais para se defender!' : villains.act === 'dash' ? 'A porta está aberta.' : 'O casco dela aguenta tudo.')
        : missions.active === 'treze' ? (villains.act === 'stun' ? 'São treze! E estão discutindo.' : 'O casaco abafa todos os golpes.')
        : missions.active === 'leppa' ? (villains.act === 'stun' ? 'Ele se levantou! Está procurando a outra pantufa.' : 'As almofadas engolem todos os golpes.')
        : missions.active === 'gato' ? (villains.act === 'stun' ? 'Barriga para cima! Mas não faça cócegas.' : villains.act === 'dash' ? 'Ele viu um pontinho no chão!' : 'Ele sai da frente de todos os golpes, sem pressa.')
        : missions.active === 'gryla' ? (villains.act === 'stun' ? 'O saco rasgou! Ela está catando as listas!' : villains.act === 'dash' ? 'O saco está cheio! Ela mal consegue se virar.' : 'O saco engole todos os golpes, e cresce.')
        : missions.active === 'velha' ? (villains.act === 'stun' ? 'Ela está tonta e sem o xale!' : villains.act === 'dash' ? 'Tudo o que é de ferro está indo para o colo dela…' : 'O xale dela apara tudo.')
        : missions.active === 'alviss' ? (villains.act === 'stun' ? 'Os pés dele viraram pedra!' : villains.sunned > 0.3 ? 'Ele está suando atrás do guarda-chuva…' : 'Ele tem resposta para tudo.')
        : missions.active === 'logi' ? (villains.act === 'stun' ? 'Virou uma brasinha com soluço!' : villains.swell > 1.3 ? 'Ele está cada vez maior!' : 'Ele ainda está com fome.')
        : missions.active === 'skoll' ? (villains.act === 'stun' ? 'Ele freou! A barriga está acesa!' : 'Ele não para de correr…')
        : missions.active === 'mapinguari' && villains.act === 'stun' ? 'TRIIIIIM! A barriga abriu!'
        : missions.active === 'mapinguari' && villains.hour > 0.7 ? 'O tique-taque está acelerando…'
        : missions.active === 'papao' && villains.act === 'stun' ? 'Ele é… desse tamaninho?'
        : missions.active === 'matinta' && villains.act === 'leap' ? 'Ela está descendo!'
        : missions.active === 'matinta' && villains.act === 'stun' ? 'Ela parou para o café!'
        : missions.active === 'hrym' && villains.act === 'stun' ? 'O capitão ficou tonto!'
        : missions.active === 'hrungnir' && villains.act === 'stun' ? 'O coração dele está à mostra!'
        : missions.active === 'nidhogg' && villains.act === 'stun' ? 'Os dentes dele estão presos!'
        : missions.active === 'nidhogg' && villains.act === 'leap' ? 'Ele sumiu! O chão está tremendo…'
        : villains.unlit && villains.act !== 'aim' ? 'O fogo dele apagou.'
        : villains.hatless ? "Um boto fora d'água!"
        : villains.burning ? 'As asas dele pegaram fogo!'
        : villains.act === 'stun' && missions.active === 'thrym' ? 'O gelo do peito dele rachou!'
        : villains.act === 'stun' ? 'Está tonto!' : villains.act === 'aim' && missions.active !== 'miragem' ? 'Cuidado, vai atacar!' : `Derrote o vilão.${helpers}`;
    } else if (missions.active === 'guard') {
      if (power <= 0) return end(false, 'A antena caiu. O feixe continua lá se quiser repetir.');
      if ((left -= dt) <= 0) return end(true, 'Sinal enviado, antena salva!');
      // Pressure grows from three attackers to five; they take turns between antenna and hero.
      if (foes.length >= 3 + Math.floor((1 - left / GUARD_TIME) * 3)) pause = 5; // each kill buys the antenna some peace
      else if ((pause -= dt) <= 0) { send(1, 1, foes.filter((e) => e.prey === core).length * 2 <= foes.length ? core : chest); pause = left > GUARD_TIME - 3 ? 0.4 : 2; }
      missions.objective = `Antena: ${Math.ceil(power * 100)}%, faltam ${Math.ceil(left)} s`;
    } else {
      left -= dt;
      if (route[next].distanceTo(chest) < RING_RADIUS + 1) {
        const p = route[next++];
        for (let k = 0; k < 24; k++) combat.particles.emit(p.x + rand(5), p.y + rand(5), p.z + rand(5), rand(8), rand(8), rand(8), 0.6, 0.5, 0x3fe0ff, 0);
        if (next === route.length) return end(true, `Rota completa, com ${left.toFixed(1)} s de sobra!`);
      }
      if (left <= 0) return end(false, 'O tempo acabou. O feixe continua lá se quiser repetir.');
      rings.forEach((ring, i) => {
        const p = route[next + i];
        ring.visible = !!p;
        if (!p) return;
        ring.position.copy(p);
        ring.lookAt(next + i ? route[next + i - 1] : here!.position);
      });
      missions.objective = `Anel ${next + 1} de ${route.length}: ${Math.ceil(left)} s`;
    }
    if (missions.shield <= 0) return end(false, 'Escudo esgotado. O feixe continua lá se quiser repetir.');
    if (missions.active && isVillain(missions.active)) {
      // Pointing at the real Miragem would spoil the trick.
      const core = villains.cores.find((c) => c.wait <= 0);
      missions.target = missions.active === 'miragem' || villains.lair >= 0 ? null : villains.loops.find((l) => l.on && !l.done)?.at ?? core?.position ?? villains.boss.position;
      return;
    }
    missions.target = missions.active === 'kites' ? missions.kite : missions.active === 'race' || missions.active === 'delivery' || missions.active === 'tour' || missions.active === 'fireworks' ? route[next]
      : heavy?.position ?? runner?.position ?? foes.reduce<Enemy | null>((a, b) => (a && a.position.distanceTo(chest) < b.position.distanceTo(chest) ? a : b), null)?.position ?? (missions.active === 'guard' ? core : null);
  }

  const missions = {
    beacons,
    active: null as Kind | null,
    /** The beacon the hero is standing in, ready to start. */
    offer: null as Beacon | null,
    objective: '',
    notice: '',
    /** Where the marker points during a mission. */
    target: null as THREE.Vector3 | null,
    /** 0..1; only counts during missions. */
    shield: 1,
    /** 1 when the hero is hit, fading to 0. */
    hit: 0,
    kills: 0,
    done: 0,
    /** Missions won since the reader last emptied the list. first: a villain never beaten before. */
    won: [] as { kind: Kind; first: boolean }[],
    /** Places where fireworks were set off since the reader last emptied the list. */
    lit: [] as THREE.Vector3[],
    /** The loose kite to catch now, and how many the hero already carries. They stay after the mission is won. */
    kite: null as THREE.Vector3 | null,
    caught: 0,
    /** Health of the villain in a duel, 0..1. */
    boss: null as number | null,
    /** Villains beaten at least once. */
    beaten: new Set<Villain>(),
    /** Villains on the island now. */
    roster,
    villains,
    /** act: the start/quit button was pressed. Nothing here happens unless the player asks for it. */
    update(dt: number, act: boolean) {
      chest.copy(hero.position);
      chest.y += 1;
      missions.hit = Math.max(0, missions.hit - 2.5 * dt);
      if (warn) { warn = false; say(HELLO[event!], 12); }
      if ((noticeTime -= dt) <= 0) missions.notice = '';
      const offered = missions.active ? null : beacons.find((b) => Math.hypot(b.position.x - chest.x, b.position.z - chest.z) < (isVillain(b.kind) ? DUEL_REACH : REACH) && chest.y > b.position.y && chest.y < b.position.y + 60);
      missions.offer = offered ?? null;
      if (act && missions.active) end(false, 'Missão encerrada.');
      else if (act && offered) { begin(offered); missions.offer = null; }
      if (missions.active) {
        if ((rest -= dt) <= 0) missions.shield = Math.min(1, missions.shield + REGEN * dt);
        for (const e of alive()) if (e === runner) flee(e, dt); else fight(e, dt);
        flyBolts(dt);
        run(dt);
      }
      const busy = missions.active !== null;
      const fighting = shots.visible = missions.active !== null && KINDS[missions.active].fight;
      for (const mesh of looks.flat()) mesh.visible = fighting;
      for (const b of beacons) b.mesh.visible = !busy || (b === here && (missions.active === 'delivery' || missions.active === 'tour' || missions.active === 'fireworks'));
      // Up close the beam fades, so that it does not wash out the villain inside.
      for (const b of beacons) if (isVillain(b.kind)) b.mesh.material.uniforms.power.value = THREE.MathUtils.clamp((b.position.distanceTo(chest) - 20) / 60, 0.1, 1);
      antenna.visible = missions.active === 'guard';
      villains.draw(dt, busy ? [] : beacons);
      if (!fighting) return;
      looks.forEach(([hull, lamps], big) => {
        let n = 0;
        for (const e of enemies) {
          if (e.wait > 0 || Number(e.size > 1) !== big) continue;
          quat.setFromRotationMatrix(matrix.lookAt(e === runner ? spot.copy(e.position).add(e.velocity) : e.prey, e.position, UP));
          hull.setMatrixAt(n, matrix.compose(e.position, quat, scale.setScalar(e.size * (1 + e.flash * 0.12))));
          // The lamps swell just before a shot, as a warning.
          lamps.setMatrixAt(n++, matrix.scale(scale.set(1 + Math.max(0, 0.5 - e.reload), 1 + Math.max(0, 0.5 - e.reload) * 2, 1)));
        }
        hull.count = lamps.count = n;
        hull.instanceMatrix.needsUpdate = lamps.instanceMatrix.needsUpdate = true;
      });
    },
  };
  for (const b of beacons) settle(b);
  return missions;
}
