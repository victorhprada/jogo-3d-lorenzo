import { picture } from './scenes.ts';

const dialog = document.getElementById('tutorial') as HTMLDialogElement;
const pages = [...dialog.querySelectorAll<HTMLElement>('section')];
const back = document.getElementById('tutorial-back') as HTMLButtonElement;
const next = document.getElementById('tutorial-next') as HTMLButtonElement;
const play = document.getElementById('play') as HTMLButtonElement;
const storm = new URLSearchParams(location.search).get('heroi') === 'estrondo';
let at = 0;

function show(page: number) {
  at = page;
  pages.forEach((section, i) => { section.hidden = i !== at; });
  document.getElementById('tutorial-count')!.textContent = `${at + 1} de ${pages.length}`;
  back.disabled = at === 0;
  next.textContent = at < pages.length - 1 ? 'Próximo' : 'Jogar';
}

export const tutorial = {
  get open() { return dialog.open; },
  show() {
    for (const { dataset, style } of pages) style.setProperty('--arte', `url(${picture((storm && dataset.arteEstrondo) || dataset.arte!)})`);
    show(0);
    dialog.showModal();
    next.focus();
  },
  close() { dialog.close(); },
  /** Goes to another page. Past the last one the game starts, or the cover comes back if it is still loading. */
  turn(by: number) {
    if (at + by < 0) return;
    if (at + by < pages.length) return show(at + by);
    dialog.close();
    play.click();
  },
};

document.getElementById('open-tutorial')!.addEventListener('click', () => tutorial.show());
document.getElementById('close-tutorial')!.addEventListener('click', () => dialog.close());
back.addEventListener('click', () => { tutorial.turn(-1); if (back.disabled) next.focus(); });
next.addEventListener('click', () => tutorial.turn(1));
dialog.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') tutorial.turn(-1);
  else if (e.key === 'ArrowRight' && at < pages.length - 1) tutorial.turn(1);
});
