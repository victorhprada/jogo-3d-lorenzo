// Keeps this browser and the account in step. The game goes on using the browser: without internet nothing changes.
import { merge, readLocal, same, tidy, writeLocal, type Save } from './save.ts';

/** The row of the player in the database. put: false when another device wrote first. */
export interface Row { data: unknown; revision: number }
export interface Store { get(): Promise<Row | null>; put(data: object, was: number | null): Promise<boolean> }

const KEY = 'carcara-nuvem';
/** The account remembers its last writes, so that a device finds its own even after others wrote. */
const MARKS = 12;
/** user: whose progress is in this browser. base: what of it the account already has. sent: a write whose answer may never have come. */
interface Link { user: string; base: Save; sent?: { mark: string; base: Save } }
function readLink(): Link | null {
  try {
    const link = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return typeof link?.user === 'string' ? { user: link.user, base: tidy(link.base), sent: typeof link.sent?.mark === 'string' ? { mark: link.sent.mark, base: tidy(link.sent.base) } : undefined } : null;
  } catch { return null; }
}
const writeLink = (link: Link) => localStorage.setItem(KEY, JSON.stringify(link));
export const unlink = () => localStorage.removeItem(KEY);
/** Something was done here that the account does not have yet. */
export const isBehind = () => { const link = readLink(); return !link || !same(link.base, readLocal()); };

/**
 * apply: whether what came from other devices may be put in this browser now. Not in the middle of a game, which has its
 * own copy in memory: then it only goes up, and comes down the next time the game opens.
 * Returns true when this browser changed.
 */
export async function sync(user: string, store: Store, apply: () => boolean): Promise<boolean> {
  for (let tries = 0; tries < 5; tries++) {
    const row = await store.get(), cloud = tidy(row?.data);
    const link = readLink(), nobody = tidy(null);
    // The progress here belongs to another account: it must not be mixed with this one.
    const stranger = !!link && link.user !== user;
    if (stranger && !apply()) return false;
    const local = stranger ? nobody : readLocal();
    const old = (row?.data as { marks?: unknown } | undefined)?.marks, marks = Array.isArray(old) ? old : [];
    // The last write arrived even though its answer did not: without this, its coins would be added twice.
    const base = stranger || !link ? nobody : link.sent && marks.includes(link.sent.mark) ? link.sent.base : link.base;
    const merged = merge(cloud, local, base);
    if (!row || !same(merged, cloud)) {
      const sent = { mark: crypto.randomUUID(), base: local };
      if (!stranger) writeLink({ user, base, sent });
      if (!(await store.put({ ...merged, marks: [sent.mark, ...marks].slice(0, MARKS) }, row?.revision ?? null))) continue;
    }
    const changed = stranger || !same(merged, local);
    if (changed && apply()) {
      writeLocal(merged);
      writeLink({ user, base: merged });
      return true;
    }
    if (!stranger) writeLink({ user, base: local });
    return false;
  }
  throw new Error('The account is being changed by too many devices');
}
