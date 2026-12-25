// Everything the shop sells. Pure data: no three.js or DOM, so prices and drawings are easy to change here.
import type { ShipName } from '../combat/ships.ts';

export const SHELVES = { skin: 'Skins', emblem: 'Emblemas', trail: 'Rastros', object: 'Objetos' } as const;
export type Shelf = keyof typeof SHELVES;

interface Goods { name: string; price: number; about: string }
/** main: the painted plates (red on Carcará, blue on Estrondo). trim: the second metal (grey on Carcará, copper on Estrondo). */
export interface Skin extends Goods { shelf: 'skin'; main: number; trim: number }
/** path: SVG outline in a box of 100. */
export interface Emblem extends Goods { shelf: 'emblem'; path: string; color: number }
export interface Trail extends Goods { shelf: 'trail'; color: number | 'rainbow' }
/** A small copy of an enemy ship that flies beside the hero. size: metres from side to side. */
export interface Companion extends Goods { shelf: 'object'; ship: ShipName; size: number }
export type Item = Skin | Emblem | Trail | Companion;

/** The keys are saved in the browser: renaming one takes it away from whoever bought it. */
export const CATALOG = {
  'skin-oceano': { shelf: 'skin', name: 'Oceano', price: 200, about: 'Azul profundo com placas de aço claro.', main: 0x1450b4, trim: 0x8093a8 },
  'skin-selva': { shelf: 'skin', name: 'Selva', price: 200, about: 'Verde de mata fechada com detalhes escuros.', main: 0x2c7a30, trim: 0x3b4230 },
  'skin-gelo': { shelf: 'skin', name: 'Gelo', price: 350, about: 'Branco como a neve com detalhes azuis.', main: 0xdfeaf2, trim: 0x3f7fae },
  'skin-neon': { shelf: 'skin', name: 'Neon', price: 500, about: 'Rosa forte com roxo escuro.', main: 0xf0228c, trim: 0x3a1c66 },
  'skin-sombra': { shelf: 'skin', name: 'Sombra', price: 700, about: 'Preto quase total, com um toque de vinho.', main: 0x17171d, trim: 0x4a1020 },
  'skin-ouro': { shelf: 'skin', name: 'Lenda Dourada', price: 1500, about: 'Ouro dos pés à cabeça, para quem venceu tudo.', main: 0xf2a81d, trim: 0x5a4420 },

  'emblema-estrela': { shelf: 'emblem', name: 'Estrela', price: 80, about: 'Brilha nos ombros e nas costas.', color: 0xffd24a, path: 'M50 4 63 37 98 39 71 61 80 95 50 76 20 95 29 61 2 39 37 37Z' },
  'emblema-raio': { shelf: 'emblem', name: 'Raio', price: 80, about: 'Para quem chega antes do trovão.', color: 0x6fdcff, path: 'M62 2 18 56H44L34 98 82 40H54Z' },
  'emblema-coracao': { shelf: 'emblem', name: 'Coração', price: 120, about: 'Um herói também tem sentimentos.', color: 0xff4d6d, path: 'M50 94C20 70 4 52 4 32 4 16 16 6 29 6 38 6 46 11 50 20 54 11 62 6 71 6 84 6 96 16 96 32 96 52 80 70 50 94Z' },
  'emblema-chama': { shelf: 'emblem', name: 'Chama', price: 160, about: 'Fogo que não apaga nem na água.', color: 0xff7a22, path: 'M52 2C58 22 84 36 84 64 84 84 69 97 50 97 31 97 16 84 16 64 16 50 24 41 31 31 33 41 37 46 43 47 38 30 42 13 52 2ZM51 56C46 66 38 70 38 79 38 86 43 91 50 91 57 91 62 86 62 79 62 70 55 66 51 56Z' },
  'emblema-coroa': { shelf: 'emblem', name: 'Coroa', price: 300, about: 'Só um manda no céu desta cidade.', color: 0xffc23a, path: 'M4 24 28 48 50 12 72 48 96 24 87 74H13ZM13 80H87V92H13Z' },
  'emblema-carcara': { shelf: 'emblem', name: 'Asas do Carcará', price: 400, about: 'A ave que deu nome ao herói.', color: 0xf6ead4, path: 'M50 18 58 30 56 40C70 34 84 24 98 10 98 34 90 52 74 62L80 64C72 72 64 74 58 73L64 92 50 82 36 92 42 73C36 74 28 72 20 64L26 62C10 52 2 34 2 10 16 24 30 34 44 40L42 30Z' },

  'rastro-azul': { shelf: 'trail', name: 'Cometa', price: 100, about: 'Risco azul no voo rápido.', color: 0x2f9dff },
  'rastro-verde': { shelf: 'trail', name: 'Aurora', price: 100, about: 'Risco verde no voo rápido.', color: 0x35ff7a },
  'rastro-rosa': { shelf: 'trail', name: 'Pôr do Sol', price: 150, about: 'Risco rosa no voo rápido.', color: 0xff3f9e },
  'rastro-ouro': { shelf: 'trail', name: 'Ouro em Pó', price: 300, about: 'Risco dourado no voo rápido.', color: 0xffb21a },
  'rastro-arco-iris': { shelf: 'trail', name: 'Arco-Íris', price: 600, about: 'Todas as cores de uma vez no voo rápido.', color: 'rainbow' },

  'objeto-drone': { shelf: 'object', name: 'Drone Amigo', price: 250, about: 'Voa ao seu lado aonde você for. Este não ataca!', ship: 'drone', size: 0.85 },
  'objeto-ferrao': { shelf: 'object', name: 'Ferrãozinho', price: 600, about: 'Um Ferrão que mudou de lado e agora segue você.', ship: 'ferrao', size: 0.75 },
  'objeto-couracado': { shelf: 'object', name: 'Mini Couraçado', price: 1000, about: 'Toda a blindagem, em tamanho de bolso.', ship: 'couracado', size: 0.7 },
} satisfies Record<string, Item>;
export type ItemId = keyof typeof CATALOG;
export const isItem = (id: unknown): id is ItemId => typeof id === 'string' && Object.hasOwn(CATALOG, id);
export const itemOf = (id: ItemId): Item => CATALOG[id];
export const itemsOn = (shelf: Shelf) => (Object.keys(CATALOG) as ItemId[]).filter((id) => CATALOG[id].shelf === shelf);
