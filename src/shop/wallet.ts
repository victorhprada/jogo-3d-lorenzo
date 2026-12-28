// The player's coins, what they bought and what they are wearing. It lives in this browser, like the rest of the progress.
import type { LevelName } from '../difficulty.ts';
import { isVillain, type Kind } from '../missions/missions.ts';
import { isItem, itemOf, SHELVES, type Badge, type ItemId, type Shelf } from './catalog.ts';

const KEY = 'carcara-carteira';

/** Coins for each thing done. A mission is worth more on a harder level; what is found or shot down on the way is not. */
export const PAY = {
  coin: 1, drone: 3, foe: 2, villain: 150,
  /** Extra for beating a villain for the first time. */
  firstTime: 150,
  /** For finishing a chapter of the campaign. */
  chapter: 300,
  missions: { tour: 50, race: 50, delivery: 60, fireworks: 80, chase: 60, swarm: 60, heavy: 70, guard: 80 } as Partial<Record<Kind, number>>,
  level: { facil: 1, medio: 1.2, dificil: 1.5 } satisfies Record<LevelName, number>,
};
export const missionPay = (kind: Kind, first: boolean, level: LevelName) =>
  Math.round((isVillain(kind) ? PAY.villain : PAY.missions[kind] ?? 50) * PAY.level[level]) + (isVillain(kind) && first ? PAY.firstTime : 0);

export type Look = Partial<Record<Shelf, ItemId>>;

/** How an insignia was won. code: made up in this browser, to tell one player's from another's. */
export interface Prize { day: string; code: string }
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const isPrize = (p: unknown): p is Prize => /^\d{4}-\d\d-\d\d$/.test((p as Prize)?.day) && /^[A-Z0-9-]{4,24}$/.test((p as Prize)?.code);

/** Empty when there is nothing saved, it is damaged or storage is blocked. */
function load() {
  let saved: { coins?: unknown; owned?: unknown; look?: Record<string, unknown>; prizes?: Record<string, unknown> } | null = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) ?? '{}'); } catch { /* damaged or blocked */ }
  const coins = Number.isSafeInteger(saved?.coins) && (saved!.coins as number) >= 0 ? (saved!.coins as number) : 0;
  const prizes = new Map<ItemId, Prize>();
  for (const [id, prize] of Object.entries(saved?.prizes ?? {})) if (isItem(id) && isPrize(prize)) prizes.set(id, prize);
  const owned = new Set<ItemId>(Array.isArray(saved?.owned) ? saved.owned.filter(isItem).filter((id) => itemOf(id).shelf !== 'badge' || prizes.has(id)) : []), look: Look = {};
  for (const shelf of Object.keys(SHELVES) as Shelf[]) {
    const id = saved?.look?.[shelf];
    if (isItem(id) && owned.has(id) && itemOf(id).shelf === shelf) look[shelf] = id;
  }
  return { coins, owned, look, prizes };
}

export function createWallet() {
  const { owned, prizes, ...saved } = load();
  let { coins, look } = saved;
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify({ coins, owned: [...owned], look, prizes: Object.fromEntries(prizes) })); } catch { /* storage blocked or full: it lasts until the page closes */ }
  };
  return {
    get coins() { return coins; },
    get look(): Readonly<Look> { return look; },
    owns: (id: ItemId) => owned.has(id),
    earn(amount: number) {
      if (amount <= 0) return;
      coins += amount;
      save();
    },
    /** An insignia earned, picked up or not. */
    prize: (id: ItemId) => prizes.get(id),
    /** Keeps an insignia for the player to pick up; false when they already had it. */
    award(id: ItemId, day: string) {
      if (prizes.has(id)) return false;
      const { world, season, party } = itemOf(id) as Badge, code = Array.from({ length: 6 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
      prizes.set(id, { day, code: `${party?.code ?? `${world!.toUpperCase()}-${season}`}-${code}` });
      save();
      return true;
    },
    /** Pays for an item and puts it on; false when it is already owned or the coins are not enough. */
    buy(id: ItemId) {
      const { price, shelf } = itemOf(id);
      if (owned.has(id) || coins < price || (shelf === 'badge' && !prizes.has(id))) return false;
      coins -= price;
      owned.add(id);
      look = { ...look, [shelf]: id };
      save();
      return true;
    },
    /** Puts an owned item on, or takes it off if it already was. */
    toggle(id: ItemId) {
      if (!owned.has(id)) return;
      const { shelf } = itemOf(id);
      look = { ...look, [shelf]: look[shelf] === id ? undefined : id };
      save();
    },
  };
}
export type Wallet = ReturnType<typeof createWallet>;
