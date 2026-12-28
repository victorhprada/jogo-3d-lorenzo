// The special events of the year, for the game, the release page and the calendar. Pure data and dates: a new event starts here.
export interface GameEvent {
  name: string;
  /** First and last day, both included, as [month, day] with January as 1. An event may go over the turn of the year. */
  from: [number, number]; until: [number, number];
  /** The variable of release.css with the colour of its card. */
  color: string;
  about: string; points: string[];
  /** Over the clock: while it is on and before it starts. */
  ends: string; starts: string;
  play: string;
}
export const EVENTS = {
  natal: {
    name: 'Especial de Natal', from: [12, 1], until: [12, 30], color: '--red',
    about: 'De 1 a 30 de dezembro neva nos dois mundos, e mais um vilão aparece na ilha.',
    points: ['Porto Áureo e Asgard ficam cobertos de neve.', 'O Noel Malandro se esconde na ilha: siga o gorro vermelho no mapa.', 'Os presentes dele são bombas. E ele não gosta nada de devolução.'],
    ends: 'O Noel vai embora em', starts: 'O Noel chega em', play: 'Jogar o especial',
  },
  virada: {
    name: 'Festa da Virada', from: [12, 31], until: [1, 1], color: '--night',
    about: 'Em 31 de dezembro e 1 de janeiro anoitece nos dois mundos, e o ano novo chega com fogos sobre a cidade.',
    points: ['Janelas acesas, lua, estrelas e fogos no céu de Porto Áureo e de Asgard.', 'Fogos da Virada, uma missão só da festa: desça em cada feixe dourado e acenda os fogos antes do tempo acabar.', 'À meia-noite, contagem regressiva e um grande show.'],
    ends: 'A festa acaba em', starts: 'A festa começa em', play: 'Ir para a festa',
  },
  pipas: {
    name: 'Festival de Pipas', from: [1, 16], until: [1, 24], color: '--sky',
    about: 'De 16 a 24 de janeiro é férias, tem vento e o céu dos dois mundos fica cheio de pipas coloridas.',
    points: ['Pipas de todas as cores sobre as ruas, os telhados e o parque.', 'Pipas ao Vento, uma missão só do festival: algumas se soltaram! Alcance cada uma no ar antes que o vento leve.', 'As pipas que você pega voam atrás de você, em fila.'],
    ends: 'O festival acaba em', starts: 'O festival começa em', play: 'Ir para o festival',
  },
} satisfies Record<string, GameEvent>;
export type EventId = keyof typeof EVENTS;
export const EVENT_IDS = Object.keys(EVENTS) as EventId[];

/** The event going on, or the next one: its first moment, the moment after its last, and whether it is now. */
export function turnOf(id: EventId, now = new Date()) {
  const { from, until }: GameEvent = EVENTS[id], over = until[0] < from[0] ? 1 : 0;
  for (let year = now.getFullYear() - over; ; year++) {
    const start = new Date(year, from[0] - 1, from[1]), end = new Date(year + over, until[0] - 1, until[1] + 1);
    if (now < end) return { start, end, on: now >= start };
  }
}
/** All of them, the one going on or the nearest one first. */
export const inOrder = (now = new Date()) => [...EVENT_IDS].sort((a, b) => turnOf(a, now).start.getTime() - turnOf(b, now).start.getTime());
