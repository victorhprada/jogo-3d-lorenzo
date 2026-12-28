// Test page of the pictures of the books: gravura.html?nome=fenrir-filhote. capas/gravuras.mjs records them from here.
import { engrave } from './engraving.ts';
import { SCENES } from './scenes.ts';

let seed = 7; // the same picture on every visit: the poses of the game start at a random moment
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const name = new URLSearchParams(location.search).get('nome') ?? Object.keys(SCENES)[0];
Object.assign(window, { pictures: Object.keys(SCENES) });
document.body.append(engrave(await SCENES[name]()));
document.title = 'pronto';
