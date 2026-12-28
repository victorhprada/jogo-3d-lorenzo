// The living cards of the release page. Each one plays with something real of the game: its map, its radio, its prices.
import * as THREE from 'three';
import { NATAL } from './city/layout.ts';
import { LEVELS, type LevelName } from './difficulty.ts';
import { drawCity } from './minimap.ts';
import { CAMPAIGNS, SEASON_LENGTH } from './missions/campaign.ts';
import { isVillain, KINDS, type Kind } from './missions/missions.ts';
import { loadProgress } from './progress.ts';
import { badgeOf, badgeState, seasonOf, spoken } from './shop/badges.ts';
import { CATALOG, itemOf, itemsOn, type ItemId } from './shop/catalog.ts';
import { picture } from './shop/picture.ts';
import { createWallet, missionPay } from './shop/wallet.ts';
import { calm, choices, startThemes, theme, type Theme } from './release-base.ts';

const $ = (id: string) => document.getElementById(id)!;
export const css = (color: number) => `#${color.toString(16).padStart(6, '0')}`;
export const coins = (n: number) => `${n.toLocaleString('pt-BR')} ${n === 1 ? 'moeda' : 'moedas'}`;

/** Calls tick on every frame while the element is on screen. */
function whileSeen(element: Element, tick: (dt: number) => void) {
  let frame = 0, last = 0;
  const run = (now: number) => {
    tick(Math.min(Math.max(0, now - last) / 1000, 0.05));
    last = now;
    frame = requestAnimationFrame(run);
  };
  new IntersectionObserver(([{ isIntersecting }]) => {
    cancelAnimationFrame(frame);
    if (isIntersecting) { last = performance.now(); frame = requestAnimationFrame(run); }
  }).observe(element);
}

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
function mirage() {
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
  const kinds = (Object.keys(KINDS) as Kind[]).filter((kind) => !isVillain(kind)), names: Record<LevelName, string> = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };
  const most = Math.max(...kinds.map((kind) => missionPay(kind, false, 'dificil')));
  let kind: Kind = kinds[0], level: LevelName = 'medio';
  const list = $('missions');
  list.innerHTML = kinds.map((k) => `<li><button type="button" data-kind="${k}"><span><b>${KINDS[k].name}</b><small>${KINDS[k].brief}.</small></span><em></em><i></i></button></li>`).join('');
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

// --- The insignias: how much of each season this browser has won, and how long there is to finish it. ---
function insignias() {
  const wallet = createWallet(), { campaign, saga } = loadProgress(), all = itemsOn('badge');
  const show = (value: string) => {
    const id = value as ItemId, { name, about, world, season } = badgeOf(id), { chapters, until } = seasonOf(id), { place, seasons } = CAMPAIGNS[world], state = badgeState(id, wallet);
    let steps = seasons.slice(0, season - 1).flatMap((s) => s.chapters.flatMap((c) => c.steps)).length;
    const won = chapters.filter((c) => (steps += c.steps.length) <= (world === 'asgard' ? saga : campaign)).length;
    const [y, m, d] = until.split('-').map(Number), days = Math.ceil((new Date(y, m - 1, d + 1).getTime() - Date.now()) / 86_400_000);
    $('badge-picture').innerHTML = picture(itemOf(id));
    $('badge-name').textContent = name;
    $('badge-about').textContent = `${about} ${place}, temporada ${season}.`;
    $('badge-steps').innerHTML = Array.from({ length: SEASON_LENGTH }, (_, i) => `<i${i < won ? ' class="on"' : ''}></i>`).join('');
    $('badge-steps').setAttribute('aria-label', `${won} de ${SEASON_LENGTH} capítulos vencidos neste navegador`);
    $('badge-left').textContent = state === 'mine' ? 'Esta já é sua!' : state === 'ready' ? 'Você ganhou! Ela espera por você na loja do jogo.'
      : state === 'over' ? `O prazo acabou em ${spoken(until)}.` : `Você venceu ${won} de ${SEASON_LENGTH} capítulos. ${days === 1 ? 'Hoje é o último dia' : `Faltam ${days} dias`} para terminar.`;
    $('badge-try').dataset.id = id;
  };
  const last = all.filter((id) => badgeOf(id).world === 'porto').at(-1) ?? all[0];
  choices($('badge-pick'), all.map((id) => [id, itemOf(id).name]), show)(last);
  show(last);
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

// --- Christmas: how long until Noel leaves, or until he comes. ---
function calendar() {
  if (!NATAL) document.querySelector('footer')!.before($('natal')); // out of season an event goes to the end of the page
  const here = new Date().getMonth() === 11, year = new Date().getFullYear(), end = here ? new Date(year + 1, 0, 1) : new Date(year, 11, 1);
  $('noel-when').textContent = here ? 'O Noel vai embora em' : 'O Noel chega em';
  const boxes = [...$('noel-clock').querySelectorAll('b')];
  const tick = () => {
    const s = Math.max(0, Math.floor((end.getTime() - Date.now()) / 1000));
    [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((n, i) => {
      const text = String(n).padStart(2, '0');
      if (boxes[i].textContent === text) return;
      boxes[i].textContent = text;
      if (!calm) boxes[i].animate([{ transform: 'translateY(-25%)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    });
  };
  tick();
  setInterval(tick, 1000);
}

/** Snow falling behind the words of the Christmas card, and what has piled up at its foot. */
function snow() {
  const canvas = $('snow') as HTMLCanvasElement, ctx = canvas.getContext('2d')!;
  // near: 0 far away, 1 close by, which is bigger, faster and clearer. x and y are shares of the card.
  const flakes = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), near: Math.random() ** 2, sway: Math.random() * 6.3 }));
  let time = 0, wind = 0, gust = 0;
  const draw = (dt: number) => {
    const ratio = Math.min(devicePixelRatio, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w) return;
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); }
    time += dt;
    wind += (gust - wind) * (1 - Math.exp(-2 * dt));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    // Behind the words the flakes are faint: a clear one between two letters reads as an accent.
    const words = canvas.nextElementSibling as HTMLElement, right = words.offsetLeft + words.offsetWidth, foot = words.offsetTop + words.offsetHeight;
    for (const f of flakes.slice(0, Math.round(Math.min(flakes.length, (w * h) / 3200)))) {
      f.y += ((22 + 60 * f.near) * dt) / h;
      f.x += ((wind * (0.3 + f.near) + Math.sin(time * 0.9 + f.sway) * 9) * dt) / w;
      if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
      f.x -= Math.floor(f.x);
      ctx.globalAlpha = (0.35 + 0.55 * f.near) * (f.x * w < right && f.y * h > words.offsetTop && f.y * h < foot ? 0.3 : 1);
      ctx.beginPath();
      ctx.arc(f.x * w, f.y * h, 1.1 + 2.6 * f.near, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const [alpha, height, step, from] of [[0.35, 40, 0.0075, 1], [1, 24, 0.011, 4]]) {
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 8; x += 8) ctx.lineTo(x, h - height - Math.sin(x * step + from) * height * 0.4);
      ctx.lineTo(w, h);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  if (calm) return new ResizeObserver(() => draw(0)).observe(canvas); // still, but there
  whileSeen(canvas, draw);
  // The pointer blows the snow to its side.
  const card = canvas.parentElement!;
  card.addEventListener('pointermove', (e) => { gust = ((e.clientX - card.getBoundingClientRect().x) / card.clientWidth - 0.5) * 160; });
  card.addEventListener('pointerleave', () => { gust = 0; });
}

export function startCards() {
  for (const card of [startThemes, flight, radio, mirage, pay, savings, insignias, connection, calendar, snow]) card();
}
