// The shop window: a panel on the left, while the hero on the right tries on whatever is selected.
import { view, viewLabel } from './ar.ts';
import { CATALOG, itemOf, itemsOn, SHELVES, type ItemId, type Shelf } from './catalog.ts';
import { badgeOf, shownOn, badgeState, howToEarn, seasonOf, spoken } from './badges.ts';
import { moveFocus } from './focus.ts';
import { createStage } from './medal-stage.ts';
import { picture } from './picture.ts';
import type { Look, Wallet } from './wallet.ts';

const $ = (id: string) => document.getElementById(id)!;

/** wear: shows a look on the hero, bought or only being tried on. */
export function createShop(wallet: Wallet, wear: (look: Look) => void, closed: () => void) {
  const dialog = $('shop') as HTMLDialogElement, shelves = $('shelves'), goods = $('goods'), act = $('item-act') as HTMLButtonElement, take = $('item-view') as HTMLButtonElement, keepsake = $('keepsake') as HTMLDialogElement;
  let shelf: Shelf = 'skin', picked: ItemId = itemsOn(shelf)[0];
  // The insignias are also shown in 3D, above their text; the stage only lives while their shelf is open.
  let stage: ReturnType<typeof createStage> | null = null, staged: string | null = null;
  function showMedal() {
    const state = shelf === 'badge' && dialog.open ? badgeState(picked, wallet) : null;
    if (!state) {
      stage?.close();
      stage = staged = null;
      $('shop-medal').hidden = true;
      return;
    }
    if (!stage) {
      // A canvas whose context was given up cannot be used again.
      const old = $('shop-medal'), canvas = old.cloneNode() as HTMLCanvasElement;
      old.replaceWith(canvas);
      canvas.hidden = false;
      stage = createStage(canvas, true);
    }
    const lit = state === 'mine' || state === 'ready';
    if (staged !== `${picked} ${lit}`) stage.show(picked, lit);
    staged = `${picked} ${lit}`;
  }

  shelves.innerHTML = Object.entries(SHELVES).map(([id, name]) => `<button type="button" data-shelf="${id}">${name}</button>`).join('');
  goods.innerHTML = (Object.keys(CATALOG) as ItemId[]).filter((id) => shownOn(itemOf(id).shelf).includes(id)).map((id) => {
    const item = itemOf(id);
    return `<button type="button" data-item="${id}">${picture(item)}<b>${item.name}</b><span></span></button>`;
  }).join('');
  const cards = [...goods.querySelectorAll<HTMLButtonElement>('button')], tabs = [...shelves.querySelectorAll<HTMLButtonElement>('button')];

  function draw() {
    const medal = shelf === 'badge' ? badgeState(picked, wallet) : null, item = itemOf(picked), missing = item.price - wallet.coins, worn = wallet.look[item.shelf] === picked;
    $('shop-coins').textContent = wallet.coins.toLocaleString('pt-BR');
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.shelf === shelf));
    for (const card of cards) {
      const id = card.dataset.item as ItemId, { price } = itemOf(id), owned = wallet.owns(id);
      card.hidden = itemOf(id).shelf !== shelf;
      card.setAttribute('aria-pressed', String(id === picked));
      const state = shelf === 'badge' && itemOf(id).shelf === 'badge' ? badgeState(id, wallet) : null;
      card.classList.toggle('dear', !owned && (state ? state !== 'ready' : price > wallet.coins));
      card.lastElementChild!.textContent = wallet.look[shelf] === id ? 'Em uso' : owned ? 'Já é seu' : state === 'ready' ? 'Grátis: é sua!' : state === 'open' ? `Até ${spoken(seasonOf(id).until)}` : state === 'over' ? 'Encerrada' : `${price.toLocaleString('pt-BR')} moedas`;
    }
    $('item-about').textContent = medal === 'open' ? `${howToEarn(picked)} Não custa moedas.` : medal === 'mine' ? `${item.about} Veja de perto no Perfil, no menu.` : item.about;
    act.textContent = worn ? 'Tirar' : wallet.owns(picked) ? 'Usar' : medal === 'ready' ? 'Pegar de graça' : medal ? (medal === 'open' ? (badgeOf(picked).party ? 'Participe da festa' : 'Termine a temporada') : badgeOf(picked).party ? 'Festa encerrada' : 'Temporada encerrada') : missing > 0 ? `Faltam ${missing.toLocaleString('pt-BR')} moedas` : `Comprar por ${item.price.toLocaleString('pt-BR')}`;
    // Not `disabled`, which would throw the focus away under the player's finger.
    act.setAttribute('aria-disabled', String(!wallet.owns(picked) && (medal ? medal !== 'ready' : missing > 0)));
    // Whoever owns it can take its keepsake out of the game.
    take.hidden = !wallet.owns(picked);
    if (!busy) take.textContent = viewLabel();
    showMedal();
  }
  function pick(id: ItemId) {
    picked = id;
    wear({ ...wallet.look, [shelf]: id });
    draw();
  }
  function browse(to: Shelf, id = wallet.look[to] ?? itemsOn(to)[0]) {
    shelf = to;
    pick(id);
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
  let busy = false;
  take.addEventListener('click', () => {
    if (busy || !wallet.owns(picked)) return;
    busy = true;
    take.textContent = 'Preparando…';
    view(picked, itemOf(picked).name).then(() => { take.textContent = viewLabel(); }, () => { take.textContent = 'Precisa de internet'; }).finally(() => { busy = false; });
  });
  $('close-shop').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { document.body.classList.remove('shopping'); showMedal(); wear(wallet.look); closed(); });

  return {
    get open() { return dialog.open; },
    get shelf() { return shelf; },
    /** id: opens on that item. */
    show(id?: ItemId) {
      document.body.classList.add('shopping');
      dialog.showModal();
      if (id) browse(itemOf(id).shelf, id); else browse(shelf);
      focusPicked();
    },
    /** With a keepsake open over the shop, that one goes first. */
    close() { if (keepsake.open) keepsake.close(); else dialog.close(); },
    /** Gamepad: goes to the closest button on that side. */
    move(right: number, down: number) {
      moveFocus(keepsake.open ? keepsake : dialog, right, down);
    },
    /** Gamepad: L1 and R1 change shelf. */
    turn(step: number) {
      if (keepsake.open) return;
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
