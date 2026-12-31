// What an account keeps: the same things this browser remembers, joined with what was played on other devices.
import type { Look, Prize } from '../shop/wallet.ts';
import type { Progress } from '../progress.ts';

const PROGRESS = 'carcara-progresso', WALLET = 'carcara-carteira', NAME = 'carcara-nome';

export interface Save { name: string; progress: Progress; coins: number; owned: string[]; look: Look; prizes: Record<string, Prize> }

const count = (n: unknown) => (Number.isSafeInteger(n) && (n as number) >= 0 ? (n as number) : 0);
const texts = (list: unknown) => (Array.isArray(list) ? list.filter((v): v is string => typeof v === 'string') : []);
const record = (o: unknown): Record<string, any> => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});

/** Anything damaged becomes empty. Items this version does not know stay: another device may have a newer game. */
export function tidy(raw: unknown): Save {
  const { name, progress, coins, owned, look, prizes } = record(raw), p = record(progress);
  return {
    name: typeof name === 'string' ? name.slice(0, 18) : '',
    progress: { missions: count(p.missions), drones: count(p.drones), villains: texts(p.villains), campaign: count(p.campaign), saga: count(p.saga) },
    coins: count(coins), owned: texts(owned), look: record(look), prizes: record(prizes),
  };
}

export function readLocal(): Save {
  const read = (key: string) => { try { return localStorage.getItem(key) ?? ''; } catch { return ''; } };
  const parse = (key: string) => { try { return record(JSON.parse(read(key))); } catch { return {}; } };
  return tidy({ ...parse(WALLET), progress: parse(PROGRESS), name: read(NAME) });
}
export function writeLocal({ name, progress, coins, owned, look, prizes }: Save) {
  localStorage.setItem(PROGRESS, JSON.stringify(progress));
  localStorage.setItem(WALLET, JSON.stringify({ coins, owned, look, prizes }));
  localStorage.setItem(NAME, name);
}
export const clearLocal = () => { for (const key of [PROGRESS, WALLET, NAME]) localStorage.removeItem(key); };

/** The same text for the same content, whatever the order of the keys: the database changes it. */
const text = (value: unknown) => JSON.stringify(value, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
export const same = (a: unknown, b: unknown) => text(a) === text(b);

/** Adds to the account what this device did since `base`, the last time the two met. */
export function merge(cloud: Save, local: Save, base: Save): Save {
  // Coins may have been spent here, so the difference can be negative.
  const add = (c: number, l: number, b: number) => Math.max(0, c + l - b);
  const union = (a: string[], b: string[]) => [...new Set([...a, ...b])];
  const newer = <T>(c: T, l: T, b: T) => (same(l, b) ? c : l);
  const c = cloud.progress, l = local.progress, b = base.progress;
  return {
    name: newer(cloud.name, local.name, base.name),
    progress: {
      missions: add(c.missions, l.missions, b.missions), drones: add(c.drones, l.drones, b.drones), villains: union(c.villains, l.villains),
      campaign: Math.max(c.campaign, l.campaign), saga: Math.max(c.saga, l.saga),
    },
    coins: add(cloud.coins, local.coins, base.coins), owned: union(cloud.owned, local.owned),
    look: newer(cloud.look, local.look, base.look), prizes: { ...local.prizes, ...cloud.prizes },
  };
}
