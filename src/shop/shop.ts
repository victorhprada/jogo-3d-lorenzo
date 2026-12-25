// The shop window: a panel on the left, while the hero on the right tries on whatever is selected.
import { CATALOG, itemOf, itemsOn, SHELVES, type ItemId, type Shelf } from './catalog.ts';
import { picture } from './picture.ts';
import type { Look, Wallet } from './wallet.ts';

const $ = (id: string) => document.getElementById(id)!;

/** wear: shows a look on the hero, bought or only being tried on. */
export function createShop(wallet: Wallet, wear: (look: Look) => void, closed: () => void) {
  const dialog = $('shop') as HTMLDialogElement, shelves = $('shelves'), goods = $('goods'), act = $('item-act') as HTMLButtonElement;
  let shelf: Shelf = 'skin', picked: ItemId = itemsOn(shelf)[0];

  shelves.innerHTML = Object.entries(SHELVES).map(([id, name]) => `<button type="button" data-shelf="${id}">${name}</button>`).join('');
  goods.innerHTML = (Object.keys(CATALOG) as ItemId[]).map((id) => {
    const item = itemOf(id);
    return `<button type="button" data-item="${id}">${picture(item)}<b>${item.name}</b><span></span></button>`;
  }).join('');
  const cards = [...goods.querySelectorAll<HTMLButtonElement>('button')], tabs = [...shelves.querySelectorAll<HTMLButtonElement>('button')];

  function draw() {
    const item = itemOf(picked), missing = item.price - wallet.coins, worn = wallet.look[item.shelf] === picked;
    $('shop-coins').textContent = wallet.coins.toLocaleString('pt-BR');
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.shelf === shelf));
    for (const card of cards) {
      const id = card.dataset.item as ItemId, { price } = itemOf(id), owned = wallet.owns(id);
      card.hidden = itemOf(id).shelf !== shelf;
      card.setAttribute('aria-pressed', String(id === picked));
      card.classList.toggle('dear', !owned && price > wallet.coins);
      card.lastElementChild!.textContent = wallet.look[shelf] === id ? 'Em uso' : owned ? 'Já é seu' : `${price.toLocaleString('pt-BR')} moedas`;
    }
    $('item-about').textContent = item.about;
    act.textContent = worn ? 'Tirar' : wallet.owns(picked) ? 'Usar' : missing > 0 ? `Faltam ${missing.toLocaleString('pt-BR')} moedas` : `Comprar por ${item.price.toLocaleString('pt-BR')}`;
    // Not `disabled`, which would throw the focus away under the player's finger.
    act.setAttribute('aria-disabled', String(!wallet.owns(picked) && missing > 0));
  }
  function pick(id: ItemId) {
    picked = id;
    wear({ ...wallet.look, [shelf]: id });
    draw();
  }
  function browse(to: Shelf) {
    shelf = to;
    pick(wallet.look[to] ?? itemsOn(to)[0]);
    goods.scrollTop = 0;
  }
  function trade() {
    if (wallet.owns(picked)) wallet.toggle(picked);
    else if (!wallet.buy(picked)) return;
    wear(wallet.look);
    draw();
  }
  const focusPicked = () => cards.find((card) => card.dataset.item === picked)!.focus();

  shelves.addEventListener('click', (e) => { const to = (e.target as HTMLElement).closest('button')?.dataset.shelf; if (to) browse(to as Shelf); });
  for (const card of cards) for (const event of ['click', 'focus']) card.addEventListener(event, () => { if (picked !== card.dataset.item) pick(card.dataset.item as ItemId); });
  act.addEventListener('click', trade);
  $('close-shop').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { document.body.classList.remove('shopping'); wear(wallet.look); closed(); });

  return {
    get open() { return dialog.open; },
    get shelf() { return shelf; },
    show() {
      document.body.classList.add('shopping');
      dialog.showModal();
      browse(shelf);
      focusPicked();
    },
    close() { dialog.close(); },
    /** Gamepad: goes to the closest button on that side. */
    move(right: number, down: number) {
      if (!right && !down) return;
      const from = (document.activeElement ?? act).getBoundingClientRect(), middle = (r: DOMRect) => [r.x + r.width / 2, r.y + r.height / 2];
      const [x, y] = middle(from);
      let best: HTMLElement | null = null, least = Infinity;
      for (const button of dialog.querySelectorAll<HTMLElement>('button')) {
        const [u, v] = middle(button.getBoundingClientRect()), along = down ? (v - y) * down : (u - x) * right, aside = Math.abs(down ? u - x : v - y);
        if (button.hidden || along < 4 || (!down && aside > 20) || along + aside * 0.6 >= least) continue;
        best = button;
        least = along + aside * 0.6;
      }
      best?.focus();
    },
    /** Gamepad: L1 and R1 change shelf. */
    turn(step: number) {
      const all = Object.keys(SHELVES) as Shelf[];
      browse(all[(all.indexOf(shelf) + step + all.length) % all.length]);
      focusPicked();
    },
    /** Gamepad: X buys or wears the item in focus, or presses any other button. */
    confirm() {
      if ((document.activeElement as HTMLElement)?.dataset.item) trade();
      else (document.activeElement as HTMLElement)?.click();
    },
  };
}
