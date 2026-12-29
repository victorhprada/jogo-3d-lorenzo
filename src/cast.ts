// Who is who, for the release pages: the texts of the heroes, the story of each villain and where they show up.
import { CAMPAIGNS, SEASON_LENGTH } from './missions/campaign.ts';
import { KINDS } from './missions/missions.ts';
import { rosterOf, VILLAINS, type Villain } from './missions/villain-body.ts';

export const HEROES = {
  carcara: { name: 'Carcará', text: 'Soldado de armadura pesada, vermelha e preta, com reator azul no peito e propulsores reforçados nas costas. Voa, dispara, lança mísseis e tem o raio do peito e os lasers das mãos.',
    story: 'Ninguém em Porto Áureo sabe quem veste a armadura. Por baixo dela há uma pessoa comum, de camiseta e calça, que um dia viu as primeiras naves no céu da ilha e decidiu não ficar só olhando. Desde então, quando o reator azul acende, a cidade sabe que o Carcará está no ar.' },
  estrondo: { name: 'Estrondo', text: 'Deus do trovão de armadura azul-petróleo e cobre envelhecido, com uma pele no ombro. Golpeia e arremessa o Racha-Céu, lança raios e chama a tempestade.',
    story: 'Guardião de Asgard, Estrondo aprendeu a chamar a tempestade antes de aprender a andar. Quando o portal se abriu sobre Porto Áureo, ele atravessou com o Racha-Céu na mão para lutar ao lado do Carcará. O martelo Trovoada fica guardado: só sai quando a luta pede o golpe supremo.' },
};
/** A short tale for each villain, read on the page of the characters only. */
const STORIES: Record<Villain, string> = {
  ferrugem: 'Era uma máquina do porto, feita para amassar sucata. Esquecida num galpão, nunca se apagou de verdade, e um dia a máquina acordou sozinha, enferrujada e furiosa. Agora o Ferrugem quer transformar a cidade inteira em sucata.',
  vespeira: 'A Vespeira se coroou rainha dos Ferrões, as naves que zumbem sobre a ilha, e trata Porto Áureo como a colmeia dela. Rápida e vaidosa, jura que ninguém escapa do seu ferrão.',
  miragem: 'O Miragem foi o maior ilusionista dos palcos de Porto Áureo, até o dia em que a plateia descobriu os truques dele. Trocou o teatro pelos telhados e agora se esconde entre reflexos de si mesmo. Nem o espelho dele sabe mais quem é quem.',
  eclipse: 'O Barão Eclipse não suporta a luz. De armadura forjada e capa escura, veio apagar o sol de Porto Áureo para governar a ilha no escuro. Dizem que nada o atinge, e ele faz questão de repetir isso todos os dias.',
  thrym: 'Rei dos gigantes de gelo, dono de montanhas de ouro e muito vaidoso. Thrym só acha que falta uma coisa no seu palácio: uma noiva. Por isso guardou a trombeta de Heimdall e já vestiu a coroa de flores para a festa. Só não perguntem a ele por que ninguém aceitou o convite.',
  thjazi: 'Gigante das montanhas que se veste de águia e acha que tudo o que voa em Asgard pertence a ele. Quis as maçãs que mantêm os deuses jovens, mas não sabia colher. Então levou a dona delas, Iduna, transformada em noz e presa na garra. O ninho dele fica no pico mais gelado que existe, e não é por acaso.',
  loki: 'Loki já foi salmão, égua, velhinha e até mosca. Com meia máscara de cobre e um sorriso de lado, ele diz que nunca mente: só muda de cara. Conhece todos os segredos de Asgard e guarda um que não conta a ninguém. Repare no elo de corrente partido que ele leva no cinto.',
  fenrir: 'Quando era filhote, os deuses tiveram medo do tamanho que o Fenrir poderia ter e o prenderam no escuro. Ele cresceu sozinho, puxando a corrente, até o dia em que ela se partiu com um barulho de trovão. Agora o lobo está solto e furioso. Mas quem ouve o uivo com atenção percebe que ele parece mais triste do que bravo.',
  tenaz: 'Caranguejo-eremita não tem casca própria: pega emprestada a que encontra. O Mestre Tenaz cresceu tanto que concha nenhuma serve, e então descobriu os contêineres do cais. Ranzinza e muito apegado à casa, ele decidiu que o Porto inteiro está alugado, e para ele mesmo. O que ninguém sabe é o que fez um bicho desse tamanho sair do fundo do mar.',
  boto: 'Em noite de festa, ele sai do rio de terno branco, gravata-borboleta e cravo na lapela, e ninguém dança melhor. É gentil com todo mundo, vaidoso como ele só, e não tira o chapéu nem para dormir. Quando pedem para ver o que tem embaixo, ele muda de assunto e puxa outra música. Desta vez, porém, o Boto não veio só pela festa: ele anda olhando demais para o mar.',
  boitata: 'Dizem que, numa noite sem fim, uma cobra enorme comeu tantos olhos de bicho que o corpo dela ficou cheio de luz. Desde então o Boitatá vaga pelos campos e pelas águas, assustando quem põe fogo onde não deve. Ele é mais guardião do que monstro. Só que ninguém perguntou o que ele está guardando em volta do Porto.',
  jormungandr: 'Ela é tão comprida que dá a volta no mundo e segura a própria cauda para não se perder. Dormiu assim por séculos, coberta de coral, com navios antigos presos nas escamas. Até a noite em que ouviu, muito longe, um uivo que ela conhecia. Então soltou a cauda e foi procurar. Onde ela passa, o mar sobe. E ela nem percebe que o mundo é pequeno demais para uma saudade desse tamanho.',
  nidhogg: 'Há mais tempo do que os deuses se lembram, o Nidhogg mora no pé da Yggdrasil e rói a raiz dela. Não é maldade: os dentes dele não param de crescer. O que o tira do sério são os recados. O Ratatosk desce a árvore trazendo desaforos do alto, e o último dizia “minhoca”. Desta vez ele subiu para saber quem escreveu. Só esqueceu de contar que, enquanto roía, alguém lá embaixo lhe pediu um favor.',
  hrungnir: 'O Hrungnir é feito de pedra da cabeça aos pés, e até o coração dele é uma pedra de três pontas. Guarda o campo dos gigantes atrás de uma porta que arrancou da própria casa, e jura para quem perguntar que não sente nada. Mas toda manhã o Balder passava por ali e dava bom-dia. Era o único. Faz dias que ninguém passa, e ele anda batendo o pé com mais força do que precisa.',
  hrym: 'O Naglfar é um navio feito de unhas cortadas, e o Hrym é o capitão dele há mais tempo do que consegue contar. Muita gente jura que é um navio de guerra. Ele jura que não, mas ninguém fica por perto para ouvir. O trabalho dele é buscar convidados, um por um, e faz séculos que volta com todos os lugares vazios. Mesmo assim, antes de cada viagem, ele escova os bancos e acende a lanterna.',
  hel: 'A Hel cuida do mundo de baixo, onde o chá é sempre morno e as visitas são raras. Metade dela sente tudo: frio, saudade, vontade de rir. A outra é de gelo, e ficou assim de tanto ver gente indo embora. Ela é filha do Loki e irmã do Fenrir e da Jörmungandr, mas faz muito tempo que ninguém da família aparece. Pôs a mesa para cem pessoas, passou a noite dobrando guardanapos e sentou para esperar.',
  matinta: 'A Matinta Perera mora no alto, embrulhada num xale de penas, e conhece cada telhado de Porto Áureo pelo nome. De noite ela vira coruja e assobia, um assobio fino, comprido, até alguém abrir a janela e prometer um café. De manhã cedo ela volta para cobrar, de avental passado e xícara na mão. Nunca pediu mais do que isso, com um pedaço de bolo. Só que desta vez prometeram o café para amanhã. E faz muito tempo que hoje não acaba.',
  papao: 'O Bicho-Papão trabalha embaixo da cama desde que inventaram a cama. O serviço é simples: esperar a noite, fazer um barulhinho e lembrar às crianças que já passou da hora. Ele tem chinelos de dois pares diferentes, um ursinho que não gosta de comentar e muito orgulho da profissão. Só que o dia não acaba, ninguém mais se deita, e bicho-papão sem cama é só um bicho sem emprego. Então ele saiu para trabalhar na rua. No claro. E no claro ele não se sente nada bem.',
  noel: 'Este Noel cansou de entregar presente de graça. De óculos escuros e corrente de ouro, ele só aparece em dezembro, quando a neve cobre os dois mundos, e sai distribuindo pacotes que explodem. No dia 1º de janeiro some sem deixar rastro, e só volta no Natal seguinte.',
};
/** group: the heading of the page of the characters they are under. */
export interface Character { id: string; role: string; group: string; color: number; name: string; story: string; text: string }
const isle = rosterOf(false, false);
export const CAST: Character[] = [
  ...Object.entries(HEROES).map(([id, hero]) => ({ id, role: 'Herói', group: 'Os heróis', color: 0xffb547, ...hero })),
  ...VILLAINS.map((id) => {
    const [role, group] = id === 'noel' ? ['Vilão do especial de Natal', 'Só no Natal'] : isle.includes(id) ? ['Vilão', `Vilões de ${CAMPAIGNS.porto.place}`] : ['Vilão de Asgard', `Vilões de ${CAMPAIGNS.asgard.place}`];
    return { id, role, group, color: KINDS[id].color, name: KINDS[id].name, story: STORIES[id], text: `Charada: “${KINDS[id].brief}”` };
  }),
];
/** The few of the main page: the heroes, and who closes the last complete season of each world. */
export const MAIN = [...Object.keys(HEROES), ...Object.values(CAMPAIGNS).flatMap(({ seasons }) => seasons.filter(({ chapters }) => chapters.length === SEASON_LENGTH).at(-1)?.chapters.at(-1)?.villain ?? [])];
/** The chapters that end with this villain. */
export const chaptersOf = (id: string) => Object.values(CAMPAIGNS).flatMap(({ place, seasons }) => seasons.flatMap(({ chapters }, s) => chapters.flatMap(({ villain, name }, c) => (villain === id ? [`${place}, temporada ${s + 1}, capítulo ${c + 1}: ${name}`] : []))));
