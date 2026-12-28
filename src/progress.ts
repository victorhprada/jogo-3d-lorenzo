const KEY = 'carcara-progresso';
export interface Progress { missions: number; drones: number; /** Names of the villains beaten. */ villains: string[]; /** Steps won in the campaign of Porto Áureo and in that of Asgard: see missions/campaign.ts. */ campaign: number; saga: number }

const count = (n: unknown) => (Number.isSafeInteger(n) && (n as number) >= 0 ? (n as number) : 0);

/** What this browser remembers; zeros when there is nothing, it is damaged or storage is blocked. */
export function loadProgress(): Progress {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return { missions: count(saved?.missions), drones: count(saved?.drones), villains: Array.isArray(saved?.villains) ? saved.villains.filter((v: unknown) => typeof v === 'string') : [], campaign: count(saved?.campaign), saga: count(saved?.saga) };
  } catch { return { missions: 0, drones: 0, villains: [], campaign: 0, saga: 0 }; }
}

export function saveProgress(progress: Progress) {
  try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch { /* storage blocked or full: the game goes on without saving */ }
}
