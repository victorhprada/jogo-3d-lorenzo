// The pictures of the books, as 3D scenes made with the models of the game. See one in gravura.html?nome=<name>; record them with capas/gravuras.mjs.
import { CARCARA } from './carcara.ts';
import type { Picture } from './engraving.ts';
import { FENRIR } from './fenrir.ts';

export const SCENES: Record<string, () => Promise<Picture>> = { ...FENRIR, ...CARCARA };
