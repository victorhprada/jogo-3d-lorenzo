// The campaigns, one for each world: missions in an order, with a story told between them. Pure data and rules, no three.js or DOM.
import type { Kind } from './missions.ts';
import type { Villain } from './villain-body.ts';

/** What is heard on the radio: from the usual speaker of the world, or from somebody else. */
export type Line = string | { who: string; text: string };
/** kind: any mission of this kind counts. before: told when the step begins, and again when the game is reopened on it. */
export interface Step { kind: Kind; goal: string; before: Line[]; after: Line[] }
/** about: what the release page tells, without giving the end away. villain: who waits at the end. */
export interface Chapter { name: string; villain: Villain; about: string; steps: Step[] }
/** A month of the story, with a chapter a week. */
export interface Season { name: string; chapters: Chapter[] }
export const SEASON_LENGTH = 4;

/** Not Nina: the question mark is the clue. */
const FAKE = 'Nina, da torre de rádio?', BARON = 'Barão Eclipse';

const HEIMDALL = 'Heimdall, o vigia da ponte', THRYM = 'Thrym, o Rei do Gelo', NINA = 'Nina, da torre de rádio';

// The whole season is planned in historia-asgard.md; a chapter comes in every week.
const ASGARD: Season[] = [
  {
    name: 'O Lobo Acordou',
    chapters: [
      {
        name: 'O Ladrão da Trombeta', villain: 'thrym',
        about: 'A trombeta que avisa Asgard do perigo sumiu. O ladrão só devolve se ganhar uma noiva, e o casamento já tem data.',
        steps: [
          {
            kind: 'tour', goal: 'Dê uma volta por Asgard',
            before: [{ who: NINA, text: 'Krrr… alô? Herói? Ouvi um trovão enorme, e ele veio daí, de Asgard! Procure o Ratatosk, ele sabe de tudo… krrr…' }, 'Sei mesmo! Ratatosk, o esquilo mais rápido da Yggdrasil, ao seu dispor. Levo recados. E fofocas. Mais fofocas.', 'Siga os feixes brancos e dê uma volta pela ilha comigo!'],
            after: ['Bonita, a minha casa, não é? Mas você reparou no silêncio?', 'Todo dia, a esta hora, o Heimdall toca a Gjallarhorn, a trombeta que avisa do perigo. Hoje, nada!'],
          },
          {
            kind: 'guard', goal: 'Proteja a antena do Heimdall',
            before: [{ who: HEIMDALL, text: 'Roubaram a minha trombeta. Sem ela, ninguém ouve o inimigo chegar.' }, 'A Nina mandou uma antena de Porto Áureo. Com ela, o Heimdall escuta a ilha inteira.', 'Só que os Ferrões vieram atrás, pela ponte do arco-íris! Defenda a antena até ele achar o ladrão.'],
            after: [{ who: HEIMDALL, text: 'Ouço gelo rachando. Passos muito pesados. E alguém ensaiando… uma valsa?' }, 'Uma valsa? Ih! Eu conheço um gigante que está doido para se casar.'],
          },
          {
            kind: 'chase', goal: 'Pegue o mensageiro do gigante',
            before: ['Tem um mensageiro saindo com uma carta, e não sou eu! Que ofensa!', 'Alcance o feixe verde e pegue a carta antes que ele escape.'],
            after: ['Deixa eu ler… “Devolvo a trombeta quando me trouxerem uma noiva. Assinado: Thrym, rei dos gigantes de gelo.”', 'Ele já pôs até a coroa de flores! Tive uma ideia: quem vai a esse casamento é você.'],
          },
          {
            kind: 'thrym', goal: 'Vença o Thrym',
            before: [{ who: THRYM, text: 'Que entre a noiva! Tem bolo, tem música e tem eu, que sou lindo!' }, 'Procure o X azul-claro no mapa. O gelo do Thrym é duro, mas racha no peito quando ele bate no chão.', 'Então voe, espere a pancada e acerte a rachadura antes que ela congele de novo!'],
            after: [{ who: HEIMDALL, text: 'A Gjallarhorn voltou. Asgard ouve de novo. Obrigado, herói.' }, { who: THRYM, text: 'Buá! Eu só guardei! Quem pegou a trombeta foi um amigo meu, muito simpático, muito sorridente…' }, 'Um amigo simpático? Não gostei disso. E, herói… aquele trovão da Nina? Aqui o céu estava limpo.'],
          },
        ],
      },
    ],
  },
];

const PORTO: Season[] = [
  {
    name: 'A Voz no Rádio',
    chapters: [
      {
        name: 'Sucata no Céu', villain: 'ferrugem',
        about: 'Naves estranhas tomam o céu do porto, e uma voz no rádio pede ferro. O que ela quer acordar?',
        steps: [
          {
            kind: 'tour', goal: 'Dê uma volta pela ilha',
            before: ['Alô, herói! Aqui é a Nina, da torre de rádio de Porto Áureo.', 'Apareceram naves estranhas no céu. Voe de uma ponta da ilha à outra e me conte o que você vê.'],
            after: ['Você viu? São Ferrões, e estão sobrevoando o porto inteiro!'],
          },
          {
            kind: 'swarm', goal: 'Derrube o enxame de Ferrões',
            before: ['Um enxame está assustando o pessoal na rua. Vá até o feixe rosa e derrube as três ondas.'],
            after: ['Que limpeza! Mas alguém está dando ordens para eles. Ouvi uma voz no rádio.'],
          },
          {
            kind: 'guard', goal: 'Proteja a antena da Nina',
            before: ['Vou ligar minha antena para descobrir de onde vem essa voz.', 'Os Ferrões vão tentar me calar. Fique perto da antena até o sinal ser enviado!'],
            after: ['Consegui! A voz pede ferro, muito ferro. E um mensageiro acabou de sair com o mapa dos galpões.'],
          },
          {
            kind: 'chase', goal: 'Pegue o mensageiro',
            before: ['Siga o feixe verde e alcance o mensageiro antes que ele entregue o mapa.'],
            after: ['O mapa marca um galpão velho do porto. Ali dormia uma máquina de amassar sucata…', 'A fornalha dela nunca se apagou. Herói, o Ferrugem acordou!'],
          },
          {
            kind: 'ferrugem', goal: 'Vença o Ferrugem',
            before: ['O Ferrugem quer transformar a cidade em sucata. Procure o X laranja no mapa.', 'Quando ele bater no chão, voe! E mire na fornalha, nas costas dele.'],
            after: ['Você conseguiu! Porto Áureo está a salvo, e o porto inteiro está gritando o seu nome.', 'Só uma coisa me preocupa: quem acordou o Ferrugem? No rádio, alguém riu e disse: “A rainha está a caminho.”'],
          },
        ],
      },
      {
        name: 'A Rainha do Enxame', villain: 'vespeira',
        about: 'Um zumbido derruba os rádios da cidade. O rastro dele leva a uma colmeia de metal, e a dona não gosta de visitas.',
        steps: [
          {
            kind: 'delivery', goal: 'Leve os abafadores aos telhados',
            before: ['Herói, é a Nina de novo! Os Ferrões voltaram, e agora zumbem todos juntos.', 'O zumbido está derrubando os rádios da cidade. Vá até o feixe amarelo, pegue meus abafadores e pouse em cada telhado marcado.'],
            after: ['Os rádios voltaram! E agora dá para ouvir de onde vem o zumbido.'],
          },
          {
            kind: 'race', goal: 'Siga o rastro do zumbido',
            before: ['O zumbido deixou anéis no ar, e eles somem depressa. Vá até o feixe azul-claro e atravesse todos!'],
            after: ['O rastro termina numa colmeia de metal. E tem um Couraçado de guarda na porta.'],
          },
          {
            kind: 'heavy', goal: 'Derrube o guarda da colmeia',
            before: ['Siga o feixe laranja até o Couraçado. Ele aguenta muito, então não pare de se mexer.', 'E cuidado com os dois Ferrões que voam com ele!'],
            after: ['A porta caiu! Mas a colmeia está vazia… A rainha saiu para procurar você.'],
          },
          {
            kind: 'vespeira', goal: 'Vença a Vespeira',
            before: ['A Vespeira acha que a cidade é a colmeia dela. Procure o X amarelo no mapa.', 'Quando ela mergulhar, esquive! Ela fica tonta por alguns segundos, e essa é a sua chance.'],
            after: ['A rainha caiu, e o enxame ficou sem saber para onde voar!', 'Achei um bilhete na colmeia: “Se a rainha falhar, chamem o ilusionista.” É a mesma voz do rádio.', 'Fique de olho, herói. De agora em diante, nem tudo o que você vê é verdade.'],
          },
        ],
      },
      {
        name: 'Nada É o que Parece', villain: 'miragem',
        about: 'Uma voz igual à da Nina dá ordens erradas pelo rádio. Em quem acreditar quando até os amigos podem ser truque?',
        steps: [
          {
            kind: 'tour', goal: 'Dê uma volta bem longa',
            before: [{ who: FAKE, text: 'Alô, alô, herói! Está tudo calmo hoje. Que tal dar uma volta bem longa pela ilha?' }, { who: FAKE, text: 'Siga os feixes brancos. E não precisa passar perto da torre, viu?' }],
            after: ['Herói! Aqui é a Nina de verdade! Quem mandou você voar não fui eu!', 'Enquanto você estava longe, alguém entrou na torre e levou as minhas chaves.'],
          },
          {
            kind: 'guard', goal: 'Defenda a antena da torre',
            before: ['A voz falsa quer desligar a minha antena para falar sozinha com a cidade.', 'Vá até o feixe azul-escuro e não deixe os Ferrões chegarem perto dela!'],
            after: ['Antena salva! Vamos combinar uma senha: quando for eu de verdade, vou dizer “farofa”.'],
          },
          {
            kind: 'chase', goal: 'Recupere as chaves da torre',
            before: [{ who: FAKE, text: 'Herói, é a Nina! Pode ir para casa, já achei as chaves.' }, 'Farofa! Farofa! Não achei nada! Um mensageiro está fugindo com elas. Siga o feixe verde!'],
            after: ['As chaves voltaram! E olhe o que caiu junto: um ingresso de teatro.', 'Está escrito “O Grande Miragem, o maior ilusionista do porto”. Então é ele!'],
          },
          {
            kind: 'delivery', goal: 'Leve os refletores aos telhados',
            before: ['Farofa! O Miragem se esconde entre reflexos, e truque nenhum gosta de luz forte.', 'Pegue meus refletores no feixe amarelo e pouse em cada telhado marcado.'],
            after: ['Luzes acesas! Agora eu estou vendo… um Miragem. Não, dois. Não, um monte deles!'],
          },
          {
            kind: 'miragem', goal: 'Vença o Miragem',
            before: ['Farofa! Só um deles é de verdade. Procure o X verde-água no mapa.', 'Olhe com calma: os reflexos piscam. Acerte o que não pisca!'],
            after: ['Farofa, farofa, farofa! O espetáculo acabou!', 'O Miragem contou de quem é a voz no rádio: do Barão Eclipse, que não suporta a luz.', 'E contou o plano dele também. Herói… o Barão quer apagar o sol.'],
          },
        ],
      },
      {
        name: 'O Dia sem Sol', villain: 'eclipse',
        about: 'O dono da voz enfim aparece. O Barão Eclipse quer apagar o sol de Porto Áureo, e o tempo está acabando.',
        steps: [
          {
            kind: 'swarm', goal: 'Proteja as ruas do último enxame',
            before: [{ who: BARON, text: 'Porto Áureo, aqui fala o Barão Eclipse. Aproveitem o sol: é a última vez que vão vê-lo.' }, 'Ele soltou os Ferrões que sobraram em cima das pessoas! Corra até o feixe rosa!'],
            after: ['Todo mundo a salvo! Mas o enxame era só para distrair a gente.'],
          },
          {
            kind: 'tour', goal: 'Procure os núcleos pela ilha',
            before: ['O Barão escondeu alguma coisa que está puxando a luz do sol.', 'Siga os feixes brancos de uma ponta da ilha à outra e olhe tudo lá de cima.'],
            after: ['São três núcleos de energia! São eles que alimentam o escudo do Barão.'],
          },
          {
            kind: 'heavy', goal: 'Pare o Couraçado que leva energia',
            before: ['Um Couraçado está carregando energia para os núcleos. Ele está no feixe laranja.', 'Se ele não chegar, o escudo do Barão vai poder cair!'],
            after: [{ who: BARON, text: 'Você está começando a me irritar, herói.' }, 'Ouviu isso? Ele está com medo!'],
          },
          {
            kind: 'race', goal: 'Voe até o esconderijo do Barão',
            before: ['Marquei com anéis o caminho mais rápido até o esconderijo. Vá até o feixe azul-claro.', 'O sol está enfraquecendo. Voe como você nunca voou!'],
            after: ['Você chegou a tempo! Daqui da torre eu vejo a capa escura dele.'],
          },
          {
            kind: 'eclipse', goal: 'Vença o Barão Eclipse',
            before: ['É ele, o dono da voz. Procure o X vermelho no mapa.', 'Destrua os três núcleos para derrubar o escudo e ataque logo. Se o escudo voltar, faça tudo de novo!', 'A cidade inteira está torcendo por você, herói.'],
            after: [{ who: BARON, text: 'Não… A luz… Tanta luz…' }, 'O sol voltou! Está todo mundo na rua, olhando para o céu e gritando o seu nome!', 'Obrigada, herói. A voz no rádio se calou, e Porto Áureo pode dormir em paz.', 'Espere. O rádio ligou sozinho. Isso é… um trovão? Parece vir de outro mundo. Parece vir de Asgard.'],
          },
        ],
      },
    ],
  },
];

/** The browser remembers how many steps were won in each world, counted from its first chapter: add new ones only at the end. */
export const CAMPAIGNS = {
  porto: { place: 'Porto Áureo', speaker: 'Nina, da torre de rádio', seasons: PORTO },
  /** Still to be written: a story of its own, not the one of Porto Áureo told again. */
  asgard: { place: 'Asgard', speaker: 'Ratatosk, o esquilo mensageiro', seasons: ASGARD },
};
export type WorldName = keyof typeof CAMPAIGNS;

const planOf = (seasons: Season[]) => seasons.flatMap(({ chapters }, s) => chapters.flatMap((chapter, i) => chapter.steps.map((step, k) => ({ step, chapter, season: s + 1, number: i + 1, at: k + 1 }))));
/** Seconds a line stays on screen: enough for a child to read it. */
const timeFor = (line: string) => 2.5 + line.length * 0.065;

/** done: steps won before. */
export function createCampaign(world: WorldName, done: number) {
  const { seasons, speaker } = CAMPAIGNS[world], PLAN = planOf(seasons);
  const voice = (line: Line) => (typeof line === 'string' ? { who: speaker, text: line } : line);
  done = Math.min(done, PLAN.length);
  /** A chapter just finished keeps the panel until its end is told. */
  let ended: ReturnType<typeof planOf>[number] | null = null, ending = 0;
  const queue = (PLAN[done]?.step.before ?? []).map(voice);
  let left = queue.length ? timeFor(queue[0].text) : 0;
  return {
    get done() { return done; },
    /** What to do now; null when the story is over. */
    get step(): Step | null { return PLAN[done]?.step ?? null; },
    /** What is being said, or '', and by whom. */
    get line() { return queue[0]?.text ?? ''; },
    get speaker() { return queue[0]?.who ?? speaker; },
    /** Steps written so far; none while the world waits for its story. */
    steps: PLAN.length,
    get season() { return PLAN[done]?.season ?? seasons.length; },
    get title() {
      const told = ended ?? PLAN[done];
      return told ? `Capítulo ${told.number}: ${told.chapter.name}` : '';
    },
    get goal() {
      const now = PLAN[done];
      return ended ? 'Capítulo completo!' : now ? `${now.at} de ${now.chapter.steps.length}: ${now.step.goal}` : '';
    },
    /** Time passes only while the lines can be read. */
    update(dt: number) {
      if (!queue.length || (left -= dt) > 0) return;
      queue.shift();
      if (queue.length) left = timeFor(queue[0].text);
      if (ended && --ending <= 0) ended = null;
    },
    /** A mission was won. 'step' when it was the one of the story, 'chapter' when it was the last of its chapter. */
    win(kind: Kind): 'step' | 'chapter' | null {
      const now = PLAN[done];
      if (now?.step.kind !== kind) return null;
      const next = PLAN[++done], over = next?.chapter !== now.chapter;
      ended = over ? now : null;
      ending = now.step.after.length;
      queue.splice(0, Infinity, ...[...now.step.after, ...(next?.step.before ?? [])].map(voice));
      left = queue.length ? timeFor(queue[0].text) : 0;
      return over ? 'chapter' : 'step';
    },
  };
}
export type Campaign = ReturnType<typeof createCampaign>;
