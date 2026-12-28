import './cover/tutorial.ts';
import './cover/cover.ts';
import { keepOffline, offerInstall, takeUpdate } from './offline/offline.ts';

const $ = (id: string) => document.getElementById(id)!;
offerInstall($('install'));

// The cover comes first, by itself: the game is a much bigger download. The offline copy waits for the game.
takeUpdate().then(() => import('./main.ts')).then(() => keepOffline(() => { $('offline').hidden = false; })).catch((error) => {
  console.error(error);
  $('play').textContent = 'O jogo não carregou. Recarregue a página';
});
