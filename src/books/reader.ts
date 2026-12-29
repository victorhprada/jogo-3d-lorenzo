// The reader of the books, over the page of the characters: #livro-<id> opens one. The leaves turn with a finger, the mouse, the keyboard or a gamepad.
import { calm } from '../release-base.ts';
import { BOOKS, type Book } from './books.ts';

const source = (picture: string) => `/livros/${picture}.webp`;
const art = (picture: string) => `<div class="side art"><img src="${source(picture)}" alt="" draggable="false"></div>`;
/** The two sides of an opening; 0 is the cover, with nothing on the left. */
function sides({ title, about, cover, pages }: Book, at: number): [left: string, right: string] {
  if (!at) return ['<div class="side"></div>', `<div class="side front"><img src="${source(cover)}" alt="" draggable="false"><div><h3>${title}</h3><p>${about}</p></div></div>`];
  const { picture, title: name, text, list, note } = pages[at - 1], [first, ...rest] = text.map((line) => `<p>${line}</p>`);
  return [art(picture), `<div class="side words" tabindex="0"><h3>${name}</h3>${first}${list ? `<ul>${list.map((item) => `<li>${item}</li>`).join('')}</ul>` : ''}${rest.join('')}${note ? `<small>${note}</small>` : ''}</div>`];
}

export function startBooks() {
  const dialog = document.createElement('dialog');
  dialog.id = 'book';
  dialog.innerHTML = `<div class="menu"><span id="book-name">Livro dos personagens</span><button type="button" class="button" data-do="close">Fechar</button></div>
    <div class="desk"><div class="volume" aria-live="polite"></div></div>
    <nav aria-label="Páginas do livro"><button type="button" class="button" data-do="back">Voltar</button><span class="soft" id="book-count"></span><button type="button" class="button dark" data-do="next"></button></nav>`;
  document.body.append(dialog);
  const find = <T extends HTMLElement>(what: string) => dialog.querySelector<T>(what)!;
  const desk = find('.desk'), volume = find('.volume'), back = find<HTMLButtonElement>('[data-do=back]'), next = find<HTMLButtonElement>('[data-do=next]');
  let id = '', at = 0, turning: Animation | null = null;

  function lay(left: string, right: string) { volume.innerHTML = left + right; }
  function label() {
    const { pages } = BOOKS[id];
    volume.classList.toggle('shut', !at);
    find('#book-count').textContent = at ? `${at} de ${pages.length}` : 'Capa';
    back.disabled = !at;
    next.textContent = at === pages.length ? 'Fechar' : at ? 'Virar' : 'Abrir';
    for (const near of [at, at + 1]) if (pages[near]) new Image().src = source(pages[near].picture);
  }
  function turn(to: number) {
    const book = BOOKS[id];
    if (to > book.pages.length) return close();
    if (to < 0 || to === at) return;
    turning?.finish(); // a quick reader does not wait for the last leaf
    const ahead = to > at, was = sides(book, at), will = sides(book, to), focused = dialog.contains(document.activeElement) && document.activeElement;
    at = to;
    if (calm) lay(...will);
    else {
      const wide = desk.clientWidth / desk.clientHeight > 5 / 4, leaf = document.createElement('div');
      leaf.className = 'leaf';
      leaf.setAttribute('aria-hidden', 'true');
      if (wide) {
        // Under the leaf wait the side already read and the one to come; the leaf carries the other two.
        lay(ahead ? was[0] : will[0], ahead ? will[1] : was[1]);
        leaf.innerHTML = ahead ? was[1] + will[0] : will[1] + was[0];
      } else {
        lay(...will);
        leaf.innerHTML = `<div class="volume${(ahead ? to - 1 : to) ? '' : ' shut'}" style="width: 100%; height: 100%">${(ahead ? was : will).join('')}</div>`;
      }
      volume.append(leaf);
      const flat = 'rotateY(0deg)', over = wide ? 'rotateY(-180deg)' : 'rotateY(-100deg)', way = [{ transform: flat }, { transform: over }];
      const motion = leaf.animate(ahead ? way : way.reverse(), { duration: wide ? 800 : 550, easing: 'cubic-bezier(.45, .05, .3, 1)', fill: 'both' });
      turning = motion;
      motion.onfinish = () => { leaf.remove(); if (turning === motion) { turning = null; lay(...will); } };
    }
    label();
    if (focused === back && back.disabled) next.focus();
  }

  // --- Opening and closing follow the address, so that a book has a link and the back button closes it. ---
  function follow() {
    const wanted = location.hash.startsWith('#livro-') ? location.hash.slice(7) : '';
    if (!(wanted in BOOKS)) { if (dialog.open) dialog.close(); return; }
    if (dialog.open && wanted === id) return;
    id = wanted;
    at = 0;
    dialog.setAttribute('aria-label', BOOKS[id].title);
    lay(...sides(BOOKS[id], 0));
    label();
    document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    if (!dialog.open) dialog.showModal();
    // The whole book comes at once, and stays in the browser to be read without internet (offline/worker.js).
    for (const { picture } of BOOKS[id].pages) new Image().src = source(picture);
    next.focus();
    requestAnimationFrame(pad);
  }
  const close = () => dialog.close();
  dialog.addEventListener('close', () => {
    turning?.cancel();
    turning = null;
    if (location.hash === `#livro-${id}`) history.replaceState(null, '', `#${id}`);
  });
  addEventListener('hashchange', follow);

  dialog.addEventListener('click', (e) => {
    const what = (e.target as Element).closest<HTMLElement>('[data-do]')?.dataset.do;
    if (what === 'close') close(); else if (what) turn(at + (what === 'next' ? 1 : -1));
  });
  dialog.addEventListener('keydown', (e) => {
    const to = { ArrowRight: at + 1, PageDown: at + 1, ArrowLeft: at - 1, PageUp: at - 1, Home: 0, End: BOOKS[id].pages.length }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    if (to <= BOOKS[id].pages.length) turn(to); // only a button closes it
  });
  // A drag to the side, or a tap on one half of the book.
  let from: PointerEvent | null = null;
  desk.addEventListener('pointerdown', (e) => { from = e; });
  desk.addEventListener('pointerup', (e) => {
    if (!from) return;
    const x = e.clientX - from.clientX, y = e.clientY - from.clientY, box = volume.getBoundingClientRect();
    from = null;
    if (getSelection()?.toString()) return;
    const way = Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.5 ? -Math.sign(x) : Math.hypot(x, y) < 8 && (e.target as Element).closest('.side') ? (!at || e.clientX > box.left + box.width / 2 ? 1 : -1) : 0;
    if (way && at + way <= BOOKS[id].pages.length) turn(at + way);
  });
  // Gamepad: the cross, the shoulder buttons or the arrows turn, and the circle closes. What was already down when it opened does not count.
  const NEXT = [0, 5, 15], BACK = [4, 14], SHUT = [1];
  let held = true;
  function pad() {
    if (!dialog.open) { held = true; return; }
    const on = (list: number[]) => navigator.getGamepads().some((g) => g && list.some((b) => g.buttons[b]?.pressed));
    const way = on(NEXT) ? 1 : on(BACK) ? -1 : 0, shut = on(SHUT);
    if (!held) { if (shut) close(); else if (way) turn(at + way); }
    held = Boolean(way) || shut;
    requestAnimationFrame(pad);
  }
  follow();
}
