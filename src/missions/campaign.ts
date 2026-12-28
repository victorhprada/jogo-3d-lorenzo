// The campaign: the missions of the island in an order, with a story told between them. Pure data and rules, no three.js or DOM.
import type { Kind } from './missions.ts';

/** kind: any mission of this kind counts. before: told when the step begins, and again when the game is reopened on it. */
export interface Step { kind: Kind; goal: string; before: string[]; after: string[] }
export interface Chapter { name: string; steps: Step[] }

export const SPEAKER = 'Nina, da torre de rádio';

/** The browser remembers how many steps were won, counted from the first chapter: add new ones only at the end. */
export const CHAPTERS: Chapter[] = [
  {
    name: 'Sucata no Céu',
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
];

const PLAN = CHAPTERS.flatMap((chapter, i) => chapter.steps.map((step, k) => ({ step, chapter, number: i + 1, at: k + 1 })));
export const STEPS = PLAN.length;

/** Seconds a line stays on screen: enough for a child to read it. */
const timeFor = (line: string) => 2.5 + line.length * 0.065;

/** done: steps won before. */
export function createCampaign(done: number) {
  done = Math.min(done, STEPS);
  let told = PLAN[done] ?? null; // the step the panel is about, also after the last one is won
  const queue = [...(told?.step.before ?? [])];
  let left = queue.length ? timeFor(queue[0]) : 0;
  return {
    get done() { return done; },
    /** What to do now; null when the story is over. */
    get step(): Step | null { return PLAN[done]?.step ?? null; },
    /** What Nina is saying, or ''. */
    get line() { return queue[0] ?? ''; },
    get title() { return told ? `Capítulo ${told.number}: ${told.chapter.name}` : ''; },
    get goal() {
      const now = PLAN[done];
      return now ? `${now.at} de ${now.chapter.steps.length}: ${now.step.goal}` : 'Capítulo completo!';
    },
    /** Time passes only while the lines can be read. */
    update(dt: number) {
      if (!queue.length || (left -= dt) > 0) return;
      queue.shift();
      if (queue.length) left = timeFor(queue[0]);
      else told = PLAN[done] ?? null;
    },
    /** A mission was won. 'step' when it was the one of the story, 'chapter' when it was the last of its chapter. */
    win(kind: Kind): 'step' | 'chapter' | null {
      const now = PLAN[done];
      if (now?.step.kind !== kind) return null;
      const next = PLAN[++done];
      queue.splice(0, Infinity, ...now.step.after, ...(next?.step.before ?? []));
      left = queue.length ? timeFor(queue[0]) : 0;
      if (next) told = next;
      return next?.chapter === now.chapter ? 'step' : 'chapter';
    },
  };
}
export type Campaign = ReturnType<typeof createCampaign>;
