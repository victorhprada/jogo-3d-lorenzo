// The graphics levels, and the watch that steps down to a lighter one when the machine cannot keep up.
const KEY = 'carcara-graficos', FOUND = 'carcara-graficos-achado';

export interface Quality {
  /** 'full': everything. 'light': no smoothing of edges, contact shadows, motion blur or sun shafts. 'none': straight to the screen. */
  post: 'full' | 'light' | 'none';
  /** Side of the sun's shadow map in pixels; 0 leaves only the shadows painted on the city. */
  shadows: number;
  /** Factor on how far away trees, street objects, people and cars are drawn. */
  reach: number;
  /** Pixels drawn per CSS pixel: where the level starts and how far the watch may lower it. */
  most: number; least: number;
}
export const QUALITIES = {
  alto: { post: 'full', shadows: 2048, reach: 1, most: 1.25, least: 0.75 },
  medio: { post: 'light', shadows: 1024, reach: 0.7, most: 1, least: 0.75 },
  baixo: { post: 'none', shadows: 0, reach: 0.45, most: 0.85, least: 0.5 },
} satisfies Record<string, Quality>;
export type QualityName = keyof typeof QUALITIES;
export type Choice = QualityName | 'auto';
export const QUALITY_NAMES = { alto: 'Alto', medio: 'Médio', baixo: 'Baixo' } satisfies Record<QualityName, string>;
const ORDER: QualityName[] = ['alto', 'medio', 'baixo'];
const isQuality = (name: unknown): name is QualityName => typeof name === 'string' && Object.hasOwn(QUALITIES, name);
const isChoice = (name: unknown): name is Choice => name === 'auto' || isQuality(name);
const read = (storage: () => Storage, key: string) => { try { return storage().getItem(key); } catch { return null; /* storage blocked */ } };
const write = (storage: () => Storage, key: string, value: string) => { try { storage().setItem(key, value); } catch { /* storage blocked: it lasts until the page closes */ } };

/** What this browser remembers, or what the address asks for when it remembers nothing. */
export function loadChoice(address: string | null): Choice {
  const saved = read(() => localStorage, KEY);
  return isChoice(saved) ? saved : isChoice(address) ? address : 'auto';
}
/** Remembers the choice; an unknown name changes nothing. */
export function saveChoice(name: unknown): Choice | null {
  if (!isChoice(name)) return null;
  write(() => localStorage, KEY, name);
  return name;
}

const SLOW = 50, CRAWL = 30, PATIENCE = 3, SETTLE = 2, STEP = 0.25, GAIN = 1.08;
/**
 * Watches the frame rate, one reading a second. After three slow seconds in a row it draws fewer pixels, and when that is
 * not enough, or the game is crawling, it goes down a level. Fewer pixels that brought no speed are given back: on a
 * machine held up by something else they would only blur the picture. It never goes up a level, so the picture does
 * not keep changing. A level chosen by hand only loses pixels. `handheld`: phones and tablets start at the middle level.
 */
export function createWatch(choice: Choice, handheld: boolean, density: number) {
  // Changing hero or world reloads the page: the level found before is kept until the tab closes.
  const found = read(() => sessionStorage, FOUND);
  let name: QualityName = choice !== 'auto' ? choice : isQuality(found) ? found : handheld ? 'medio' : 'alto';
  let ratio = Math.min(density, QUALITIES[name].most), slow = 0, sum = 0, rest = 0;
  /** The last cut in pixels, until it is known whether it helped: what there was before, and how fast the game ran. */
  let cut: { ratio: number; fps: number } | null = null;
  /** At this level, pixels are not what holds the game up. */
  let idle = false;
  const lower = () => {
    name = ORDER[ORDER.indexOf(name) + 1];
    ratio = Math.min(density, QUALITIES[name].most);
    rest = SETTLE;
    cut = null;
    idle = false;
    write(() => sessionStorage, FOUND, name);
  };
  return {
    get name() { return name; },
    get quality(): Quality { return QUALITIES[name]; },
    get ratio() { return ratio; },
    /** True when the level or the pixels changed. */
    sample(fps: number) {
      // Compiling the materials of a new level takes a moment that says nothing about it.
      if (rest > 0) { rest--; return false; }
      if (fps >= SLOW) { slow = sum = 0; cut = null; return false; }
      sum += fps;
      if (++slow < PATIENCE) return false;
      const speed = sum / slow, { least } = QUALITIES[name], next = choice === 'auto' && ORDER.indexOf(name) + 1 < ORDER.length;
      // A cut is judged by the seconds right after it: later the scene is another.
      const tried = cut;
      slow = sum = 0;
      cut = null;
      if (next && speed < CRAWL) { lower(); return true; }
      if (tried && speed < tried.fps * GAIN) {
        // The pixels taken away did not help: they come back, and the level pays instead.
        ratio = tried.ratio;
        idle = true;
        if (next) lower();
        return true;
      }
      if (idle) return false;
      if (ratio <= least) { if (next) lower(); return next; }
      cut = { ratio, fps: speed };
      ratio = Math.max(least, ratio - STEP);
      return true;
    },
  };
}
