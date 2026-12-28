// The page of the characters: every story, with a 3D stage that follows the one being read.
import { CAST, chaptersOf } from './cast.ts';
import { BOOKS } from './books/books.ts';
import { startBooks } from './books/reader.ts';
import { createCastStage } from './cast-stage.ts';
import { watchVersion } from './offline/offline.ts';
import { calm, choices, startThemes } from './release-base.ts';
import { css, mirage } from './release-cards.ts';

const $ = (id: string) => document.getElementById(id)!;
startThemes();
watchVersion();
mirage();

$('stories').innerHTML = [...new Set(CAST.map(({ group }) => group))].map((group) => `<div class="group"><h2>${group}</h2>${CAST.filter((who) => who.group === group).map(({ id, name, color, story, text }) => {
  const chapters = chaptersOf(id);
  return `<article id="${id}" style="--cor: ${css(color)}"><h3>${name}</h3><p>${story}</p><p class="soft">${text}</p>${chapters.map((chapter) => `<p class="role soft">${chapter}</p>`).join('')}${id in BOOKS ? `<div class="actions"><a class="button dark" href="#livro-${id}">Abrir o livro</a></div>` : ''}</article>`;
}).join('')}</div>`).join('');

const stage = $('stage'), stand = createCastStage(stage), tales = [...document.querySelectorAll<HTMLElement>('#stories article')];
const press = choices($('cast'), CAST.map(({ id, name }) => [id, name.split(',')[0]]), (id) => {
  history.replaceState(null, '', `#${id}`);
  $(id).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
});
let reading = '', wait = 0;
/** The story at the line of reading: below the stage on a phone, beside it on a wide screen. */
function follow() {
  const box = stage.getBoundingClientRect(), beside = box.right <= tales[0].getBoundingClientRect().left;
  const line = beside ? innerHeight * 0.4 : Math.max(box.bottom, innerHeight * 0.4) + 120;
  const { id } = tales.filter((tale) => tale.getBoundingClientRect().top < line).at(-1) ?? tales[0];
  if (id === reading) return;
  const first = !reading;
  reading = id;
  press(id);
  stage.setAttribute('aria-label', `Modelo 3D: ${CAST.find((who) => who.id === id)!.name}`);
  clearTimeout(wait);
  wait = window.setTimeout(() => stand(id), first ? 0 : 200); // those only passed by do not load
}
addEventListener('scroll', follow, { passive: true });
addEventListener('resize', follow);
// The stories were not there when the browser looked for the address.
document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
follow();
startBooks();
addEventListener('hashchange', () => document.getElementById(location.hash.slice(1))?.scrollIntoView());
