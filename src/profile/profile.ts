// The hero's profile: the player's name, what they have done and the insignias, with the chosen one turning in 3D; it opens to fill the screen.
import { badgeOf, badgeState, howItEnded, howToEarn, shownOn, spoken } from '../shop/badges.ts';
import type { ItemId } from '../shop/catalog.ts';
import { moveFocus } from '../shop/focus.ts';
import { createStage } from '../shop/medal-stage.ts';
import { picture } from '../shop/picture.ts';
import type { Wallet } from '../shop/wallet.ts';

const $ = (id: string) => document.getElementById(id)!;
const NAME = 'carcara-nome';
const loadName = () => { try { return (localStorage.getItem(NAME) ?? '').slice(0, 18); } catch { return ''; } };

/** figures: what the player has done, as [name, value]. */
export function createProfile(wallet: Wallet, figures: () => [string, number][], openShop: (id: ItemId) => void, worn: () => void) {
  const dialog = $('profile') as HTMLDialogElement, name = $('hero-name') as HTMLInputElement, wall = $('badges'), use = $('badge-use') as HTMLButtonElement, keep = $('badge-keep') as HTMLButtonElement, near = $('medal-near') as HTMLButtonElement;
  const all = shownOn('badge');
  let stage: ReturnType<typeof createStage> | null = null, picked = all[0];

  name.value = loadName();
  name.addEventListener('input', () => { try { localStorage.setItem(NAME, name.value.trim()); } catch { /* storage blocked: it lasts until the page closes */ } });
  name.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') name.blur(); });

  function draw() {
    const state = badgeState(picked, wallet), prize = wallet.prize(picked), item = badgeOf(picked);
    wall.innerHTML = all.map((id) => `<button type="button" data-badge="${id}" aria-pressed="${id === picked}" class="${wallet.owns(id) ? '' : 'locked'}">${picture(badgeOf(id))}<b>${badgeOf(id).name}</b></button>`).join('');
    $('badge-name').textContent = item.name;
    $('badge-text').textContent = state === 'mine' ? `${item.about} Conquistada em ${spoken(prize!.day)} de ${prize!.day.slice(0, 4)}. Código ${prize!.code}.`
      : state === 'ready' ? 'Você conquistou esta insígnia! Pegue na loja, sem pagar nada.' : state === 'open' ? howToEarn(picked) : howItEnded(picked);
    use.hidden = state !== 'mine' && state !== 'ready';
    use.textContent = state === 'ready' ? 'Pegar na loja' : wallet.look.badge === picked ? 'Tirar da armadura' : 'Usar na armadura';
    keep.hidden = state !== 'mine';
  }
  function pick(id: ItemId) {
    picked = id;
    stage?.show(id, badgeState(id, wallet) === 'mine');
    draw();
  }
  /** A picture to keep or send to friends, made here in the browser: nothing leaves it. */
  function card() {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d')!, item = badgeOf(picked), prize = wallet.prize(picked)!;
    canvas.width = 1080;
    canvas.height = 1350;
    const sky = ctx.createRadialGradient(540, 520, 60, 540, 560, 900);
    sky.addColorStop(0, `#${item.enamel.toString(16).padStart(6, '0')}`);
    sky.addColorStop(1, '#0c0d0e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1080, 1350);
    ctx.strokeStyle = '#ffb547';
    ctx.lineWidth = 8;
    ctx.strokeRect(36, 36, 1008, 1278);
    stage!.print(ctx, 140, 110, 800);
    ctx.textAlign = 'center';
    const face = getComputedStyle(document.body).fontFamily;
    const line = (text: string, y: number, size: number, color: string) => { ctx.font = `400 ${size}px ${face}`; ctx.fillStyle = color; ctx.fillText(text, 540, y, 940); };
    line(name.value.trim() || 'Herói de Porto Áureo', 985, 76, '#f3f4f5');
    line(`Insígnia ${item.name}`, 1070, 50, '#ffb547');
    line(`Conquistada em ${spoken(prize.day)} de ${prize.day.slice(0, 4)}`, 1140, 36, '#f3f4f5');
    line(prize.code, 1195, 32, '#a5abb0');
    line('Carcará: Porto Áureo', 1270, 32, '#ffb547');
    const link = document.createElement('a');
    link.download = `${picked}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  wall.addEventListener('click', (e) => {
    const id = (e.target as HTMLElement).closest('button')?.dataset.badge as ItemId | undefined;
    if (!id) return;
    pick(id);
    wall.querySelector<HTMLElement>(`[data-badge="${id}"]`)!.focus();
  });
  use.addEventListener('click', () => {
    if (!wallet.owns(picked)) { dialog.close(); openShop(picked); return; }
    wallet.toggle(picked);
    worn();
    draw();
  });
  keep.addEventListener('click', card);
  /** The medal alone, as large as the screen allows. */
  function look(close: boolean) {
    dialog.classList.toggle('near', close);
    near.textContent = close ? 'Fechar' : 'Ver de perto';
    near.setAttribute('aria-pressed', String(close));
  }
  near.addEventListener('click', () => look(!dialog.classList.contains('near')));
  // Esc leaves the close look first, and only then the profile.
  dialog.addEventListener('cancel', (e) => { if (dialog.classList.contains('near')) { e.preventDefault(); look(false); } });
  $('close-profile').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { look(false); stage?.close(); stage = null; });

  return {
    get open() { return dialog.open; },
    show() {
      $('figures').innerHTML = figures().map(([what, n]) => `<div><dt>${what}</dt><dd>${n.toLocaleString('pt-BR')}</dd></div>`).join('');
      // A canvas whose context was given up cannot be used again.
      const old = $('medal'), canvas = old.cloneNode() as HTMLCanvasElement;
      old.replaceWith(canvas);
      dialog.showModal();
      stage = createStage(canvas);
      pick(wallet.look.badge ?? all.find((id) => badgeState(id, wallet) !== 'open') ?? all[0]);
      // On a short screen the medal stays in sight.
      wall.querySelector<HTMLElement>('[aria-pressed=true]')!.focus({ preventScroll: true });
    },
    close() { if (dialog.classList.contains('near')) look(false); else dialog.close(); },
    move(right: number, down: number) { moveFocus(dialog, right, down); },
    confirm() { (document.activeElement as HTMLElement)?.click(); },
  };
}
