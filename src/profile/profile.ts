// The hero's profile: the player's name, what they have done and the insignias, with the chosen one turning in 3D.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { badgeOf, badgeState, howToEarn, seasonOf, spoken } from '../shop/badges.ts';
import { itemsOn, type ItemId } from '../shop/catalog.ts';
import { moveFocus } from '../shop/focus.ts';
import { createMedal } from '../shop/medal.ts';
import { picture } from '../shop/picture.ts';
import type { Wallet } from '../shop/wallet.ts';

const $ = (id: string) => document.getElementById(id)!;
const NAME = 'carcara-nome';
const loadName = () => { try { return (localStorage.getItem(NAME) ?? '').slice(0, 18); } catch { return ''; } };

/** The medal on its own small stage. It only lives while the panel is open: phones allow few of these at a time. */
function createStage(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 10);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
  const lamp = new THREE.DirectionalLight(0xfff0d8, 2.5), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  lamp.position.set(-1.5, 2, 3);
  scene.add(lamp);
  camera.position.z = 2.25;
  let medal: THREE.Group | null = null, turn = 0, push = 0, held = false;
  canvas.onpointerdown = (e) => { held = true; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointerup = canvas.onpointercancel = () => { held = false; };
  canvas.onpointermove = (e) => { if (held) { turn += e.movementX * 0.012; push = e.movementX * 0.5; } };
  function draw(size: number, angle: number) {
    if (medal) medal.rotation.set(0.08, angle, 0);
    renderer.setSize(size, size, false);
    renderer.render(scene, camera);
  }
  let last = performance.now();
  renderer.setAnimationLoop((now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    push *= Math.exp(-3 * dt);
    if (!held) turn += (push + (still ? 0 : 0.7)) * dt;
    draw(canvas.clientWidth || 260, turn);
  });
  return {
    show(id: ItemId, lit: boolean) {
      if (medal) scene.remove(medal);
      scene.add(medal = createMedal(badgeOf(id)));
      scene.environmentIntensity = lit ? 1 : 0.06; // one not earned yet is only a shape in the dark
      lamp.intensity = lit ? 2.5 : 0.15;
      turn = -0.5;
      push = 0;
    },
    /** Draws the front of the medal on a card. */
    print(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
      draw(size, -0.28);
      ctx.drawImage(canvas, x, y, size, size);
    },
    close() {
      renderer.setAnimationLoop(null);
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

/** figures: what the player has done, as [name, value]. */
export function createProfile(wallet: Wallet, figures: () => [string, number][], openShop: (id: ItemId) => void, worn: () => void) {
  const dialog = $('profile') as HTMLDialogElement, name = $('hero-name') as HTMLInputElement, wall = $('badges'), use = $('badge-use') as HTMLButtonElement, keep = $('badge-keep') as HTMLButtonElement;
  const all = itemsOn('badge');
  let stage: ReturnType<typeof createStage> | null = null, picked = all[0];

  name.value = loadName();
  name.addEventListener('input', () => { try { localStorage.setItem(NAME, name.value.trim()); } catch { /* storage blocked: it lasts until the page closes */ } });
  name.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') name.blur(); });

  function draw() {
    const state = badgeState(picked, wallet), prize = wallet.prize(picked), item = badgeOf(picked);
    wall.innerHTML = all.map((id) => `<button type="button" data-badge="${id}" aria-pressed="${id === picked}" class="${wallet.owns(id) ? '' : 'locked'}">${picture(badgeOf(id))}<b>${badgeOf(id).name}</b></button>`).join('');
    $('badge-name').textContent = item.name;
    $('badge-text').textContent = state === 'mine' ? `${item.about} Conquistada em ${spoken(prize!.day)} de ${prize!.day.slice(0, 4)}. Código ${prize!.code}.`
      : state === 'ready' ? 'Você conquistou esta insígnia! Pegue na loja, sem pagar nada.' : state === 'open' ? howToEarn(picked) : `A temporada “${seasonOf(picked).name}” terminou em ${spoken(seasonOf(picked).until)}.`;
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
    sky.addColorStop(1, '#100e2c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1080, 1350);
    ctx.strokeStyle = '#ffb547';
    ctx.lineWidth = 8;
    ctx.strokeRect(36, 36, 1008, 1278);
    stage!.print(ctx, 140, 110, 800);
    ctx.textAlign = 'center';
    const face = getComputedStyle(document.body).fontFamily;
    const line = (text: string, y: number, size: number, color: string) => { ctx.font = `700 ${size}px ${face}`; ctx.fillStyle = color; ctx.fillText(text, 540, y, 940); };
    line(name.value.trim() || 'Herói de Porto Áureo', 985, 76, '#f6ead4');
    line(`Insígnia ${item.name}`, 1070, 50, '#ffb547');
    line(`Conquistada em ${spoken(prize.day)} de ${prize.day.slice(0, 4)}`, 1140, 36, '#f6ead4');
    line(prize.code, 1195, 32, '#b9b2c8');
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
  $('close-profile').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { stage?.close(); stage = null; });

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
      wall.querySelector<HTMLElement>('[aria-pressed=true]')!.focus();
    },
    close() { dialog.close(); },
    move(right: number, down: number) { moveFocus(dialog, right, down); },
    confirm() { (document.activeElement as HTMLElement)?.click(); },
  };
}
