import './cover/tutorial.ts';
import './cover/cover.ts';

// The cover comes first, by itself: the game is a much bigger download.
import('./main.ts').catch((error) => {
  console.error(error);
  document.getElementById('play')!.textContent = 'O jogo não carregou. Recarregue a página';
});
