// Release page: the cast in 3D and the missions, with the names and texts the game itself uses.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Input, World } from './contracts.ts';
import { CARCARA, ESTRONDO, loadArmour } from './hero/blender-armour.ts';
import { createHero } from './hero/hero.ts';
import { createStorm } from './hero/storm.ts';
import { CAMPAIGNS, SEASON_LENGTH } from './missions/campaign.ts';
import { KINDS } from './missions/missions.ts';
import { calm, choices, coins, css, startCards } from './release-cards.ts';
import { CATALOG, itemOf, itemsOn, SHELVES, type ItemId, type Shelf } from './shop/catalog.ts';
import { createOutfit } from './shop/outfit.ts';
import { picture } from './shop/picture.ts';
import { PAY, type Look } from './shop/wallet.ts';
import { createSkin } from './missions/skin.ts';
import { createBody, VILLAINS } from './missions/villain-body.ts';
import type { Villain } from './missions/villain-body.ts';

const $ = (id: string) => document.getElementById(id)!;

const HEROES = {
  carcara: { name: 'Carcará', text: 'Soldado de armadura pesada, vermelha e preta, com reator azul no peito. Voa, dispara, lança mísseis e tem o raio do peito e os lasers das mãos.',
    story: 'Ninguém em Porto Áureo sabe quem veste a armadura. Por baixo dela há uma pessoa comum, de camiseta e calça, que um dia viu as primeiras naves no céu da ilha e decidiu não ficar só olhando. Desde então, quando o reator azul acende, a cidade sabe que o Carcará está no ar.' },
  estrondo: { name: 'Estrondo', text: 'Deus do trovão de armadura azul-petróleo e cobre. Golpeia e arremessa o Racha-Céu, lança raios e chama a tempestade.',
    story: 'Guardião de Asgard, Estrondo aprendeu a chamar a tempestade antes de aprender a andar. Quando o portal se abriu sobre Porto Áureo, ele atravessou com o Racha-Céu na mão para lutar ao lado do Carcará. O martelo Trovoada fica guardado: só sai quando a luta pede o golpe supremo.' },
};
/** A short tale for each villain, read on this page only. */
const STORIES: Record<Villain, string> = {
  ferrugem: 'Era uma máquina do porto, feita para amassar sucata. Esquecida num galpão, a fornalha nas costas dela nunca apagou, e um dia a máquina acordou sozinha, enferrujada e furiosa. Agora o Ferrugem quer transformar a cidade inteira em sucata.',
  vespeira: 'A Vespeira se coroou rainha dos Ferrões, as naves que zumbem sobre a ilha, e trata Porto Áureo como a colmeia dela. Rápida e vaidosa, jura que ninguém escapa do seu ferrão. Só que cada mergulho errado a deixa tonta por alguns segundos.',
  miragem: 'O Miragem foi o maior ilusionista dos palcos de Porto Áureo, até o dia em que a plateia descobriu os truques dele. Trocou o teatro pelos telhados e agora se esconde entre reflexos de si mesmo. Dizem que os reflexos piscam, e o verdadeiro não.',
  eclipse: 'O Barão Eclipse não suporta a luz. De armadura forjada e capa escura, veio apagar o sol de Porto Áureo para governar a ilha no escuro. Três núcleos alimentam o escudo dele: enquanto brilharem, nada o atinge.',
  noel: 'Este Noel cansou de entregar presente de graça. De óculos escuros e corrente de ouro, ele só aparece em dezembro, quando a neve cobre os dois mundos, e sai distribuindo pacotes que explodem. No dia 1º de janeiro some sem deixar rastro, e só volta no Natal seguinte.',
};
const CAST = [
  ...Object.entries(HEROES).map(([id, hero]) => ({ id, role: 'Herói', color: 0xffb547, ...hero })),
  ...VILLAINS.map((id) => ({ id, role: id === 'noel' ? 'Vilão do especial de Natal' : 'Vilão', color: KINDS[id].color, name: KINDS[id].name, story: STORIES[id], text: `Como vencer: ${KINDS[id].brief}.` })),
];

startCards();

// --- The campaign: the chapters come from the game, and those still to come keep their place in the season. ---
$('chapter-pay').textContent = coins(PAY.chapter);
const worlds = Object.values(CAMPAIGNS);
function tell(place: string) {
  const { seasons } = worlds.find((w) => w.place === place)!;
  $('seasons').innerHTML = (seasons.length ? seasons : [{ name: 'Este mundo vai ter a sua própria história, com outros perigos', chapters: [] }]).map(({ name, chapters }, s) => `<h3 style="margin: 32px 0 0">${seasons.length ? `Temporada ${s + 1}: ` : ''}${name}</h3><ol class="chapters">${Array.from({ length: SEASON_LENGTH }, (_, i) => {
    const chapter = chapters[i], number = `<span class="soft">Capítulo ${i + 1}</span>`;
    if (!chapter) return `<li class="card soon">${number}<h3>Em breve</h3></li>`;
    const villain = KINDS[chapter.villain], who = villain.name.split(',')[0];
    return `<li class="card" style="--cor: ${css(villain.color)}">${number}<h3>${chapter.name}</h3><p class="soft">${chapter.about}</p><div class="steps-line" role="img" aria-label="${chapter.steps.length} missões">${'<i></i>'.repeat(chapter.steps.length)}</div><p class="soft">${chapter.steps.length} missões até <a class="link" href="#personagens" data-ver="${chapter.villain}">${who}</a></p></li>`;
  }).join('')}</ol>`).join('');
}
choices($('worlds'), worlds.map(({ place }) => [place, place]), tell)(worlds[0].place);
tell(worlds[0].place);

// --- The stage: one scene per character, made when first picked. ---
const stage = $('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
stage.prepend(renderer.domElement);
const environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

/** front: the side the character faces, +1 for +Z. Villains and heroes leave Blender turned opposite ways. */
function room(front: number) {
  const scene = new THREE.Scene();
  scene.environment = environment;
  scene.environmentIntensity = 0.7;
  const sun = new THREE.DirectionalLight(0xffd2a0, 4), rim = new THREE.DirectionalLight(0x9fc4ff, 4);
  sun.position.set(-4, 6, 7 * front);
  rim.position.set(6, 4, -7 * front);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 64).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.28 })); // only the shadow: the page is the floor
  floor.receiveShadow = true;
  scene.add(sun, rim, floor);
  return scene;
}

const up = new THREE.Vector3(0, 1, 0), aim = new THREE.Vector3(0, 0, -1);
const world: World = {
  spawn: new THREE.Vector3(),
  groundHeight: () => 0,
  collide: () => null,
  raycast: (origin, dir, max) => {
    const distance = dir.y < 0 ? -origin.y / dir.y : Infinity;
    return distance <= max ? { distance, point: origin.clone().addScaledVector(dir, distance), normal: up } : null;
  },
  update() {},
};
const input: Input = {
  strafe: 0, forward: 0, up: false, down: false, boost: false,
  fire: false, dodge: false, slam: false, missiles: false, toggleFlight: false, chestBeam: false, handBeam: false, thunder: false, toggleSuit: false,
};

interface Show { scene: THREE.Scene; front: number; tick(dt: number): void; /** Heroes only: tries on things of the shop. */ wear?(look: Look): void }
async function open(id: string): Promise<Show> {
  if (id in HEROES) {
    const scene = room(-1), storm = id === 'estrondo';
    const hero = (storm ? createStorm : createHero)(scene, undefined, await loadArmour(storm ? ESTRONDO : CARCARA));
    const outfit = createOutfit(scene, hero);
    return { scene, front: -1, wear: outfit.wear, tick: (dt) => { hero.update(dt, input, aim, world); outfit.update(dt); } };
  }
  const name = VILLAINS.find((v) => v === id)!, scene = room(1), body = createBody(name, 1, createSkin(name));
  body.object.visible = true;
  scene.add(body.object);
  return { scene, front: 1, tick: (dt) => body.pose('idle', dt) };
}

const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100), controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.1, 0);
controls.enableZoom = controls.enablePan = false; // the wheel scrolls the page
controls.autoRotate = !calm;
controls.autoRotateSpeed = 1.5;
controls.maxPolarAngle = Math.PI / 2;

const shows = new Map<string, Promise<Show>>();
let showing: Show | null = null, picked = '', model = 'carcara'; // the hero who tries things on
let look: Look = {};
async function select(id: string) {
  const who = CAST.find((c) => c.id === id) ?? CAST[0];
  picked = who.id;
  if (picked in HEROES) model = picked;
  pressCast(picked);
  $('who-role').textContent = who.role;
  $('who-name').textContent = who.name;
  $('who-story').textContent = who.story;
  $('who-text').textContent = who.text;
  $('who-role').style.setProperty('--cor', css(who.color));
  if (!shows.has(picked)) shows.set(picked, open(picked));
  stage.dataset.estado = 'carregando';
  const show = await shows.get(picked)!.catch((error) => { console.error(`Modelo ${who.id}:`, error); return null; });
  if (picked !== who.id) return; // another one was picked meanwhile
  stage.dataset.estado = show ? 'pronto' : 'erro';
  if (!show) return;
  showing = show;
  show.wear?.(look);
  camera.position.set(1.6 * show.front, 1.5, 6.4 * show.front);
}
const pressCast = choices($('cast'), CAST.map(({ id, name }) => [id, name.split(',')[0]]), select);
document.addEventListener('click', (e) => {
  const link = (e.target as Element).closest<HTMLElement>('[data-ver]');
  if (link) select(link.dataset.ver!);
});

// --- The shop: prices and pay come from the game, and the goods can be tried on by the hero above. ---
$('pay').innerHTML = [
  ['Pegar uma moeda pelo caminho', coins(PAY.coin)],
  ['Derrubar um drone', coins(PAY.drone)],
  ['Derrubar um inimigo de missão', coins(PAY.foe)],
  ['Vencer um vilão', coins(PAY.villain)],
  ['Vencer um vilão pela primeira vez', `mais ${coins(PAY.firstTime)}`],
].map(([what, value]) => `<tr><th scope="row">${what}</th><td>${value}</td></tr>`).join('');
const more = (factor: number) => `${Math.round((factor - 1) * 100)}%`;
$('pay-more').textContent = `Missões e vilões pagam ${more(PAY.level.medio)} a mais no Médio e ${more(PAY.level.dificil)} a mais no Difícil.`;
$('item-count').textContent = String(Object.keys(CATALOG).length);
/** Pale drawings, lost on a light card. */
const PALE: ItemId[] = ['emblema-carcara', 'objeto-drone'];
const dress = () => { for (const b of $('goods').querySelectorAll<HTMLElement>('[data-item]')) b.setAttribute('aria-pressed', String(Object.values(look).includes(b.dataset.item as ItemId))); };
function browse(shelf: string) {
  $('goods-about').textContent = shelf === 'trail' ? 'Riscos coloridos do voo rápido. Para ver, só jogando.' : 'Toque em um item para o herói experimentar em 3D. Toque de novo para tirar.';
  $('goods').innerHTML = itemsOn(shelf as Shelf).map((id) => {
    const { name, price } = itemOf(id), inside = `${picture(itemOf(id))}<b>${name}</b><span>${coins(price)}</span>`;
    return `<li>${shelf === 'trail' ? `<div>${inside}</div>` : `<button type="button" data-item="${id}"${PALE.includes(id) ? ' data-dark' : ''}>${inside}</button>`}</li>`;
  }).join('');
  dress();
}
choices($('shelves'), Object.entries(SHELVES), browse)('skin');
browse('skin');
function tryOn(next: Look) {
  look = next;
  dress();
  $('undress').hidden = !Object.values(look).some(Boolean);
  select(model);
}
$('goods').onclick = (e) => {
  const button = (e.target as Element).closest<HTMLElement>('[data-item]');
  if (!button) return;
  const id = button.dataset.item as ItemId, { shelf } = itemOf(id), on = look[shelf] !== id;
  tryOn({ ...look, [shelf]: on ? id : undefined });
  if (on) $('viewer').scrollIntoView({ block: 'center' });
};
$('undress').onclick = () => tryOn({});
select(location.hash.slice(1));

let last = performance.now();
renderer.setAnimationLoop((now: number) => {
  const dt = Math.min(Math.max(0, now - last) / 1000, 0.05), { clientWidth: w, clientHeight: h } = stage;
  last = now;
  if (!showing || !w) return;
  if (renderer.domElement.clientWidth !== w || renderer.domElement.clientHeight !== h) {
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  showing.tick(dt);
  controls.update();
  renderer.render(showing.scene, camera);
});
