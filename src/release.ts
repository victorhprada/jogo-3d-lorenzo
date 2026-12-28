// Release page: the cast in 3D and the missions, with the names and texts the game itself uses.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Input, World } from './contracts.ts';
import { CARCARA, ESTRONDO, loadArmour } from './hero/blender-armour.ts';
import { createHero } from './hero/hero.ts';
import { createStorm } from './hero/storm.ts';
import { CAMPAIGNS, SEASON_LENGTH, type WorldName } from './missions/campaign.ts';
import { KINDS } from './missions/missions.ts';
import { calm, choices, theme } from './release-base.ts';
import { coins, css, startCards } from './release-cards.ts';
import { itemOf, SHELVES, type ItemId, type Shelf } from './shop/catalog.ts';
import { badgeOf, dayOf, seasonOf, shownOn, spoken } from './shop/badges.ts';
import { createOutfit } from './shop/outfit.ts';
import { createStage } from './shop/medal-stage.ts';
import { picture } from './shop/picture.ts';
import { PAY, type Look } from './shop/wallet.ts';
import { createSkin } from './missions/skin.ts';
import { createBody, rosterOf, VILLAINS } from './missions/villain-body.ts';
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
  ferrugem: 'Era uma máquina do porto, feita para amassar sucata. Esquecida num galpão, nunca se apagou de verdade, e um dia a máquina acordou sozinha, enferrujada e furiosa. Agora o Ferrugem quer transformar a cidade inteira em sucata.',
  vespeira: 'A Vespeira se coroou rainha dos Ferrões, as naves que zumbem sobre a ilha, e trata Porto Áureo como a colmeia dela. Rápida e vaidosa, jura que ninguém escapa do seu ferrão.',
  miragem: 'O Miragem foi o maior ilusionista dos palcos de Porto Áureo, até o dia em que a plateia descobriu os truques dele. Trocou o teatro pelos telhados e agora se esconde entre reflexos de si mesmo. Nem o espelho dele sabe mais quem é quem.',
  eclipse: 'O Barão Eclipse não suporta a luz. De armadura forjada e capa escura, veio apagar o sol de Porto Áureo para governar a ilha no escuro. Dizem que nada o atinge, e ele faz questão de repetir isso todos os dias.',
  thrym: 'Rei dos gigantes de gelo, dono de montanhas de ouro e muito vaidoso. Thrym só acha que falta uma coisa no seu palácio: uma noiva. Por isso guardou a trombeta de Heimdall e já vestiu a coroa de flores para a festa. Só não perguntem a ele por que ninguém aceitou o convite.',
  thjazi: 'Gigante das montanhas que se veste de águia e acha que tudo o que voa em Asgard pertence a ele. Quis as maçãs que mantêm os deuses jovens, mas não sabia colher. Então levou a dona delas, Iduna, transformada em noz e presa na garra. O ninho dele fica no pico mais gelado que existe, e não é por acaso.',
  loki: 'Loki já foi salmão, égua, velhinha e até mosca. Com meia máscara de cobre e um sorriso de lado, ele diz que nunca mente: só muda de cara. Conhece todos os segredos de Asgard e guarda um que não conta a ninguém. Repare no elo de corrente partido que ele leva no cinto.',
  fenrir: 'Quando era filhote, os deuses tiveram medo do tamanho que o Fenrir poderia ter e o prenderam no escuro. Ele cresceu sozinho, puxando a corrente, até o dia em que ela se partiu com um barulho de trovão. Agora o lobo está solto e furioso. Mas quem ouve o uivo com atenção percebe que ele parece mais triste do que bravo.',
  tenaz: 'Caranguejo-eremita não tem casca própria: pega emprestada a que encontra. O Mestre Tenaz cresceu tanto que concha nenhuma serve, e então descobriu os contêineres do cais. Ranzinza e muito apegado à casa, ele decidiu que o Porto inteiro está alugado, e para ele mesmo. O que ninguém sabe é o que fez um bicho desse tamanho sair do fundo do mar.',
  boto: 'Em noite de festa, ele sai do rio de terno branco, gravata-borboleta e cravo na lapela, e ninguém dança melhor. É gentil com todo mundo, vaidoso como ele só, e não tira o chapéu nem para dormir. Quando pedem para ver o que tem embaixo, ele muda de assunto e puxa outra música. Desta vez, porém, o Boto não veio só pela festa: ele anda olhando demais para o mar.',
  boitata: 'Dizem que, numa noite sem fim, uma cobra enorme comeu tantos olhos de bicho que o corpo dela ficou cheio de luz. Desde então o Boitatá vaga pelos campos e pelas águas, assustando quem põe fogo onde não deve. Ele é mais guardião do que monstro. Só que ninguém perguntou o que ele está guardando em volta do Porto.',
  jormungandr: 'Ela é tão comprida que dá a volta no mundo e segura a própria cauda para não se perder. Dormiu assim por séculos, coberta de coral, com navios antigos presos nas escamas. Até a noite em que ouviu, muito longe, um uivo que ela conhecia. Então soltou a cauda e foi procurar. Onde ela passa, o mar sobe. E ela nem percebe que o mundo é pequeno demais para uma saudade desse tamanho.',
  noel: 'Este Noel cansou de entregar presente de graça. De óculos escuros e corrente de ouro, ele só aparece em dezembro, quando a neve cobre os dois mundos, e sai distribuindo pacotes que explodem. No dia 1º de janeiro some sem deixar rastro, e só volta no Natal seguinte.',
};
const CAST = [
  ...Object.entries(HEROES).map(([id, hero]) => ({ id, role: 'Herói', color: 0xffb547, ...hero })),
  ...VILLAINS.map((id) => ({ id, role: id === 'noel' ? 'Vilão do especial de Natal' : rosterOf(true, false).includes(id) ? 'Vilão' : 'Vilão de Asgard', color: KINDS[id].color, name: KINDS[id].name, story: STORIES[id], text: `Charada: “${KINDS[id].brief}”` })),
];

startCards();

// --- The campaign: the chapters come from the game, and those still to come keep their place in the season. ---
$('chapter-pay').textContent = coins(PAY.chapter);
const worlds = Object.entries(CAMPAIGNS);
function tell(world: string) {
  const { place, seasons } = CAMPAIGNS[world as WorldName];
  $('seasons').innerHTML = seasons.map(({ name, chapters }, s) => `<h3 style="margin: 32px 0 0">Temporada ${s + 1}: ${name}</h3><ol class="chapters">${Array.from({ length: SEASON_LENGTH }, (_, i) => {
    const chapter = chapters[i], number = `<span class="soft">Capítulo ${i + 1}</span>`;
    if (!chapter) return `<li class="card soon">${number}<h3>Em breve</h3></li>`;
    const villain = KINDS[chapter.villain], who = villain.name.split(',')[0];
    return `<li class="card" style="--cor: ${css(villain.color)}">${number}<h3>${chapter.name}</h3><p class="soft">${chapter.about}</p><div class="steps-line" role="img" aria-label="${chapter.steps.length} missões">${'<i></i>'.repeat(chapter.steps.length)}</div><p class="soft">${chapter.steps.length} missões até <a class="link" href="#personagens" data-ver="${chapter.villain}">${who}</a></p></li>`;
  }).join('')}</ol>`).join('');
  $('play-world').textContent = `Jogar em ${place}`;
  $('play-world').setAttribute('href', `/?mundo=${world}`);
}
const pressWorld = choices($('worlds'), worlds.map(([world, { place }]) => [world, place]), tell);
const visit = (world: string) => { pressWorld(world); tell(world); };
visit(worlds[0][0]);
for (const link of document.querySelectorAll<HTMLElement>('[data-mundo]')) link.onclick = () => visit(link.dataset.mundo!);

// --- The stage: one scene per character, made when first picked. ---
const stage = $('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
stage.prepend(renderer.domElement);
const environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

const shadow = new THREE.ShadowMaterial(); // only the shadow: the page is the floor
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
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 64).rotateX(-Math.PI / 2), shadow);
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
const deadline = (id: ItemId) => { const { until } = seasonOf(id); return dayOf() <= until ? `Grátis até ${spoken(until)}` : 'Prazo encerrado'; };
// The insignias: the chosen one turns in 3D, as in the profile of the game; the others wait as drawings.
{
  const list = $('medals'), canvas = $('medal-3d') as HTMLCanvasElement, badges = shownOn('badge').filter((id) => !badgeOf(id).party);
  list.innerHTML = badges.map((id) => `<li><button type="button" data-medal="${id}" aria-pressed="false">${picture(itemOf(id))}<b>${itemOf(id).name}</b><span class="soft">${deadline(id)}</span></button></li>`).join('');
  let stage: ReturnType<typeof createStage> | null = null;
  try { stage = createStage(canvas, false, true); } catch { canvas.hidden = true; /* no 3D here: the drawings stay */ }
  const choose = (id: ItemId) => {
    for (const b of list.querySelectorAll<HTMLElement>('[data-medal]')) b.setAttribute('aria-pressed', String(b.dataset.medal === id));
    canvas.setAttribute('aria-label', `Insígnia ${itemOf(id).name} em 3D: arraste para girar`);
    stage?.show(id, true);
  };
  list.addEventListener('click', (e) => { const id = (e.target as HTMLElement).closest<HTMLElement>('[data-medal]')?.dataset.medal; if (id) choose(id as ItemId); });
  choose(badges[0]);
  // It only draws while it is on the screen.
  new IntersectionObserver(([{ isIntersecting }]) => stage?.run(isIntersecting)).observe(canvas);
}
/** Pale drawings, lost on a light card. */
const PALE: ItemId[] = ['emblema-carcara', 'objeto-drone'];
const dress = () => { for (const b of $('goods').querySelectorAll<HTMLElement>('[data-item]')) b.setAttribute('aria-pressed', String(Object.values(look).includes(b.dataset.item as ItemId))); };
function browse(shelf: string) {
  $('goods-about').textContent = shelf === 'trail' ? 'Riscos coloridos do voo rápido. Para ver, só jogando.' : shelf === 'badge' ? `Não se compram: ganha quem termina a temporada no prazo${shownOn('badge').some((id) => badgeOf(id).party) ? ' ou vence a missão da festa' : ''}.` : 'Toque em um item para o herói experimentar em 3D. Toque de novo para tirar.';
  $('goods').innerHTML = shownOn(shelf as Shelf).map((id) => {
    const { name, price } = itemOf(id), inside = `${picture(itemOf(id))}<b>${name}</b><span>${shelf === 'badge' ? deadline(id) : coins(price)}</span>`;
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
  shadow.opacity = theme() === 'escuro' ? 0.6 : 0.28;
  showing.tick(dt);
  controls.update();
  renderer.render(showing.scene, camera);
});
