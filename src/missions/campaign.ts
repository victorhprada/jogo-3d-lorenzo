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
    ],
  },
];

/** The browser remembers how many steps were won in each world, counted from its first chapter: add new ones only at the end. */
export const CAMPAIGNS = {
  porto: { place: 'Porto Áureo', speaker: 'Nina, da torre de rádio', seasons: PORTO },
  /** Still to be written: a story of its own, not the one of Porto Áureo told again. */
  asgard: { place: 'Asgard', speaker: '', seasons: [] as Season[] },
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
