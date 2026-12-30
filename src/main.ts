import * as THREE from 'three';
import type { BeamKind, Input } from './contracts.ts';
import { createCombat } from './combat/combat.ts';
import { attract, chooseLevel, level, loadLevel, setLevel } from './difficulty.ts';
import { createCity } from './city/city.ts';
import { closeCover } from './cover/cover.ts';
import { tutorial } from './cover/tutorial.ts';
import { ASGARD, EVENT, PIPAS, VIRADA } from './city/layout.ts';
import { EVENTS } from './events.ts';
import { shared as sky, SUN } from './city/materials.ts';
import { CARCARA, ESTRONDO, loadArmour } from './hero/blender-armour.ts';
import { createHero } from './hero/hero.ts';
import { createStorm } from './hero/storm.ts';
import { createMinimap } from './minimap.ts';
import { createCampaign, seasonsDone } from './missions/campaign.ts';
import { createMissions, isVillain, KINDS, PARTY } from './missions/missions.ts';
import { VILLAINS } from './missions/villain-body.ts';
import { partyClock, showing, SHOW } from './party/clock.ts';
import { createFireworks } from './party/fireworks.ts';
import { createNightfall } from './party/nightfall.ts';
import { createKites } from './party/kites.ts';
import { loadProgress, saveProgress } from './progress.ts';
import { createPadLog } from './pad-log.ts';
import { createProfile } from './profile/profile.ts';
import { createPost } from './post.ts';
import { createWatch, loadChoice, QUALITY_NAMES, saveChoice } from './quality.ts';
import { createLatch, stick } from './gamepad.ts';
import { connectSensors, createSensors } from './sensors.ts';
import { awardBadges, awardParty, badgeState, howToEarn, partyBadge, badgeOf, seasonOf, spoken, type Steps } from './shop/badges.ts';
import { itemsOn, type ItemId } from './shop/catalog.ts';
import { createCoins } from './shop/coins.ts';
import { createOutfit } from './shop/outfit.ts';
import { createShop } from './shop/shop.ts';
import { createWallet, missionPay, PAY } from './shop/wallet.ts';
import { createTouch } from './touch.ts';

const $ = (id: string) => document.getElementById(id)!;

const renderer = new THREE.WebGLRenderer({ powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 4000);
// Changing hero reloads the page: missions and combat are built around one hero.
const storm = new URLSearchParams(location.search).get('heroi') === 'estrondo';
setLevel(loadLevel(new URLSearchParams(location.search).get('dificuldade')));
// The model downloads while the city is being built.
const model = loadArmour(storm ? ESTRONDO : CARCARA);
const world = createCity(scene);
const hero = (storm ? createStorm : createHero)(scene, undefined, await model);
if (ASGARD) $('place').textContent = 'Asgard';
if (EVENT) {
  $('event').hidden = $(`${EVENT}-dica`).hidden = false;
  $('event').textContent = EVENTS[EVENT].name;
}
hero.position.copy(world.spawn);
const combat = createCombat(scene, hero, world);
const missions = createMissions(scene, hero, world, combat);
const saved = loadProgress();
missions.done = saved.missions;
combat.destroyed = saved.drones;
for (const v of VILLAINS) if (saved.villains.includes(v)) missions.beaten.add(v);
// Each world has its own story, and the browser remembers both.
const story = ASGARD ? 'saga' : 'campaign', campaign = createCampaign(ASGARD ? 'asgard' : 'porto', saved[story]);

const wallet = createWallet(), coins = createCoins(scene, world, combat);
/** Steps won in both worlds, also those of this game. */
const stepsWon = (): Steps => ({ ...saved, [story]: campaign.done });
awardBadges(wallet, stepsWon());
const outfit = createOutfit(scene, hero);
outfit.wear(wallet.look);

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** What a season changes while it lasts. In Porto Áureo, the ship of the seventh, which the second chapter finds at the other side of the bay and which leaves the pier for the last duel: it is her. What is missing in Asgard: a piece of the sun in the third, the red of the rainbow bridge in the sixth, and what is new in the seventh: a star made of spoons, bigger in every chapter. */
const changeCity = () => {
  const during = (season: number, world: 'porto' | 'asgard' = 'asgard') => ASGARD === (world === 'asgard') && campaign.season === season && !seasonsDone(world, campaign.done).includes(season);
  sky.uBite.value = during(3) ? 1 : 0;
  world.fadeRed?.(during(6));
  world.growStar?.(ASGARD && campaign.season === 7 ? (during(7) ? Math.min(3, campaign.chapter - 1) : 4) : 0);
  world.moor?.(during(7, 'porto') ? (campaign.step?.kind === 'cobra' ? -1 : campaign.chapter === 2 ? 1 : 0) : -1);
};
changeCity();
const nightfall = createNightfall($('nightfall'));
$('night-skip').addEventListener('click', nightfall.stop);
const fireworks = VIRADA ? createFireworks(scene, !still) : null, kites = PIPAS ? createKites(scene, world, still) : null;
/** The mission of the event, if it has one. */
const special = EVENT && PARTY[EVENT];
const minimap = createMinimap($('minimap') as HTMLCanvasElement);

// Porto Áureo is seen in late afternoon; Asgard keeps its own light.
const post = ASGARD ? createPost(renderer, scene, camera) : createPost(renderer, scene, camera, 0.16, undefined, { sun: SUN, focus: hero.position });
const handheld = matchMedia('(pointer: coarse)').matches;
let graphics = loadChoice(new URLSearchParams(location.search).get('graficos'));
let watch = createWatch(graphics, handheld, devicePixelRatio);
function resize() {
  renderer.setPixelRatio(watch.ratio);
  renderer.setSize(innerWidth, innerHeight);
  post.resize();
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
/** Shadows, effects and how far things are drawn, for the graphics level in use. */
function applyQuality() {
  const { post: effects, shadows, reach } = watch.quality;
  post.quality(effects);
  world.detail?.(shadows, reach);
  resize();
}
addEventListener('resize', resize);
applyQuality();

const keys = new Set<string>();
const pressed = new Set<string>();
let firing = false;
let playing = false;
let suited = false;
let yaw = 0;
let pitch = -0.08;

/** In the menu, how far the story has gone. */
const partyPrize = !!special && partyBadge();
function showCampaign() {
  $('campaign').textContent = campaign.step ? `Campanha, temporada ${campaign.season}. ${campaign.title}. ${campaign.goal}${campaign.goal.endsWith('!') ? '' : '.'}` : 'Campanha: você completou todos os capítulos. O próximo chega em breve.';
  const badges = itemsOn('badge'), here = badges.find((id) => badgeOf(id).world === (ASGARD ? 'asgard' : 'porto') && badgeOf(id).season === campaign.season);
  $('prize').textContent = badges.some((id) => badgeState(id, wallet) === 'ready') ? 'Você ganhou uma insígnia! Pegue na loja, sem pagar nada.'
    : partyPrize && badgeState(partyPrize, wallet) === 'open' ? `${howToEarn(partyPrize)} O prêmio é a insígnia “${badgeOf(partyPrize).name}”.`
    : here && badgeState(here, wallet) === 'open' ? `Termine a temporada até ${spoken(seasonOf(here).until)} e ganhe a insígnia “${badgeOf(here).name}”.` : '';
}
showCampaign();
function setPlaying(on: boolean) {
  playing = on;
  $('menu').hidden = on;
  $('touch').hidden = !on;
  if (!on) showCampaign();
  if (!on) { touch.reset(); keys.clear(); pressed.clear(); firing = false; }
}
const settings = $('settings') as HTMLDialogElement, choices = settings.querySelector('form')!;
const current = { heroi: storm ? 'estrondo' : 'carcara', mundo: ASGARD ? 'asgard' : 'porto' };
function openSettings() {
  for (const [name, value] of Object.entries({ ...current, dificuldade: level.name, graficos: graphics })) (choices.elements.namedItem(name) as RadioNodeList).value = value;
  settings.showModal();
  choices.querySelector<HTMLElement>(':checked')!.focus();
}
$('open-settings').addEventListener('click', openSettings);
($('open-settings') as HTMLButtonElement).disabled = false;
$('close-settings').addEventListener('click', () => settings.close());
// The level and the graphics change at once; a new hero or world submits the form, which reloads the page with it in the address.
choices.addEventListener('submit', (e) => {
  const picked = new FormData(choices);
  chooseLevel(picked.get('dificuldade'));
  const chosen = saveChoice(picked.get('graficos'));
  if (chosen && chosen !== graphics) {
    graphics = chosen;
    watch = createWatch(graphics, handheld, devicePixelRatio);
    applyQuality();
  }
  if (Object.entries(current).some(([name, value]) => picked.get(name) !== value)) return;
  e.preventDefault();
  start();
});
const shop = createShop(wallet, outfit.wear, () => { showCampaign(); $('open-shop').focus(); });
function openShop(id?: ItemId) {
  // Before the first game he has not been placed in the city yet.
  if (!suited) hero.update(1 / 60, idle, aim.set(0, 0, -1), combat.world);
  spin = 0;
  shop.show(id);
}
$('open-shop').addEventListener('click', () => openShop());
($('open-shop') as HTMLButtonElement).disabled = false;
const profile = createProfile(wallet, () => [['Missões', missions.done], ['Vilões vencidos', missions.beaten.size], ['Drones derrubados', combat.destroyed], ['Passos da campanha', stepsWon().campaign + stepsWon().saga]], openShop, () => outfit.wear(wallet.look));
$('open-profile').addEventListener('click', () => profile.show());
($('open-profile') as HTMLButtonElement).disabled = false;
const rows = [...choices.querySelectorAll('fieldset, .actions')].map((row) => [...row.querySelectorAll<HTMLElement>('input, button')]);
/** Gamepad in the settings: down and up change row, right and left pick an option or a button of it. */
function moveChoice(right: number, down: number) {
  const at = Math.max(0, rows.findIndex((row) => row.includes(document.activeElement as HTMLElement)));
  if (down) {
    const row = rows[THREE.MathUtils.clamp(at + down, 0, rows.length - 1)];
    (row.find((e) => e.matches(':checked')) ?? row[0]).focus();
  } else if (right) {
    const row = rows[at], next = row[THREE.MathUtils.clamp(row.indexOf(document.activeElement as HTMLElement) + right, 0, row.length - 1)];
    next.focus();
    if (next instanceof HTMLInputElement) next.checked = true;
  }
}
/** X goes from an option to the next row, and presses a button. */
function confirmChoice() {
  if (document.activeElement instanceof HTMLButtonElement) document.activeElement.click();
  else moveChoice(0, 1);
}

function start() {
  settings.close();
  tutorial.close();
  closeCover();
  if (shop.open) shop.close();
  if (profile.open) profile.close();
  setPlaying(true);
  if (!suited) hero.suitUp();
  suited = true;
  if (byTouch) {
    // Where the browser allows it, a phone plays full screen and on its side.
    Promise.resolve(document.documentElement.requestFullscreen?.())
      .then(() => (screen.orientation as { lock?(to: string): Promise<void> })?.lock?.('landscape')).catch(() => {});
    return;
  }
  // Without pointer lock (embedded browsers) the camera still turns by dragging.
  renderer.domElement.requestPointerLock?.()?.catch?.(() => {});
}
const playButton = $('play') as HTMLButtonElement;
playButton.addEventListener('click', start);
playButton.disabled = false;
playButton.textContent = 'Jogar';
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement) setPlaying(false); });
addEventListener('blur', () => setPlaying(false));
addEventListener('keydown', (e) => {
  if (!playing) return;
  if (e.code === 'Escape') return setPlaying(false);
  if (e.code === 'Enter' && nightfall.on) return nightfall.stop();
  if (['Space', 'Tab'].includes(e.code)) e.preventDefault();
  if (!e.repeat) pressed.add(e.code);
  keys.add(e.code);
});
addEventListener('keyup', (e) => keys.delete(e.code));
renderer.domElement.addEventListener('mousedown', (e) => { 
  if (!playing) return;
  if (e.button === 0) firing = true;
  if (e.button === 2) pressed.add('KeyR');
});
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('mouseup', (e) => { if (e.button === 0) firing = false; });
addEventListener('mousemove', (e) => {
  if (!playing || (!document.pointerLockElement && !e.buttons)) return;
  yaw -= e.movementX * 0.0023;
  pitch = THREE.MathUtils.clamp(pitch - e.movementY * 0.0023, -1.4, 1.3);
});

// Phones and tablets get the controls on screen; so does any other machine once its screen is touched.
const TOUCH_TURN = 0.005; // rad per px dragged
let byTouch = false;
function useTouch() {
  byTouch = true;
  document.body.classList.add('touch');
  $('quit-hint').textContent = 'Missão: sair';
}
if (handheld) useTouch();
else addEventListener('touchstart', useTouch, { once: true });
const touch = createTouch($('touch'), {
  enabled: () => playing,
  press(code) {
    if (code === 'Escape') setPlaying(false);
    else if (code === 'Fire') firing = true;
    else { keys.add(code); pressed.add(code); }
  },
  release(code) {
    if (code === 'Fire') firing = false;
    else keys.delete(code);
  },
  look(dx, dy) {
    yaw -= dx * TOUCH_TURN;
    pitch = THREE.MathUtils.clamp(pitch - dy * TOUCH_TURN, -1.4, 1.3);
  },
});

const input: Input = {
  strafe: 0, forward: 0, up: false, down: false, boost: false,
  fire: false, dodge: false, slam: false, missiles: false, toggleFlight: false, chestBeam: false, handBeam: false, thunder: false, toggleSuit: false,
};
/** Nothing pressed. */
const idle = { ...input };
const held = (...codes: string[]) => codes.some((c) => keys.has(c));
// Button indexes of the browser's "standard" gamepad layout, with PlayStation names.
const PAD = { cross: 0, circle: 1, square: 2, triangle: 3, l1: 4, r1: 5, l2: 6, r2: 7, options: 9, l3: 10, r3: 11, up: 12, down: 13, left: 14, right: 15 };
const PAD_TURN = 3; // rad/s with the stick fully tilted
let padBefore: boolean[] = [];
let stickBefore = [0, 0]; // left stick as arrows in the settings: right and down, -1 to 1
let padUp = false;
const latch = createLatch();
let padThunder = false;
// `?log` shows on screen what the gamepad sends; the console always gets it.
const logging = new URLSearchParams(location.search).has('log');
$('pad-log').hidden = !logging;
($('keep-log') as HTMLInputElement).disabled = !logging;
const padLog = createPadLog(logging ? $('pad-log') : null);
function thunderStatus() {
  if (!hero.thunder) return 'o Carcará não tem este ataque, escolha o Estrondo';
  if (!playing) return 'jogo pausado';
  const { charge, blocked } = hero.thunder;
  return blocked ? `bloqueada: ${blocked}` : charge >= 1 ? 'cheia, esperando soltar' : charge > 0 ? 'carregando' : 'pronta';
}
let act = false; // start or quit a mission
/** Marker to the party, to the campaign or to the nearest mission. */
type Guide = 'party' | 'story' | 'near' | 'off';
const guides = (): Guide[] => [...(special ? ['party' as const] : []), ...(campaign.step ? ['story' as const] : []), 'near', 'off'];
let guide: Guide = special && !(partyPrize && wallet.prize(partyPrize)) ? 'party' : campaign.step ? 'story' : 'near';
const findPad = () => navigator.getGamepads().find((p) => p?.mapping === 'standard');

const sensors = createSensors();
const GYRO_GAIN = 1.5; // camera turn per controller turn
const FULL_TILT = 0.6; // rad of tilt that equals a fully tilted stick
const TILT_TURN = 1.5; // rad/s at full tilt
const motionMode = $('motion') as HTMLSelectElement;
let neutral: ReturnType<typeof sensors.tilt> = null;
motionMode.addEventListener('change', async () => {
  if (motionMode.value === 'off') return;
  $('motion-status').textContent = 'Escolha o controle na janela do navegador.';
  const ok = await connectSensors(sensors);
  if (!ok) motionMode.value = 'off';
  $('motion-status').textContent = ok ? 'Sensor conectado.' : 'Sensor não encontrado. Use o Chrome, com o controle no cabo USB.';
});

function readInput(dt: number, now: number) {
  const pad = findPad();
  const buttons = pad?.buttons.map((b) => b.pressed) ?? [];
  const hit = (i: number) => buttons[i] && !padBefore[i];
  const [padX, padY] = stick(pad?.axes[0] ?? 0, pad?.axes[1] ?? 0);
  const push = [padX, padY].map((v) => (Math.abs(v) > 0.5 ? Math.sign(v) : 0));
  const [pushX, pushY] = push.map((v, i) => (v === stickBefore[i] ? 0 : v));
  stickBefore = push;
  // The press that starts the game must not also make the hero jump.
  padUp = !!buttons[PAD.cross] && (padUp || (playing && hit(PAD.cross)));
  if (playing && hit(PAD.options)) {
    setPlaying(false);
    document.exitPointerLock();
    openSettings();
  } else if (settings.open) {
    moveChoice(Number(!!hit(PAD.right)) - Number(!!hit(PAD.left)) || pushX, Number(!!hit(PAD.down)) - Number(!!hit(PAD.up)) || pushY);
    if (hit(PAD.cross)) confirmChoice();
    else if (hit(PAD.circle)) settings.close();
    else if (hit(PAD.options)) start();
  } else if (tutorial.open) {
    const page = Number(!!hit(PAD.right) || !!hit(PAD.cross)) - Number(!!hit(PAD.left)) || pushX;
    if (page) tutorial.turn(page);
    else if (hit(PAD.circle)) tutorial.close();
  } else if (shop.open) {
    shop.move(Number(!!hit(PAD.right)) - Number(!!hit(PAD.left)) || pushX, Number(!!hit(PAD.down)) - Number(!!hit(PAD.up)) || pushY);
    if (hit(PAD.l1)) shop.turn(-1);
    else if (hit(PAD.r1)) shop.turn(1);
    else if (hit(PAD.cross)) shop.confirm();
    else if (hit(PAD.circle)) shop.close();
  } else if (profile.open) {
    profile.move(Number(!!hit(PAD.right)) - Number(!!hit(PAD.left)) || pushX, Number(!!hit(PAD.down)) - Number(!!hit(PAD.up)) || pushY);
    if (hit(PAD.cross)) profile.confirm();
    else if (hit(PAD.circle)) profile.close();
  } else if (!playing && hit(PAD.r1)) profile.show();
  else if (!playing && hit(PAD.triangle)) openShop();
  else if (!playing && hit(PAD.square)) tutorial.show();
  else if (!playing && hit(PAD.options)) openSettings();
  else if (!playing && hit(PAD.cross)) start();
  const [touchX, touchY] = stick(...touch.axes), moveX = padX + touchX, moveY = padY + touchY;
  const [lookX, lookY] = stick(pad?.axes[2] ?? 0, pad?.axes[3] ?? 0);
  if (playing) {
    const turn = PAD_TURN * Math.hypot(lookX, lookY) * dt; // finer aim near the centre
    yaw -= lookX * turn;
    pitch = THREE.MathUtils.clamp(pitch - lookY * turn, -1.4, 1.3);
  }

  const moved = sensors.take();
  const tilt = motionMode.value === 'tilt' && hero.state === 'flight' ? sensors.tilt() : null;
  // However the controller is held when fast flight starts counts as level.
  neutral = tilt && (neutral ?? tilt);
  if (playing && motionMode.value === 'aim' && buttons[PAD.r2]) {
    yaw += moved.yaw * GYRO_GAIN;
    pitch = THREE.MathUtils.clamp(pitch + moved.pitch * GYRO_GAIN, -1.4, 1.3);
  } else if (playing && tilt && neutral) {
    const [roll, climb] = stick((tilt.roll - neutral.roll) / FULL_TILT, (tilt.pitch - neutral.pitch) / FULL_TILT);
    yaw -= roll * TILT_TURN * dt;
    pitch = THREE.MathUtils.clamp(pitch + climb * TILT_TURN * dt, -1.4, 1.3);
  }
  // Landing and kill rumbles shake the sensor too.
  const shake = motionMode.value === 'shake' && now > rumbleUntil + 200 ? moved.shake : null;

  input.strafe = THREE.MathUtils.clamp(Number(held('KeyD', 'ArrowRight')) - Number(held('KeyA', 'ArrowLeft')) + moveX, -1, 1);
  input.forward = THREE.MathUtils.clamp(Number(held('KeyW', 'ArrowUp')) - Number(held('KeyS', 'ArrowDown')) - moveY, -1, 1);
  input.up = held('Space') || padUp;
  input.down = held('KeyC') || !!buttons[PAD.l1];
  input.boost = held('ShiftLeft', 'ShiftRight') || !!buttons[PAD.l2];
  input.fire = firing || !!buttons[PAD.r2];
  input.dodge = pressed.has('KeyQ') || hit(PAD.circle) || shake === 'dodge';
  input.slam = pressed.has('KeyF') || hit(PAD.square) || shake === 'slam';
  input.missiles = pressed.has('KeyR') || !!hit(PAD.r1);
  input.toggleFlight = pressed.has('KeyE') || hit(PAD.triangle);
  input.chestBeam = pressed.has('Digit1') || !!hit(PAD.left);
  input.handBeam = pressed.has('Digit2') || !!hit(PAD.right);
  if (playing) padThunder = latch(storm && !!buttons[PAD.l3], hero.thunder?.charge === 1, dt);
  input.thunder = held('Digit3') || padThunder;
  input.toggleSuit = pressed.has('KeyV') || !!hit(PAD.r3);
  act = pressed.has('KeyT') || !!hit(PAD.up);
  if (pressed.has('KeyM') || hit(PAD.down)) { const all = guides(); guide = all[(all.indexOf(guide) + 1) % all.length]; }
  padLog.update(navigator.getGamepads(), pad, thunderStatus());
  padBefore = buttons;
  pressed.clear();
}

/** Shots and hard landings send people running; explosions do it by themselves. */
function frighten() {
  if (hero.landed > 14) world.scare?.(hero.position, 22);
  if (!hero.fired) return;
  world.scare?.(hero.position, 20);
  const hit = world.raycast(shoulder, aim, 320);
  if (hit) world.scare?.(hit.point, 14);
}

let rumbleUntil = 0;
let killsFelt = combat.destroyed;

const chest = new THREE.Vector3();
let dronesPaid = combat.destroyed, foesPaid = 0, gained = 0, gainTime = 0;
/** Pays for what happened in this frame. */
function payCoins(dt: number) {
  let won = coins.update(dt, chest.copy(hero.position).setY(hero.position.y + 1)) * PAY.coin;
  won += (combat.destroyed - dronesPaid) * PAY.drone + (missions.kills - foesPaid) * PAY.foe;
  dronesPaid = combat.destroyed;
  foesPaid = missions.kills;
  for (const { kind, first } of missions.won) {
    const pay = missionPay(kind, first, level.name);
    won += pay;
    missions.notice += ` Você ganhou ${pay} moedas.`;
    if (kind === special) {
      fireworks?.finale(20);
      if (partyPrize && awardParty(wallet)) missions.notice += ` E a insígnia “${badgeOf(partyPrize).name}”: pegue na loja, de graça!`;
      if (guide === 'party') guide = campaign.step ? 'story' : 'near';
    }
    const step = campaign.win(kind);
    if (step) changeCity();
    if (step) guide = 'story'; // also when the player had put the story aside
    if (step === 'chapter') {
      if (kind === 'cuca') nightfall.start(6); // she lets go of the last minute of the day
      won += PAY.chapter;
      missions.notice += ` E mais ${PAY.chapter} por completar o capítulo!`;
      if (awardBadges(wallet, stepsWon()).length) missions.notice += ' Temporada completa: sua insígnia está na loja, de graça!';
    }
  }
  missions.won.length = 0;
  gainTime -= dt;
  if (gainTime <= 0) gained = 0;
  if (!won) return;
  wallet.earn(won);
  gained += won; // a row of coins adds up in one number
  gainTime = 1.6;
}
function rumble(now: number) {
  // A new effect replaces the current one, so shots wait for a landing or kill to finish.
  const kills = combat.destroyed + missions.kills, killed = kills > killsFelt;
  killsFelt = kills;
  if (!hero.landed && !killed && (!hero.fired || now < rumbleUntil)) return;
  const strength = Math.min(1, 0.2 + hero.landed / 40);
  const effect = hero.landed
    ? { duration: 120 + 230 * strength, strongMagnitude: strength, weakMagnitude: strength * 0.5 }
    : killed ? { duration: 250, strongMagnitude: 0.8, weakMagnitude: 0.6 }
    : { duration: 60, strongMagnitude: 0.15, weakMagnitude: 0.5 };
  if (hero.landed || killed) rumbleUntil = now + effect.duration;
  findPad()?.vibrationActuator?.playEffect('dual-rumble', effect).catch(() => {});
}

/** Help or hindrance with the sight, depending on the level. */
function swayView(dt: number) {
  const view = { yaw, pitch };
  if (input.fire || hero.beams.active) attract(view, shoulder, [...combat.foes, ...combat.drones], dt);
  if (hero.fired) { view.yaw += (Math.random() - 0.5) * level.recoil; view.pitch += level.recoil; }
  yaw = view.yaw;
  pitch = THREE.MathUtils.clamp(view.pitch, -1.4, 1.3);
}

const aim = new THREE.Vector3();
const pivot = new THREE.Vector3().copy(hero.position);
const back = new THREE.Vector3();
const shoulder = new THREE.Vector3();
let distance = 7;
let spin = 0;
/** In the shop the camera goes around the hero, who stands in the part of the screen the panel leaves free. */
function showHero(dt: number) {
  spin += dt;
  // Emblems and trails are on his back.
  const side = shop.shelf === 'emblem' || shop.shelf === 'trail' ? 0.45 : Math.PI + 0.5, turn = hero.object.rotation.y + side + Math.sin(spin * 0.5) * 0.7;
  back.set(Math.sin(turn), 0.12, Math.cos(turn)).normalize();
  pivot.copy(hero.position).setY(hero.position.y + 1.15);
  // The companion flies at his left, so the view opens to that side.
  const far = shop.shelf === 'object' ? 4.8 : 4, yawNow = hero.object.rotation.y;
  if (shop.shelf === 'object') pivot.add(chest.set(-Math.cos(yawNow) * 0.45, 0.15, Math.sin(yawNow) * 0.45));
  const hit = world.raycast(pivot, back, far + 0.4), away = Math.max(1.6, Math.min(far, (hit?.distance ?? Infinity) - 0.4));
  camera.position.copy(pivot).addScaledVector(back, away);
  camera.lookAt(pivot);
  camera.fov = 50;
  camera.updateProjectionMatrix();
  const tall = innerHeight > innerWidth, reach = Math.tan(THREE.MathUtils.degToRad(25)) * away;
  if (tall) camera.translateY(-reach * 0.55);
  else camera.translateX(-reach * camera.aspect * Math.min(0.56, 600 / innerWidth));
  // Moving aside may have put a car or a post in the way.
  const view = back.subVectors(camera.position, pivot), clear = view.length(), wall = world.raycast(pivot, view.divideScalar(clear), clear + 0.3);
  if (wall) camera.position.copy(pivot).addScaledVector(view, Math.max(1.2, wall.distance - 0.3));
}
/** The presentation video (video/capturar.mjs) places its own cameras through this; the game never sets it. */
const director: { shot?: (camera: THREE.PerspectiveCamera, yaw: number, pitch: number) => void } = {};
function updateCamera(dt: number) {
  if (shop.open) return showHero(dt);
  const speed = hero.velocity.length();
  const fast = THREE.MathUtils.clamp((speed - 15) / 60, 0, 1);
  pivot.x = hero.position.x;
  pivot.z = hero.position.z;
  // Only height is smoothed, so steps and landings do not jolt the view.
  pivot.y += (hero.position.y - pivot.y) * (1 - Math.exp(-(18 + speed) * dt));
  back.copy(aim).negate();
  shoulder.set(Math.cos(yaw) * 0.7, 1.9, -Math.sin(yaw) * 0.7).add(pivot);
  const hit = world.raycast(shoulder, back, 11);
  const target = Math.min(6.5 + fast * 3.5, hit ? Math.max(hit.distance - 0.4, 0.8) : Infinity);
  distance = target < distance ? target : distance + (target - distance) * (1 - Math.exp(-4 * dt));
  camera.position.copy(shoulder).addScaledVector(back, distance);
  const shake = hero.shake * hero.shake * 0.35;
  camera.position.x += (Math.random() - 0.5) * shake;
  camera.position.y += (Math.random() - 0.5) * shake;
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
  const fov = 62 + fast * 20;
  if (Math.abs(fov - camera.fov) > 0.05) {
    camera.fov += (fov - camera.fov) * (1 - Math.exp(-5 * dt));
    camera.updateProjectionMatrix();
  }
  director.shot?.(camera, yaw, pitch);
}

const stateNames = { ground: 'Solo', jump: 'No ar', hover: 'Pairando', flight: 'Voo', slam: 'Mergulho', swim: 'Nadando' };
let frames = 0;
let elapsed = 0;
function updateHud(rawDt: number) {
  frames++;
  elapsed += rawDt;
  if (elapsed < 0.1) return;
  $('speed').textContent = String(Math.round(hero.velocity.length() * 3.6));
  // Under water the altimeter shows how deep the head is.
  $('altitude').textContent = hero.wet > 2 ? `${(hero.wet - 1.9).toFixed(1)} m de fundo` : `${Math.max(0, Math.round(hero.position.y))} m`;
  $('state').textContent = hero.wet > 2 ? 'Submerso' : hero.suited || hero.state === 'swim' ? stateNames[hero.state] : 'Sem armadura';
  $('missiles').textContent = combat.ready < 1 ? 'Recarregando' : combat.locked.length ? `${combat.locked.length} na mira` : 'Prontos';
  $('reload').style.transform = `scaleX(${combat.ready})`;
  $('drones').textContent = String(combat.destroyed);
  $('coins').textContent = wallet.coins.toLocaleString('pt-BR');
  $('gain').textContent = gained ? `+${gained}` : '';
  for (const kind of ['chest', 'hands'] as BeamKind[]) {
    const charge = hero.beams.charge[kind];
    $(kind).textContent = hero.beams.active === kind ? 'Disparando' : charge < 1 ? `${Math.ceil((1 - charge) * hero.beams.reload[kind])} s` : 'Pronto';
    $(`${kind}-charge`).style.transform = `scaleX(${charge})`;
  }
  if (byTouch) {
    // The weapon rows are hidden on a phone: their keys show the charge instead.
    $('key-missiles').style.setProperty('--charge', String(storm ? 0 : combat.ready));
    $('key-chest').style.setProperty('--charge', String(hero.beams.charge.chest));
    $('key-hands').style.setProperty('--charge', String(hero.beams.charge.hands));
    $('key-thunder').style.setProperty('--charge', String(hero.thunder?.charge ?? 0));
  }
  if (hero.thunder) {
    const { charge } = hero.thunder;
    $('thunder').textContent = charge >= 1 ? (padThunder ? 'Aperte de novo!' : 'Solte!') : charge > 0 ? `Carregando ${Math.floor(charge * 100)}%` : 'Pronto';
    $('thunder-charge').style.transform = `scaleX(${charge})`;
  }
}

const text = (id: string, value: string) => { if ($(id).textContent !== value) $(id).textContent = value; };
const mark = new THREE.Vector3();
let quest: THREE.Vector3 | null = null; // where the campaign goes on, for the minimap
function updateMissionHud() {
  const { active, offer } = missions;
  $('mission').hidden = !active;
  if (active) {
    text('mission-name', KINDS[active].name);
    text('objective', missions.objective);
    $('shield-row').hidden = !KINDS[active].fight;
    $('shield').style.transform = `scaleX(${missions.shield})`;
    $('boss-row').hidden = missions.boss === null;
    $('boss').style.transform = `scaleX(${missions.boss ?? 0})`;
  }
  const telling = !active && !nightfall.coming && guide === 'story' && !!(campaign.step || campaign.line);
  $('story').hidden = !telling;
  if (telling) {
    text('story-title', campaign.title);
    text('story-goal', campaign.goal);
    text('story-speaker', campaign.speaker);
    text('story-line', campaign.line);
    $('story-talk').hidden = !campaign.line;
  }
  text('notice', offer ? `${KINDS[offer.kind].name}: ${isVillain(offer.kind) ? 'aceita o duelo?' : `${KINDS[offer.kind].brief}.`} ${byTouch ? 'Toque em Missão' : 'Aperte T ou a seta para cima'} para começar.` : missions.notice);
  text('missions-done', String(missions.done));
  text('villains-done', `${missions.roster.filter((v) => missions.beaten.has(v)).length} de ${missions.roster.length}`);
  if (missions.done !== saved.missions || combat.destroyed !== saved.drones) {
    saved.missions = missions.done;
    saved.drones = combat.destroyed;
    saved.villains = [...missions.beaten];
    saved[story] = campaign.done;
    saveProgress(saved);
  }
  $('hurt').style.opacity = String(missions.hit * 0.8);

  let to = missions.target, label = '';
  quest = null;
  if (!active && guide !== 'off' && !offer) {
    const step = guide === 'story' && campaign.step;
    const kind = guide === 'party' ? special : step && step.kind, near = (kind ? missions.beacons.filter((b) => b.kind === kind) : missions.beacons).reduce((a, b) => (a.position.distanceTo(hero.position) < b.position.distanceTo(hero.position) ? a : b));
    to = near.position;
    label = KINDS[near.kind].name;
    if (kind) quest = near.position;
  }
  $('marker').hidden = !to || !playing;
  if (!to) return;
  mark.copy(to);
  if (!active) mark.y += 4;
  mark.applyMatrix4(camera.matrixWorldInverse);
  const behind = mark.z > 0;
  mark.applyMatrix4(camera.projectionMatrix);
  let x = behind ? -mark.x : mark.x, y = behind ? -mark.y : mark.y;
  // Off screen, the marker waits at the edge on the side to turn to.
  const out = Math.max(Math.abs(x) / 0.88, Math.abs(y) / 0.8);
  if (behind || out > 1) { x /= out || 1; y /= out || 1; }
  $('marker').style.transform = `translate(${(x * 0.5 + 0.5) * innerWidth}px, ${(0.5 - y * 0.5) * innerHeight}px) translate(-50%, -50%)`;
  text('marker-label', `${label} ${Math.round(to.distanceTo(hero.position))} m`.trim());
}

let greeted = false;
/** Fireworks, and the count to midnight. The clock is that of the player's device. */
function celebrate(dt: number) {
  kites?.update(dt, hero.position, missions.kite, missions.caught);
  if (!fireworks) return;
  for (const at of missions.lit) fireworks.salute(at);
  missions.lit.length = 0;
  const now = new Date(), { label, count } = partyClock(now), fresh = showing(now);
  if (fresh && !greeted) { greeted = true; fireworks.finale(SHOW); }
  fireworks.update(dt, hero.position);
  text('event', label);
  const big = count ? String(count) : fresh && now.getSeconds() < 12 ? label : '';
  $('party-count').hidden = !big || !playing;
  $('party-count').classList.toggle('year', !count);
  text('party-count', big);
}

let fpsTime = 0;
let fpsFrames = 0;
/** Lowers the resolution, and then the graphics level, when the machine cannot keep up. */
function adaptQuality(rawDt: number) {
  fpsTime += rawDt;
  fpsFrames++;
  if (fpsTime < 1) return;
  const fps = fpsFrames / fpsTime;
  if (watch.sample(fps)) applyQuality();
  $('fps').textContent = `${Math.round(fps)} fps · ${QUALITY_NAMES[watch.name]}`;
  fpsTime = fpsFrames = 0;
}

let last = performance.now();
let warmUp = 3; // frames drawn behind the cover, so the first one of the game does not stall
renderer.setAnimationLoop((now: number) => {
  const rawDt = Math.max(0, (now - last) / 1000);
  last = now;
  const dt = Math.min(rawDt, 0.05);
  readInput(dt, now);
  if ($('cover').checkVisibility() && warmUp-- <= 0) return; // nothing of the game shows
  if (playing) nightfall.update(dt);
  const live = playing && !nightfall.on;
  if (live) swayView(dt);
  aim.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  if (live) {
    hero.update(dt, input, aim, combat.world);
    combat.update(dt, input.missiles && hero.suited && !storm, aim);
    missions.update(dt, act);
    payCoins(dt);
    if (!missions.active && guide === 'story' && !nightfall.coming) campaign.update(dt);
    frighten();
    rumble(now);
  }
  if (playing || shop.open) outfit.update(dt);
  world.update(dt, hero.position);
  celebrate(dt);
  updateCamera(dt);
  world.view?.(camera);
  const sunk = camera.position.y < (world.water?.(camera.position.x, camera.position.z) ?? -Infinity) ? 1 : 0;
  post.under.value += (sunk - post.under.value) * (1 - Math.exp(-14 * rawDt));
  updateHud(rawDt);
  updateMissionHud();
  minimap.update(hero.position, yaw, missions.beacons, missions.active, missions.target ?? quest, coins.rows.filter((row) => row.coins.length).map((row) => row.centre));
  if (rawDt < 0.5) adaptQuality(rawDt);
  post.render(now);
});

if (import.meta.env.DEV) Object.assign(window, { game: { post, sensors, get watch() { return watch; }, hero, world, combat, missions, campaign, nightfall, wallet, outfit, coins, fireworks, kites, shop, profile, renderer, camera, scene, director, look(toYaw: number, toPitch: number) { yaw = toYaw; pitch = toPitch; } } });
