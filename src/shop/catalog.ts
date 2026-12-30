// Everything the shop sells. Pure data: no three.js or DOM, so prices and drawings are easy to change here.
import type { ShipName } from '../combat/ships.ts';

export const SHELVES = { skin: 'Skins', emblem: 'Emblemas', trail: 'Rastros', object: 'Objetos', badge: 'Insígnias' } as const;
export type Shelf = keyof typeof SHELVES;

interface Goods { name: string; price: number; about: string }
/** How a paint takes the light. rough and metal: 0 to 1, for the painted plates and for the second metal. glow: how much the paint shines by itself. frost: an icy rim against the light. */
export interface Finish { rough: [main: number, trim: number]; metal: [main: number, trim: number]; glow?: [main: number, trim: number]; frost?: number }
/** main: the painted plates (red on Carcará, blue on Estrondo). trim: the second metal (grey on Carcará, copper on Estrondo). */
export interface Skin extends Goods { shelf: 'skin'; main: number; trim: number; finish: Finish }
/** path: SVG outline in a box of 100. */
export interface Emblem extends Goods { shelf: 'emblem'; path: string; color: number }
/** The shape of a trail: a comet with a hot core, a curtain that waves, a sky of two colours, glitter, or bands. */
export const TRAILS = ['comet', 'aurora', 'sunset', 'dust', 'rainbow'] as const;
/** color: the main one. second: the other one, where the shape has two. */
export interface Trail extends Goods { shelf: 'trail'; color: number; second?: number; style: typeof TRAILS[number] }
/** A small copy of an enemy ship that flies beside the hero. size: metres from side to side. */
/** paint: what the hull is repainted with, to tell it from the enemies. glow: its lamps and the ring it floats on. */
export interface Companion extends Goods { shelf: 'object'; ship: ShipName; size: number; paint: number; glow: number }
/** A party with a medal of its own, from one day to another. how: what the player does to earn it. */
export interface Party { name: string; from: string; until: string; how: string; code: string }
/** The medal of a season or of a party, never for sale: see badges.ts. art: solid outlines in a box of 100, from back to front, with their colours. enamel: the ground. */
export type Badge = Goods & { shelf: 'badge'; art: [path: string, color: number][]; enamel: number } & ({ world: 'porto' | 'asgard'; season: number; party?: undefined } | { party: Party; world?: undefined; season?: undefined })
export type Item = Skin | Emblem | Trail | Companion | Badge;

/** The keys are saved in the browser: renaming one takes it away from whoever bought it. */
export const CATALOG = {
  'skin-oceano': { shelf: 'skin', name: 'Oceano', price: 200, about: 'Azul profundo de metal escovado, com placas de aço claro.', main: 0x1450b4, trim: 0x8093a8, finish: { rough: [0.34, 0.3], metal: [0.75, 1] } },
  'skin-selva': { shelf: 'skin', name: 'Selva', price: 200, about: 'Verde de mata fechada, fosco, com detalhes escuros.', main: 0x2c7a30, trim: 0x3b4230, finish: { rough: [0.85, 0.7], metal: [0.05, 0.4] } },
  'skin-gelo': { shelf: 'skin', name: 'Gelo', price: 350, about: 'Branco como a neve, com geada nas bordas e detalhes azuis.', main: 0xdfeaf2, trim: 0x3f7fae, finish: { rough: [0.22, 0.3], metal: [0.2, 0.8], frost: 1 } },
  'skin-neon': { shelf: 'skin', name: 'Neon', price: 500, about: 'Rosa forte que brilha no escuro, com roxo escuro.', main: 0xf0228c, trim: 0x3a1c66, finish: { rough: [0.3, 0.45], metal: [0.3, 0.7], glow: [0.55, 0.25] } },
  'skin-sombra': { shelf: 'skin', name: 'Sombra', price: 700, about: 'Preto fosco quase total, com um toque de vinho que brilha.', main: 0x17171d, trim: 0x4a1020, finish: { rough: [0.92, 0.5], metal: [0, 0.6], glow: [0, 0.22] } },
  'skin-ouro': { shelf: 'skin', name: 'Lenda Dourada', price: 1500, about: 'Ouro polido dos pés à cabeça, para quem venceu tudo.', main: 0xf2a81d, trim: 0x5a4420, finish: { rough: [0.12, 0.25], metal: [1, 1] } },

  'emblema-estrela': { shelf: 'emblem', name: 'Estrela', price: 80, about: 'Brilha nos ombros e nas costas.', color: 0xffd24a, path: 'M50 4 63 37 98 39 71 61 80 95 50 76 20 95 29 61 2 39 37 37Z' },
  'emblema-raio': { shelf: 'emblem', name: 'Raio', price: 80, about: 'Para quem chega antes do trovão.', color: 0x6fdcff, path: 'M62 2 18 56H44L34 98 82 40H54Z' },
  'emblema-coracao': { shelf: 'emblem', name: 'Coração', price: 120, about: 'Um herói também tem sentimentos.', color: 0xff4d6d, path: 'M50 94C20 70 4 52 4 32 4 16 16 6 29 6 38 6 46 11 50 20 54 11 62 6 71 6 84 6 96 16 96 32 96 52 80 70 50 94Z' },
  'emblema-chama': { shelf: 'emblem', name: 'Chama', price: 160, about: 'Fogo que não apaga nem na água.', color: 0xff7a22, path: 'M52 2C58 22 84 36 84 64 84 84 69 97 50 97 31 97 16 84 16 64 16 50 24 41 31 31 33 41 37 46 43 47 38 30 42 13 52 2ZM51 56C46 66 38 70 38 79 38 86 43 91 50 91 57 91 62 86 62 79 62 70 55 66 51 56Z' },
  'emblema-coroa': { shelf: 'emblem', name: 'Coroa', price: 300, about: 'Só um manda no céu desta cidade.', color: 0xffc23a, path: 'M4 24 28 48 50 12 72 48 96 24 87 74H13ZM13 80H87V92H13Z' },
  'emblema-carcara': { shelf: 'emblem', name: 'Asas do Carcará', price: 400, about: 'A ave que deu nome ao herói.', color: 0xf6ead4, path: 'M50 18 58 30 56 40C70 34 84 24 98 10 98 34 90 52 74 62L80 64C72 72 64 74 58 73L64 92 50 82 36 92 42 73C36 74 28 72 20 64L26 62C10 52 2 34 2 10 16 24 30 34 44 40L42 30Z' },

  'rastro-azul': { shelf: 'trail', name: 'Cometa', price: 100, about: 'Um cometa azul com o miolo branco de tão quente.', color: 0x2f9dff, style: 'comet' },
  'rastro-verde': { shelf: 'trail', name: 'Aurora', price: 100, about: 'Uma cortina verde e violeta que ondula atrás de você.', color: 0x35ff7a, second: 0x9a5cff, style: 'aurora' },
  'rastro-rosa': { shelf: 'trail', name: 'Pôr do Sol', price: 150, about: 'O céu do fim da tarde: rosa de um lado, laranja do outro.', color: 0xff3f9e, second: 0xff9a2a, style: 'sunset' },
  'rastro-ouro': { shelf: 'trail', name: 'Ouro em Pó', price: 300, about: 'Poeira de ouro que fica piscando no ar.', color: 0xffb21a, style: 'dust' },
  'rastro-arco-iris': { shelf: 'trail', name: 'Arco-Íris', price: 600, about: 'Todas as cores de uma vez, em faixas.', color: 0xffffff, style: 'rainbow' },

  'objeto-drone': { shelf: 'object', name: 'Drone Amigo', price: 250, about: 'Voa ao seu lado aonde você for. Este não ataca!', ship: 'drone', size: 0.85, paint: 0xf4f1e8, glow: 0x3fe0c8 },
  'objeto-ferrao': { shelf: 'object', name: 'Ferrãozinho', price: 600, about: 'Um Ferrão que mudou de lado e agora segue você.', ship: 'ferrao', size: 0.75, paint: 0xffc23a, glow: 0xff8a2a },
  'objeto-couracado': { shelf: 'object', name: 'Mini Couraçado', price: 1000, about: 'Toda a blindagem, em tamanho de bolso.', ship: 'couracado', size: 0.7, paint: 0x4f8fe8, glow: 0x9fe8ff },

  'insignia-porto-1': { shelf: 'badge', name: 'A Voz no Rádio', price: 0, about: 'Para quem descobriu de quem era a voz e devolveu o sol a Porto Áureo.', world: 'porto', season: 1, enamel: 0x14387a, art: [
    ['M17 2C-1 18 -1 38 17 54L23 48C9 36 9 20 23 8ZM83 2C101 18 101 38 83 54L77 48C91 36 91 20 77 8ZM32 10C20 20 20 36 32 46L37 40C29 33 29 23 37 16ZM68 10C80 20 80 36 68 46L63 40C71 33 71 23 63 16Z', 0xffb547],
    ['M46 34H54L72 94H60L56 80H44L40 94H28ZM14 92H86V99H14Z', 0xf6ead4],
    ['M50 18C56 18 60 22 60 28 60 34 56 38 50 38 44 38 40 34 40 28 40 22 44 18 50 18Z', 0xff4a2f],
  ] },
  'insignia-asgard-7': { shelf: 'badge', name: 'A Estrela de Colheres', price: 0, about: 'Para quem descobriu que presente não é prêmio.', world: 'asgard', season: 7, enamel: 0x1d2f63, art: [
    ['M52.7 38.1 57.7 27.2 60.7 28.4 56.4 39.7Z M61.7 21.8 63.2 23.1 63.9 25.4 63.7 28.1 62.6 30.8 60.8 32.9 58.7 34.0 56.7 33.8 55.2 32.5 54.5 30.3 54.7 27.5 55.8 24.8 57.6 22.8 59.7 21.7Z M60.3 43.6 71.6 39.3 72.8 42.3 61.9 47.3Z M78.2 38.3 78.3 40.3 77.2 42.4 75.2 44.2 72.5 45.3 69.7 45.5 67.5 44.8 66.2 43.3 66.0 41.3 67.1 39.2 69.2 37.4 71.9 36.3 74.6 36.1 76.9 36.8Z M61.9 52.7 72.8 57.7 71.6 60.7 60.3 56.4Z M78.2 61.7 76.9 63.2 74.6 63.9 71.9 63.7 69.2 62.6 67.1 60.8 66.0 58.7 66.2 56.7 67.5 55.2 69.7 54.5 72.5 54.7 75.2 55.8 77.2 57.6 78.3 59.7Z M56.4 60.3 60.7 71.6 57.7 72.8 52.7 61.9Z M61.7 78.2 59.7 78.3 57.6 77.2 55.8 75.2 54.7 72.5 54.5 69.7 55.2 67.5 56.7 66.2 58.7 66.0 60.8 67.1 62.6 69.2 63.7 71.9 63.9 74.6 63.2 76.9Z M47.3 61.9 42.3 72.8 39.3 71.6 43.6 60.3Z M38.3 78.2 36.8 76.9 36.1 74.6 36.3 71.9 37.4 69.2 39.2 67.1 41.3 66.0 43.3 66.2 44.8 67.5 45.5 69.7 45.3 72.5 44.2 75.2 42.4 77.2 40.3 78.3Z M39.7 56.4 28.4 60.7 27.2 57.7 38.1 52.7Z M21.8 61.7 21.7 59.7 22.8 57.6 24.8 55.8 27.5 54.7 30.3 54.5 32.5 55.2 33.8 56.7 34.0 58.7 32.9 60.8 30.8 62.6 28.1 63.7 25.4 63.9 23.1 63.2Z M38.1 47.3 27.2 42.3 28.4 39.3 39.7 43.6Z M21.8 38.3 23.1 36.8 25.4 36.1 28.1 36.3 30.8 37.4 32.9 39.2 34.0 41.3 33.8 43.3 32.5 44.8 30.3 45.5 27.5 45.3 24.8 44.2 22.8 42.4 21.7 40.3Z M43.6 39.7 39.3 28.4 42.3 27.2 47.3 38.1Z M38.3 21.8 40.3 21.7 42.4 22.8 44.2 24.8 45.3 27.5 45.5 30.3 44.8 32.5 43.3 33.8 41.3 34.0 39.2 32.9 37.4 30.8 36.3 28.1 36.1 25.4 36.8 23.1Z', 0xffc93c],
    ['M47.4 38.0 47.9 16.0 52.1 16.0 52.6 38.0Z M50.0 5.0 53.1 6.1 55.6 9.1 57.0 13.6 57.0 18.4 55.6 22.9 53.1 25.9 50.0 27.0 46.9 25.9 44.4 22.9 43.0 18.4 43.0 13.6 44.4 9.1 46.9 6.1Z M56.6 39.7 72.6 24.5 75.5 27.4 60.3 43.4Z M81.8 18.2 83.3 21.2 82.9 25.1 80.7 29.2 77.3 32.7 73.2 34.8 69.2 35.2 66.3 33.7 64.8 30.8 65.2 26.8 67.3 22.7 70.8 19.3 74.9 17.1 78.8 16.7Z M62.0 47.4 84.0 47.9 84.0 52.1 62.0 52.6Z M95.0 50.0 93.9 53.1 90.9 55.6 86.4 57.0 81.6 57.0 77.1 55.6 74.1 53.1 73.0 50.0 74.1 46.9 77.1 44.4 81.6 43.0 86.4 43.0 90.9 44.4 93.9 46.9Z M60.3 56.6 75.5 72.6 72.6 75.5 56.6 60.3Z M81.8 81.8 78.8 83.3 74.9 82.9 70.8 80.7 67.3 77.3 65.2 73.2 64.8 69.2 66.3 66.3 69.2 64.8 73.2 65.2 77.3 67.3 80.7 70.8 82.9 74.9 83.3 78.8Z M52.6 62.0 52.1 84.0 47.9 84.0 47.4 62.0Z M50.0 95.0 46.9 93.9 44.4 90.9 43.0 86.4 43.0 81.6 44.4 77.1 46.9 74.1 50.0 73.0 53.1 74.1 55.6 77.1 57.0 81.6 57.0 86.4 55.6 90.9 53.1 93.9Z M43.4 60.3 27.4 75.5 24.5 72.6 39.7 56.6Z M18.2 81.8 16.7 78.8 17.1 74.9 19.3 70.8 22.7 67.3 26.8 65.2 30.8 64.8 33.7 66.3 35.2 69.2 34.8 73.2 32.7 77.3 29.2 80.7 25.1 82.9 21.2 83.3Z M38.0 52.6 16.0 52.1 16.0 47.9 38.0 47.4Z M5.0 50.0 6.1 46.9 9.1 44.4 13.6 43.0 18.4 43.0 22.9 44.4 25.9 46.9 27.0 50.0 25.9 53.1 22.9 55.6 18.4 57.0 13.6 57.0 9.1 55.6 6.1 53.1Z M39.7 43.4 24.5 27.4 27.4 24.5 43.4 39.7Z M18.2 18.2 21.2 16.7 25.1 17.1 29.2 19.3 32.7 22.7 34.8 26.8 35.2 30.8 33.7 33.7 30.8 35.2 26.8 34.8 22.7 32.7 19.3 29.2 17.1 25.1 16.7 21.2Z', 0xe9eff6],
    ['M50 36 C54 42 58 46 58 52 58 57 54 61 50 61 46 61 42 57 42 52 42 46 46 42 50 36Z', 0xff7a2f],
  ] },
  'insignia-porto-7': { shelf: 'badge', name: 'A Passagem', price: 0, about: 'Para quem subiu a bordo quando todo mundo só olhava.', world: 'porto', season: 7, enamel: 0x123a5a, art: [
    ['M8 28H92V42L87 45 85 50 87 55 92 58V72H8V58L13 55 15 50 13 45 8 42Z', 0xf2c25a],
    ['M20 54 24 49 31 47 37 50 40 55 47 57H76L83 52 81 61 75 66H42L34 64 30 58 26 57 21 59Z M46 47H70V54H46Z M50 39H64V45H50Z M66 34H72V45H66Z', 0x1d4a78],
    ['M25 51 28 50 29 53 26 54Z M49 49H52V52H49Z M55 49H58V52H55Z M61 49H64V52H61Z', 0xd8432f],
  ] },
  'insignia-porto-6': { shelf: 'badge', name: 'O Gorro Vermelho', price: 0, about: 'Para quem ajudou o Saci a descobrir que a graça não estava no gorro.', world: 'porto', season: 6, enamel: 0x2f6b46, art: [
    ['M87.1 24.6 90.3 30.0 92.7 35.8 94.3 41.9 95.0 48.2 94.8 54.5 93.7 60.7 91.8 66.7 89.1 72.4 85.5 77.6 81.4 82.3 76.5 86.3 71.2 89.7 70.5 88.4 75.1 84.4 79.1 79.9 82.4 75.2 85.1 70.1 87.3 64.9 88.9 59.5 89.9 54.0 90.4 48.4 90.4 42.7 89.6 36.9 88.2 31.1 85.9 25.4Z M53.2 94.9 46.9 94.9 40.7 94.0 34.6 92.3 28.9 89.7 23.5 86.4 18.7 82.3 14.5 77.6 11.0 72.4 8.2 66.8 6.3 60.8 5.2 54.6 5.0 48.3 6.5 48.3 7.6 54.3 9.5 60.0 11.9 65.3 14.9 70.2 18.3 74.6 22.2 78.7 26.4 82.4 31.0 85.7 36.0 88.5 41.3 90.8 47.1 92.5 53.1 93.4Z M9.6 30.1 12.8 24.7 16.7 19.7 21.3 15.4 26.4 11.7 32.0 8.8 37.9 6.7 44.1 5.4 50.3 5.0 56.6 5.5 62.8 6.8 68.7 9.1 74.2 12.1 73.4 13.3 67.7 11.2 61.8 10.0 56.0 9.4 50.3 9.5 44.7 10.2 39.2 11.5 33.9 13.2 28.8 15.5 23.8 18.4 19.1 21.9 14.8 26.0 11.0 30.8Z', 0xbfe3c8],
    ['M22 66 25 50 32 36 43 26 57 22 70 25 80 33 87 46 88 57 82 61 77 56 72 47 70 54 73 66Z', 0xd8262f],
    ['M18 65 32 62H64L78 65 81 72 78 80 64 83H32L18 80 15 72Z', 0xa3121f],
  ] },
  'insignia-asgard-6': { shelf: 'badge', name: 'A Faixa Vermelha', price: 0, about: 'Para quem ficou de vigia, para que alguém pudesse enfim dormir.', world: 'asgard', season: 6, enamel: 0x182a5c, art: [
    ['M7.0 86.0 7.8 77.6 10.3 69.5 14.2 62.1 19.6 55.6 26.1 50.2 33.5 46.3 41.6 43.8 50.0 43.0 58.4 43.8 66.5 46.3 73.9 50.2 80.4 55.6 85.8 62.1 89.7 69.5 92.2 77.6 93.0 86.0 84.0 86.0 83.3 79.4 81.4 73.0 78.3 67.1 74.0 62.0 68.9 57.7 63.0 54.6 56.6 52.7 50.0 52.0 43.4 52.7 37.0 54.6 31.1 57.7 26.0 62.0 21.7 67.1 18.6 73.0 16.7 79.4 16.0 86.0Z', 0xff3b30],
    ['M17.5 86.0 18.1 79.7 20.0 73.6 23.0 67.9 27.0 63.0 31.9 59.0 37.6 56.0 43.7 54.1 50.0 53.5 56.3 54.1 62.4 56.0 68.1 59.0 73.0 63.0 77.0 67.9 80.0 73.6 81.9 79.7 82.5 86.0 75.5 86.0 75.0 81.0 73.6 76.2 71.2 71.8 68.0 68.0 64.2 64.8 59.8 62.4 55.0 61.0 50.0 60.5 45.0 61.0 40.2 62.4 35.8 64.8 32.0 68.0 28.8 71.8 26.4 76.2 25.0 81.0 24.5 86.0Z M62.8 29.7 60.7 33.0 57.8 35.6 54.3 37.3 50.5 38.0 46.6 37.6 43.0 36.1 39.9 33.7 37.6 30.6 36.3 26.9 36.0 23.0 36.8 19.2 38.7 15.8 41.4 13.0 44.8 11.0 48.5 10.1 50.5 10.0 50.7 10.0 48.2 12.0 46.3 14.6 45.3 17.6 45.0 20.8 45.7 23.9 47.2 26.8 49.4 29.1 52.2 30.7 55.3 31.4 58.5 31.3 61.5 30.3 62.6 29.8Z', 0xffc93c],
    ['M26.0 86.0 26.5 81.3 27.8 76.8 30.0 72.7 33.0 69.0 36.7 66.0 40.8 63.8 45.3 62.5 50.0 62.0 54.7 62.5 59.2 63.8 63.3 66.0 67.0 69.0 70.0 72.7 72.2 76.8 73.5 81.3 74.0 86.0 68.0 86.0 67.7 82.5 66.6 79.1 65.0 76.0 62.7 73.3 60.0 71.0 56.9 69.4 53.5 68.3 50.0 68.0 46.5 68.3 43.1 69.4 40.0 71.0 37.3 73.3 35.0 76.0 33.4 79.1 32.3 82.5 32.0 86.0Z', 0x34b3d6],
  ] },
  'insignia-asgard-5': { shelf: 'badge', name: 'O Pote de Mel', price: 0, about: 'Para quem ouviu a história até o fim e trouxe uma que ninguém conhecia.', world: 'asgard', season: 5, enamel: 0x5a2f6e, art: [
    ['M93.0 50.0 92.1 58.9 89.3 67.5 84.8 75.3 78.8 82.0 71.5 87.2 63.3 90.9 54.5 92.8 45.5 92.8 36.7 90.9 28.5 87.2 21.2 82.0 15.2 75.3 10.7 67.5 7.9 58.9 7.0 50.0 7.9 41.1 10.7 32.5 15.2 24.7 21.2 18.0 28.5 12.8 36.7 9.1 45.5 7.2 54.5 7.2 63.3 9.1 71.5 12.8 78.8 18.0 84.8 24.7 89.3 32.5 92.1 41.1Z M98.0 63.1 96.6 67.2 93.1 69.8 88.8 69.8 85.3 67.2 84.0 63.1 85.3 59.0 88.8 56.5 93.1 56.5 96.6 59.0Z M82.4 84.7 81.1 88.8 77.6 91.3 73.3 91.3 69.8 88.8 68.4 84.7 69.8 80.6 73.3 78.0 77.6 78.0 81.1 80.6Z M57.2 93.0 55.8 97.1 52.3 99.7 48.0 99.7 44.5 97.1 43.2 93.0 44.5 88.9 48.0 86.3 52.3 86.3 55.8 88.9Z M31.9 84.9 30.5 89.0 27.0 91.5 22.7 91.5 19.2 89.0 17.9 84.9 19.2 80.8 22.7 78.2 27.0 78.2 30.5 80.8Z M16.2 63.5 14.8 67.6 11.3 70.1 7.0 70.1 3.5 67.6 2.2 63.5 3.5 59.3 7.0 56.8 11.3 56.8 14.8 59.3Z M16.0 36.9 14.7 41.0 11.2 43.5 6.9 43.5 3.4 41.0 2.0 36.9 3.4 32.8 6.9 30.2 11.2 30.2 14.7 32.8Z M31.6 15.3 30.2 19.4 26.7 22.0 22.4 22.0 18.9 19.4 17.6 15.3 18.9 11.2 22.4 8.7 26.7 8.7 30.2 11.2Z M56.8 7.0 55.5 11.1 52.0 13.7 47.7 13.7 44.2 11.1 42.8 7.0 44.2 2.9 47.7 0.3 52.0 0.3 55.5 2.9Z M82.1 15.1 80.8 19.2 77.3 21.8 73.0 21.8 69.5 19.2 68.1 15.1 69.5 11.0 73.0 8.5 77.3 8.5 80.8 11.0Z M97.8 36.5 96.5 40.7 93.0 43.2 88.7 43.2 85.2 40.7 83.8 36.5 85.2 32.4 88.7 29.9 93.0 29.9 96.5 32.4Z', 0xffb52e],
    ['M30 40H70L76 52 78 66 72 80 62 87H38L28 80 22 66 24 52ZM27 31H73V38H27Z', 0xf4e2bd],
    ['M32 24H68V30H32ZM45 44 64 40V66L62 72 57 75 52 73 51 68 54 64 59 63V50L50 52V71L48 77 43 80 38 78 37 73 40 69 45 68Z', 0xc97a12],
  ] },
  'insignia-porto-5': { shelf: 'badge', name: 'O Boi de Fitas', price: 0, about: 'Para quem foi até o fim da festa e descobriu que um final também se inventa.', world: 'porto', season: 5, enamel: 0xb5303c, art: [
    ['M14 50 22 50 26 98 18 90 10 98ZM30 58 39 58 42 100 35 93 28 100ZM61 58 70 58 72 100 65 93 58 100ZM78 50 86 50 90 98 82 90 74 98ZM22 56 30 56 34 94 26 88 19 94ZM70 56 78 56 81 94 74 88 66 94ZM30 30C18 30 8 22 6 6 16 14 24 18 36 20ZM70 30C82 30 92 22 94 6 84 14 76 18 64 20Z', 0xffc83c],
    ['M32 20C38 15 62 15 68 20L86 28 72 38C71 52 66 66 60 76 56 81 44 81 40 76 34 66 29 52 28 38L14 28Z', 0x15131c],
    ['M50 20 53.5 29 63 29.5 55.5 35.5 58 45 50 39.5 42 45 44.5 35.5 37 29.5 46.5 29ZM40 46H46V52H40ZM54 46H60V52H54ZM43 68H57V74H43Z', 0xffe9a8],
  ] },
  'insignia-asgard-4': { shelf: 'badge', name: 'A Luva do Gigante', price: 0, about: 'Para quem jogou os Jogos de Utgard até o fim e descobriu que dá para perder bem.', world: 'asgard', season: 4, enamel: 0x24406a, art: [
    ['M50 1 58 15 73 8 74 24 91 24 86 39 100 48 87 57 93 72 77 75 74 91 60 85 50 98 40 85 26 91 23 75 7 72 13 57 0 48 14 39 9 24 26 24 27 8 42 15Z', 0x8fc4ff],
    ['M36 74V46C36 28 42 18 52 18 62 18 68 28 68 42V74ZM34 60C24 58 18 50 20 44 22 38 29 39 32 45L36 52Z', 0xc8403a],
    ['M33 72H71V84H33ZM46 72V56C46 50 50 47 53 47 57 47 60 50 60 56V72ZM45 28H60V40H45Z', 0xffe2a8],
  ] },
  'insignia-porto-4': { shelf: 'badge', name: 'A Pegada Certa', price: 0, about: 'Para quem seguiu as pegadas até o fim, mesmo quando elas apontavam para o outro lado.', world: 'porto', season: 4, enamel: 0x1f5a34, art: [
    ['M50 1 61 14 77 9 80 25 96 30 89 45 99 58 85 67 86 84 69 84 59 98 50 88 41 98 31 84 14 84 15 67 1 58 11 45 4 30 20 25 23 9 39 14Z', 0x4fae5a],
    ['M50 88C38 88 34 78 36 68 38 58 33 52 32 43 31 31 39 26 50 26 61 26 69 31 68 43 67 52 62 58 64 68 66 78 62 88 50 88Z', 0xffd98a],
    ['M39.5 19.0 38.3 22.8 35.0 25.2 31.0 25.2 27.7 22.8 26.5 19.0 27.7 15.2 31.0 12.8 35.0 12.8 38.3 15.2ZM51.5 14.0 50.4 17.2 47.7 19.2 44.3 19.2 41.6 17.2 40.5 14.0 41.6 10.8 44.3 8.8 47.7 8.8 50.4 10.8ZM62.0 13.5 61.0 16.4 58.5 18.3 55.5 18.3 53.0 16.4 52.0 13.5 53.0 10.6 55.5 8.7 58.5 8.7 61.0 10.6ZM71.7 17.0 70.8 19.8 68.5 21.5 65.5 21.5 63.2 19.8 62.3 17.0 63.2 14.2 65.5 12.5 68.5 12.5 70.8 14.2ZM79.2 24.0 78.4 26.5 76.3 28.0 73.7 28.0 71.6 26.5 70.8 24.0 71.6 21.5 73.7 20.0 76.3 20.0 78.4 21.5Z', 0xffd98a],
  ] },
  'insignia-asgard-3': { shelf: 'badge', name: 'A Flor de Ferro', price: 0, about: 'Para quem seguiu um pedaço de sol até o lugar onde ele nunca tinha batido.', world: 'asgard', season: 3, enamel: 0x2c3a52, art: [
    ['M30 66H70L64 96H36ZM26 58H74V66H26ZM48 38H52V58H48ZM51 52 66 42 70 50 53 57ZM49 52 34 42 30 50 47 57Z', 0x8f98a8],
    ['M50 2 56 12 67 7 67 19 79 21 72 31 79 41 67 42 66 53 56 47 50 56 44 47 34 53 33 42 21 41 28 31 21 21 33 19 33 7 44 12Z', 0xffc23a],
    ['M50 21 57 24 60 31 57 38 50 41 43 38 40 31 43 24Z', 0xb0481f],
  ] },
  'insignia-asgard-2': { shelf: 'badge', name: 'A Cadeira da Hel', price: 0, about: 'Para quem desceu até o fim da raiz e aceitou o convite que ninguém mais leu.', world: 'asgard', season: 2, enamel: 0x1f3a4a, art: [
    ['M28 6 38 15 50 2 62 15 72 6V56H81V66H74V97H64V66H36V97H26V66H19V56H28Z', 0xbfe6ea],
    ['M35 23H65V53H35Z', 0x16242c],
    ['M50 25 54 34 63 36 56 42 58 51 50 46 42 51 44 42 37 36 46 34Z', 0xffc23a],
  ] },
  'insignia-asgard-1': { shelf: 'badge', name: 'O Lobo Acordou', price: 0, about: 'Para quem seguiu a corrente partida até o fim e fez um amigo de quatro patas.', world: 'asgard', season: 1, enamel: 0x4b2a78, art: [
    ['M50 28 63 24 82 2 88 34 97 58 80 68 71 84 58 97 42 97 29 84 20 68 3 58 12 34 18 2 37 24Z', 0x6f7686],
    ['M50 42 61 60 64 78 55 91 45 91 36 78 39 60ZM22 14 32 28 21 36ZM78 14 68 28 79 36Z', 0xe8ecef],
    ['M41 74H59L50 85ZM20 46 41 53 31 59ZM80 46 59 53 69 59Z', 0xffc23a],
  ] },
  'insignia-porto-2': { shelf: 'badge', name: 'Olho do Mar', price: 0, about: 'Para quem ouviu os causos da Dona Marola e não teve medo de olhar para baixo.', world: 'porto', season: 2, enamel: 0x0e4a5c, art: [
    ['M6 40C12 24 26 16 36 22 42 26 38 34 32 32 38 42 46 40 50 34 56 22 68 16 78 22 84 26 80 34 74 32 80 42 90 42 94 38V48H6Z', 0xbfe9f2],
    ['M14 70C32 50 68 50 86 70 68 90 32 90 14 70Z', 0xffc23a],
    ['M50 55C57 62 57 78 50 85 43 78 43 62 50 55Z', 0x10242c],
  ] },
  'insignia-porto-3': { shelf: 'badge', name: 'O Último Minuto', price: 0, about: 'Para quem acompanhou o dia mais comprido de Porto Áureo até o último minuto.', world: 'porto', season: 3, enamel: 0xb0481f, art: [
    ['M52.4 11.6 62.7 2.7 67.2 15.5ZM71.3 17.9 84.6 15.4 82.1 28.7ZM84.5 32.8 97.3 37.3 88.4 47.6ZM88.4 52.4 97.3 62.7 84.5 67.2ZM82.1 71.3 84.6 84.6 71.3 82.1ZM67.2 84.5 62.7 97.3 52.4 88.4ZM47.6 88.4 37.3 97.3 32.8 84.5ZM28.7 82.1 15.4 84.6 17.9 71.3ZM15.5 67.2 2.7 62.7 11.6 52.4ZM11.6 47.6 2.7 37.3 15.5 32.8ZM17.9 28.7 15.4 15.4 28.7 17.9ZM32.8 15.5 37.3 2.7 47.6 11.6Z', 0xffc23a],
    ['M50.0 13.0 57.2 13.7 64.2 15.8 70.6 19.2 76.2 23.8 80.8 29.4 84.2 35.8 86.3 42.8 87.0 50.0 86.3 57.2 84.2 64.2 80.8 70.6 76.2 76.2 70.6 80.8 64.2 84.2 57.2 86.3 50.0 87.0 42.8 86.3 35.8 84.2 29.4 80.8 23.8 76.2 19.2 70.6 15.8 64.2 13.7 57.2 13.0 50.0 13.7 42.8 15.8 35.8 19.2 29.4 23.8 23.8 29.4 19.2 35.8 15.8 42.8 13.7Z', 0xfff1d6],
    ['M47.6 23.1 47.5 17.1 52.5 17.1 52.4 23.1ZM62.4 26.0 65.3 20.8 67.6 22.1 64.5 27.2ZM72.8 35.5 77.9 32.4 79.2 34.7 74.0 37.6ZM76.9 47.6 82.9 47.5 82.9 52.5 76.9 52.4ZM74.0 62.4 79.2 65.3 77.9 67.6 72.8 64.5ZM64.5 72.8 67.6 77.9 65.3 79.2 62.4 74.0ZM52.4 76.9 52.5 82.9 47.5 82.9 47.6 76.9ZM37.6 74.0 34.7 79.2 32.4 77.9 35.5 72.8ZM27.2 64.5 22.1 67.6 20.8 65.3 26.0 62.4ZM23.1 52.4 17.1 52.5 17.1 47.5 23.1 47.6ZM26.0 37.6 20.8 34.7 22.1 32.4 27.2 35.5ZM35.5 27.2 32.4 22.1 34.7 20.8 37.6 26.0ZM52.1 45.7 54.2 64.2 51.9 66.9 49.1 64.8 47.0 46.3ZM53.5 52.6 26.9 46.9 23.6 44.4 27.7 43.4 54.3 49.1Z', 0x3a1c4a],
  ] },
  'insignia-virada-2027': { shelf: 'badge', name: 'Virada 2027', price: 0, about: 'Para quem acendeu o céu na noite em que 2027 chegou.', enamel: 0x1b1450,
    party: { name: 'Festa da Virada', from: '2026-12-31', until: '2027-01-01', how: 'Vença a missão Fogos da Virada em 31 de dezembro ou 1 de janeiro.', code: 'VIRADA-2027' }, art: [
      ['M48 2H52V20H48ZM48 38H52V54H48ZM24 26H42V30H24ZM58 26H76V30H58ZM31 8 44 21 41 24 28 11ZM69 8 72 11 59 24 56 21ZM28 45 41 32 44 35 31 48ZM59 32 72 45 69 48 56 35Z', 0xffc23a],
      ['M50 18 53 25 60 28 53 31 50 38 47 31 40 28 47 25ZM16 14 18 19 23 21 18 23 16 28 14 23 9 21 14 19ZM84 14 86 19 91 21 86 23 84 28 82 23 77 21 82 19Z', 0xff5d7a],
      ['M4 60H24V79H11V85H24V92H4V73H17V67H4ZM28 60H35V92H28ZM41 60H48V92H41ZM35 60H41V67H35ZM35 85H41V92H35ZM52 60H72V79H59V85H72V92H52V73H65V67H52ZM76 60H96V67L87 92H79L88 67H76Z', 0xf6ead4],
    ] },
  'insignia-pipas-2027': { shelf: 'badge', name: 'Pipas 2027', price: 0, about: 'Para quem não deixou o vento levar nenhuma pipa.', enamel: 0x0b6f9c,
    party: { name: 'Festival de Pipas', from: '2027-01-16', until: '2027-01-24', how: 'Vença a missão Pipas ao Vento de 16 a 24 de janeiro.', code: 'PIPAS-2027' }, art: [
      ['M34 66 41 63C46 72 40 78 33 81 26 84 25 88 31 93L26 98C15 90 18 81 28 76 35 73 38 71 34 66ZM36 76 47 74 44 84ZM22 84 14 77 12 88ZM4 22C12 14 18 28 27 18L29 22C19 33 13 19 6 27ZM70 78C78 70 84 84 94 74L96 78C86 90 79 75 72 83Z', 0xf6ead4],
      ['M62 2 84 38 36 66 30 24Z', 0xffc23a],
      ['M62 2 57 30 30 24ZM57 30 84 38 36 66Z', 0xff4d7a],
    ] },
} satisfies Record<string, Item>;
export type ItemId = keyof typeof CATALOG;
export const isItem = (id: unknown): id is ItemId => typeof id === 'string' && Object.hasOwn(CATALOG, id);
export const itemOf = (id: ItemId): Item => CATALOG[id];
export const itemsOn = (shelf: Shelf) => (Object.keys(CATALOG) as ItemId[]).filter((id) => CATALOG[id].shelf === shelf);
