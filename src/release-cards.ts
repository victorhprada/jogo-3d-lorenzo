// The living cards of the release page. Each one plays with something real of the game: its map, its radio, its prices.
import * as THREE from 'three';
import { LEVELS, type LevelName } from './difficulty.ts';
import { drawCity } from './minimap.ts';
import { CAMPAIGNS } from './missions/campaign.ts';
import { isVillain, KINDS, PARTY, type Kind } from './missions/missions.ts';
import { CATALOG, itemOf, type ItemId } from './shop/catalog.ts';
import { picture } from './shop/picture.ts';
import { createWallet, missionPay } from './shop/wallet.ts';
import { calm, choices, startThemes, theme, whileSeen, type Theme } from './release-base.ts';

const $ = (id: string) => document.getElementById(id)!;
export const css = (color: number) => `#${color.toString(16).padStart(6, '0')}`;
export const coins = (n: number) => `${n.toLocaleString('pt-BR')} ${n === 1 ? 'moeda' : 'moedas'}`;


// --- The island, seen from above during the mission "Volta à Ilha". ---
function flight() {
  const canvas = $('map') as HTMLCanvasElement, ctx = canvas.getContext('2d')!, card = $('map-card');
  const detail = 0.5, looks = {
    claro: { water: '#d5e3f3', street: '#ffffff', block: '#e3e6e9', green: '#d3e6d7', promenade: '#eef0f2', line: '#1747ff', flown: '#a9bdff', edge: '#ffffff' },
    escuro: { water: '#13202f', street: '#3d444a', block: '#23272b', green: '#234031', promenade: '#2e3438', line: '#6d8aff', flown: '#3a4a8c', edge: '#191b1d' },
  };
  const cities: Partial<Record<Theme, HTMLCanvasElement>> = {};
  // Eight beacons, four on each side, as in the mission.
  const stops = [[-330, -900], [-210, -390], [-420, 130], [-190, 690], [240, 760], [400, 220], [190, -300], [360, -860]].map(([x, z]) => new THREE.Vector3(x, 0, z));
  const route = new THREE.CatmullRomCurve3(stops, true, 'centripetal');
  route.arcLengthDivisions = 800;
  const length = route.getLength(), PACE = 42, line = route.getSpacedPoints(240);
  const at = stops.map((stop) => line.reduce((best, p, i) => (p.distanceTo(stop) < line[best].distanceTo(stop) ? i : best), 0) / 240);
  let done = 0.04, wide = 0, goal = 0, next = -1;
  const p = new THREE.Vector3(), ahead = new THREE.Vector3();
  const draw = (dt: number) => {
    const ratio = Math.min(devicePixelRatio, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w) return;
    const look = looks[theme()], city = (cities[theme()] ??= drawCity(look, detail));
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); }
    if (!calm) done = (done + (PACE * dt) / length) % 1;
    wide = calm ? goal : wide + (goal - wide) * (1 - Math.exp(-7 * dt));
    route.getPointAt(done, p);
    route.getTangentAt(done, ahead);
    const scale = THREE.MathUtils.lerp(0.42, h / 2500, wide), left = Math.min(150, w * 0.4);
    const x = THREE.MathUtils.lerp(p.x, 0, wide), z = THREE.MathUtils.lerp(p.z, 0, wide), cx = left + (w - left) / 2;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = look.water;
    ctx.fillRect(0, 0, w, h);
    ctx.translate(cx, h / 2);
    ctx.scale(scale, scale);
    ctx.translate(-x, -z);
    const side = city.width / detail;
    ctx.drawImage(city, -side / 2, -side / 2, side, side);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = 7 / scale;
    // The pale loop is what was flown; the bright part leads to the next beacons.
    ctx.strokeStyle = look.flown;
    ctx.beginPath();
    for (const q of line) ctx.lineTo(q.x, q.z);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = look.line;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) { const q = route.getPointAt((done + (i / 80) * 0.3) % 1); ctx.lineTo(q.x, q.z); }
    ctx.stroke();
    for (const stop of stops) {
      ctx.beginPath();
      ctx.arc(stop.x, stop.z, 6 / scale, 0, Math.PI * 2);
      ctx.fillStyle = look.edge;
      ctx.fill();
      ctx.lineWidth = 3 / scale;
      ctx.strokeStyle = look.line;
      ctx.stroke();
    }
    ctx.translate(p.x, p.z);
    ctx.scale(1 / scale, 1 / scale);
    ctx.fillStyle = `${look.line}2e`;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(Math.atan2(ahead.x, -ahead.z));
    ctx.beginPath();
    for (const [a, b] of [[0, -14], [11, 12], [0, 6], [-11, 12]]) ctx.lineTo(a, b);
    ctx.closePath();
    ctx.fillStyle = look.line;
    ctx.strokeStyle = look.edge;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fill();

    const gaps = at.map((t) => (t - done + 1) % 1), near = gaps.indexOf(Math.min(...gaps));
    $('map-left').textContent = `${Math.max(10, Math.round((gaps[near] * length) / 10) * 10)} m`;
    if (near === next) return;
    next = near;
    $('map-next').textContent = `Feixe ${near + 1} de ${stops.length}`;
    $('map-after').textContent = `Feixe ${((near + 1) % stops.length) + 1}`;
  };
  whileSeen(card, draw);
  $('map-zoom').onclick = () => {
    goal = 1 - goal;
    $('map-zoom').setAttribute('aria-pressed', String(Boolean(goal)));
    $('map-zoom').textContent = goal ? 'Seguir o herói' : 'Ver a ilha inteira';
  };
}

// --- Nina's radio: the first lines of the campaign, written out as she says them. ---
function radio() {
  const lines = Object.values(CAMPAIGNS)[0].seasons[0].chapters[0].steps.slice(0, 3).flatMap((step) => step.before).map((line) => (typeof line === 'string' ? line : line.text));
  const wave = $('radio-wave'), text = $('radio-text'), play = $('radio-play'), BARS = 44, SPEED = 26;
  wave.innerHTML = Array.from({ length: BARS }, (_, i) => `<i style="height: ${Math.round(18 + 82 * Math.abs(Math.sin(i * 1.7) * Math.sin(i * 0.43 + 1)))}%"></i>`).join('');
  let at = 0, said = 0, talking = false;
  const show = () => {
    const line = lines[at], n = Math.floor(said);
    text.innerHTML = '<span></span><span class="unsaid"></span>';
    text.children[0].textContent = line.slice(0, n);
    text.children[1].textContent = line.slice(n);
    [...wave.children].forEach((bar, i) => bar.classList.toggle('on', i < (n / line.length) * BARS));
    play.classList.toggle('talking', talking);
    play.setAttribute('aria-label', talking ? 'Pausar a mensagem' : 'Ouvir a próxima mensagem em texto');
    $('radio-count').textContent = `${at + 1} de ${lines.length}`;
  };
  said = lines[0].length;
  show();
  [...wave.children].forEach((bar) => bar.classList.remove('on'));
  let fresh = true;
  play.onclick = () => {
    if (!talking && said >= lines[at].length) {
      if (!fresh) at = (at + 1) % lines.length;
      said = calm ? lines[at].length : 0;
    }
    fresh = false;
    talking = !talking && said < lines[at].length;
    show();
  };
  whileSeen(play, (dt) => {
    if (!talking) return;
    said = Math.min(lines[at].length, said + SPEED * dt);
    if (said >= lines[at].length) talking = false;
    show();
  });
}

// --- Miragem: the page gives only his riddle, never the answer. The reflections blink, the real one does not. ---
/** On the page of the characters. */
export function mirage() {
  const row = $('faces'), says = $('mirage-says'), again = $('mirage-again');
  row.innerHTML = Array.from({ length: 5 }, (_, i) => `<button type="button" class="face" aria-label="Miragem número ${i + 1}"><i><b></b></i><i><b></b></i></button>`).join('');
  const faces = [...row.children] as HTMLButtonElement[];
  let real = 0, waits: number[] = [], over = false;
  const start = () => {
    real = Math.floor(Math.random() * faces.length);
    waits = faces.map(() => 0.6 + Math.random() * 1.8);
    over = false;
    again.hidden = true;
    says.textContent = `Só um é o verdadeiro. A dica é a charada dele: “${KINDS.miragem.brief}.”`;
    for (const face of faces) { face.className = 'face'; face.disabled = false; }
  };
  faces.forEach((face, i) => {
    face.onclick = () => {
      if (over) return;
      if (i !== real) {
        face.classList.add('gone');
        face.disabled = true;
        says.textContent = `Era só um reflexo! “${KINDS.miragem.brief}.”`;
        return;
      }
      over = true;
      faces.forEach((other, j) => { other.classList.add(j === real ? 'found' : 'gone'); other.disabled = true; });
      says.textContent = 'O Miragem foi desmascarado!';
      again.hidden = false;
    };
  });
  again.onclick = start;
  start();
  whileSeen(row, (dt) => {
    if (over) return;
    faces.forEach((face, i) => {
      if (i === real || (waits[i] -= dt) > 0) return;
      waits[i] = 1.3 + Math.random() * 2;
      face.classList.add('blink');
      setTimeout(() => face.classList.remove('blink'), 170);
    });
  });
  addEventListener('pointermove', (e) => {
    for (const face of faces) {
      const box = face.getBoundingClientRect(), x = e.clientX - box.x - box.width / 2, y = e.clientY - box.y - box.height / 2, far = Math.max(60, Math.hypot(x, y));
      face.style.setProperty('--x', `${(x / far) * 9}px`);
      face.style.setProperty('--y', `${(y / far) * 9}px`);
    }
  }, { passive: true });
}

// --- What each mission pays, on each level. ---
function pay() {
  const kinds = (Object.keys(KINDS) as Kind[]).filter((kind) => !isVillain(kind) && !Object.values(PARTY).includes(kind)), names: Record<LevelName, string> = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };
  const most = Math.max(...kinds.map((kind) => missionPay(kind, false, 'dificil')));
  let kind: Kind = kinds[0], level: LevelName = 'medio';
  const list = $('missions');
  list.innerHTML = kinds.map((k) => `<li><button type="button" data-kind="${k}"><span><b>${KINDS[k].name}</b><small>${KINDS[k].brief}${/[.…?!]$/.test(KINDS[k].brief) ? "" : "."}</small></span><em></em><i></i></button></li>`).join('');
  const rows = [...list.querySelectorAll<HTMLElement>('button')];
  const dots = $('pay-dots'); // one for each coin
  dots.innerHTML = Array.from({ length: most }, (_, i) => `<i style="--n: ${i}"></i>`).join('');
  const show = () => {
    [...dots.children].forEach((dot, i) => dot.classList.toggle('on', i < missionPay(kind, false, level)));
    for (const row of rows) {
      const k = row.dataset.kind as Kind, worth = missionPay(k, false, level);
      row.setAttribute('aria-pressed', String(k === kind));
      row.style.setProperty('--part', String(worth / most));
      row.querySelector('em')!.textContent = String(worth);
    }
    $('pay-now').textContent = coins(missionPay(kind, false, level));
    $('pay-name').textContent = `${KINDS[kind].name}, no ${names[level]}`;
  };
  for (const row of rows) row.onclick = () => { kind = row.dataset.kind as Kind; show(); };
  choices($('pay-level'), (Object.keys(LEVELS) as LevelName[]).map((l) => [l, names[l]]), (l) => { level = l as LevelName; show(); })(level);
  show();
}

// --- The coins saved in this browser, and the cheapest thing still to buy. ---
function savings() {
  const wallet = createWallet(), wish = (Object.keys(CATALOG) as ItemId[]).filter((id) => itemOf(id).shelf !== 'badge' && !wallet.owns(id)).sort((a, b) => itemOf(a).price - itemOf(b).price);
  const id = wish.find((item) => itemOf(item).price > wallet.coins) ?? wish[0];
  $('purse').textContent = coins(wallet.coins);
  if (!id) {
    $('ring').style.setProperty('--part', '1');
    $('ring-text').textContent = '100%';
    $('wish').textContent = 'Você já tem tudo o que a loja vende.';
    return;
  }
  const { name, price } = itemOf(id), part = Math.min(1, wallet.coins / price), left = price - wallet.coins;
  $('ring').style.setProperty('--part', String(part));
  $('ring-text').textContent = `${Math.floor(part * 100)}%`;
  $('wish-picture').innerHTML = picture(itemOf(id));
  $('wish').textContent = left > 0 ? `${left === 1 ? 'Falta' : 'Faltam'} ${coins(left)} para ${name}.` : `Já dá para comprar ${name}.`;
}

// --- Without internet: turning it off changes nothing for the game. ---
function connection() {
  const wifi = $('wifi');
  wifi.onclick = () => {
    const on = wifi.getAttribute('aria-pressed') !== 'true';
    wifi.setAttribute('aria-pressed', String(on));
    $('wifi-title').textContent = on ? 'Com internet' : 'Sem internet';
    $('wifi-text').textContent = on ? 'O jogo se guarda no aparelho enquanto você joga.' : 'O jogo abre do mesmo jeito, com moedas, itens e capítulos.';
  };
}





export function startCards() {
  for (const card of [startThemes, flight, radio, pay, savings, connection]) card();
}
