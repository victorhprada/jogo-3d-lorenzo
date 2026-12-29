// The pictures of the books, as 3D scenes made with the models of the game. See one in gravura.html?nome=<name>; record them with capas/gravuras.mjs.
import { CARCARA } from './carcara.ts';
import { ECLIPSE } from './eclipse.ts';
import { ESTRONDO } from './estrondo.ts';
import type { Picture } from './engraving.ts';
import { FENRIR } from './fenrir.ts';
import { FERRUGEM } from './ferrugem.ts';
import { LOKI } from './loki.ts';
import { MIRAGEM } from './miragem.ts';
import { NOEL } from './noel.ts';
import { THJAZI } from './thjazi.ts';
import { THRYM } from './thrym.ts';
import { VESPEIRA } from './vespeira.ts';

export const SCENES: Record<string, () => Promise<Picture>> = { ...CARCARA, ...ESTRONDO, ...FERRUGEM, ...VESPEIRA, ...MIRAGEM, ...ECLIPSE, ...THRYM, ...THJAZI, ...LOKI, ...FENRIR, ...NOEL };
