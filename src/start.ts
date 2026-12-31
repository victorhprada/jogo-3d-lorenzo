import './cover/tutorial.ts';
import './cover/cover.ts';
import { openAccount } from './account/account.ts';
import { keepOffline, offerInstall, takeUpdate } from './offline/offline.ts';

const $ = (id: string) => document.getElementById(id)!;
offerInstall($('install'));

// A new version comes in by itself while nobody has played yet, or when the game was left aside for a while.
// After a match it waits for a touch on the button: loading again would throw away the mission in course.
const AWAY = 10 * 60e3, menu = $('menu'), button = $('update');
let played = false, left = 0;
new MutationObserver(() => { if (menu.hidden) played = true; }).observe(menu, { attributeFilter: ['hidden'] });
const idle = () => !menu.hidden && !document.querySelector('dialog[open]');
function renew() {
  button.hidden = false;
  if (!played && idle()) takeUpdate();
}
button.addEventListener('click', () => { button.textContent = 'Atualizando…'; takeUpdate(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) left = Date.now();
  else if (!button.hidden && idle() && Date.now() - left > AWAY) takeUpdate();
});

// The cover comes first, by itself: the game is a much bigger download. The offline copy waits for the game.
takeUpdate().then(openAccount).then(() => import('./main.ts')).then(() => keepOffline(() => { $('offline').hidden = false; }, renew)).catch((error) => {
  console.error(error);
  $('play').textContent = 'O jogo não carregou. Recarregue a página';
});
