// The big card of a special event, for the release page and the calendar: what happens, how long is left and an effect of its own.
import { EVENTS, turnOf, type EventId, type GameEvent } from './events.ts';
import { midnight } from './party/clock.ts';
import { calm, whileSeen } from './release-base.ts';
import { badgeOf } from './shop/badges.ts';
import { itemOf, itemsOn } from './shop/catalog.ts';
import { picture } from './shop/picture.ts';

// --- Christmas: how long until Noel leaves, or until he comes. ---
/** The clock of an event: it counts to `end`. */
function countdown(event: HTMLElement, end: Date) {
  const boxes = [...event.querySelectorAll('.clock b')] as HTMLElement[];
  const tick = () => {
    const s = Math.max(0, Math.ceil((end.getTime() - Date.now()) / 1000));
    [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((n, i) => {
      const text = String(n).padStart(2, '0');
      if (boxes[i].textContent === text) return;
      boxes[i].textContent = text;
      if (!calm) boxes[i].animate([{ transform: 'translateY(-25%)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    });
  };
  tick();
  const clock = setInterval(() => { if (event.isConnected) tick(); else clearInterval(clock); }, 1000);
}

/** Where the words are, only a trace of the effect stays. */
function hush(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  ctx.globalCompositeOperation = 'destination-out';
  ctx.globalAlpha = 0.75;
  const page = canvas.getBoundingClientRect();
  for (const words of canvas.parentElement!.querySelectorAll('h2, .lead, li, h3, .prize p, p.prize')) {
    const box = words.getBoundingClientRect();
    ctx.fillRect(box.x - page.x - 6, box.y - page.y - 4, box.width + 12, box.height + 8);
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
}

/** Fireworks behind the words of the party card. A touch launches one more. */
function sparks(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!, colors = ['#ffb020', '#ff4d6d', '#5aa2ff', '#4dff7c', '#b46bff', '#ffe9b8'];
  const shells: { x: number; y: number; size: number; age: number; color: string; turn: number }[] = [];
  const launch = (x: number, y: number, age = 0) => shells.push({ x, y, size: 60 + Math.random() * 70, age, color: colors[Math.floor(Math.random() * colors.length)], turn: Math.random() });
  const CLIMB = 0.8, LIFE = 2.6;
  let wait = 0;
  const draw = (dt: number) => {
    const ratio = Math.min(devicePixelRatio, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w) return;
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (dt && (wait -= dt) <= 0) { launch(w * (w < 900 ? Math.random() : 0.45 + Math.random() * 0.55), h * (0.12 + Math.random() * 0.6)); wait = 0.35 + Math.random() * 0.6; }
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (const s of shells) {
      s.age += dt;
      ctx.strokeStyle = s.color;
      if (s.age < CLIMB) {
        const up = (t: number) => h + (s.y - h) * (1 - (1 - t) ** 2), k = s.age / CLIMB;
        ctx.globalAlpha = 0.5;
        ctx.beginPath(); ctx.moveTo(s.x, up(k)); ctx.lineTo(s.x, up(Math.max(0, k - 0.12))); ctx.stroke();
        continue;
      }
      const a = s.age - CLIMB, left = Math.max(0, 1 - a / LIFE), at = (t: number) => s.size * (1 - Math.exp(-t * 2.6));
      ctx.globalAlpha = Math.min(1, 1.5 * left);
      ctx.beginPath();
      for (let ring = 1; ring <= 3; ring++) for (let i = 0; i < 8 * ring; i++) {
        const angle = ((i + s.turn * ring) / (8 * ring)) * Math.PI * 2, far = ring / 3, from = Math.max(0, a - 0.22);
        ctx.moveTo(s.x + Math.cos(angle) * at(from) * far, s.y + Math.sin(angle) * at(from) * far + 12 * from * from);
        ctx.lineTo(s.x + Math.cos(angle) * at(a) * far, s.y + Math.sin(angle) * at(a) * far + 12 * a * a);
      }
      ctx.stroke();
    }
    while (shells.length && shells[0].age > CLIMB + LIFE) shells.shift();
    hush(canvas, ctx);
  };
  if (calm) { // still, but there
    return new ResizeObserver(() => { shells.length = 0; for (const [x, y] of [[0.47, 0.2], [0.52, 0.75], [0.96, 0.3], [0.03, 0.9]]) launch(x * canvas.clientWidth, y * canvas.clientHeight, 1.5); draw(0); }).observe(canvas);
  }
  whileSeen(canvas, draw);
  canvas.parentElement!.addEventListener('pointerdown', (e) => { const box = canvas.getBoundingClientRect(); launch(e.clientX - box.x, e.clientY - box.y); });
}

/** Snow falling behind the words of the Christmas card, and what has piled up at its foot. */
function snow(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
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

/** Kites that cross the card with the wind; the pointer blows them to its side. */
function gale(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!, papers = [['#ff2f3e', '#ffd21f'], ['#ffffff', '#ff3f9e'], ['#ffd21f', '#12b84a'], ['#ff7a12', '#ffffff'], ['#ff3f9e', '#ffd21f'], ['#8dff4a', '#7a2cff']];
  const kites = Array.from({ length: 11 }, (_, i) => ({ x: ((i * 0.618) % 1), y: 0.08 + 0.7 * ((i * 0.37) % 1), size: 15 + 16 * ((i * 0.53) % 1), turn: i * 1.9, paper: papers[i % papers.length] }));
  let time = 3, wind = 0, gust = 0;
  const draw = (dt: number) => {
    const ratio = Math.min(devicePixelRatio, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w) return;
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); }
    time += dt;
    wind += (gust - wind) * (1 - Math.exp(-2 * dt));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 2;
    for (const k of kites.slice(0, w < 700 ? 6 : kites.length)) {
      k.x += ((10 + k.size * 0.7 + wind) * dt) / w;
      if (k.x > 1.15) k.x = -0.15; else if (k.x < -0.15) k.x = 1.15;
      const x = k.x * w, y = k.y * h + Math.sin(time * 0.9 + k.turn) * 12, s = k.size;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.45 + Math.sin(time * 1.3 + k.turn) * 0.16);
      // The tail, with its bows.
      const at = (n: number): [number, number] => [Math.sin(n * 0.7 - time * 4 + k.turn) * n * 0.05 * s - n * 0.09 * s, s * (1.3 + n * 0.3)];
      ctx.strokeStyle = '#ffffffb0';
      ctx.beginPath(); ctx.moveTo(0, s * 1.3);
      for (let n = 1; n <= 12; n++) ctx.lineTo(...at(n));
      ctx.stroke();
      for (let n = 2; n <= 12; n += 2) { const [u, v] = at(n); ctx.fillStyle = k.paper[(n / 2) % 2]; ctx.beginPath(); ctx.moveTo(u - s * 0.2, v - s * 0.1); ctx.lineTo(u + s * 0.2, v + s * 0.1); ctx.lineTo(u + s * 0.2, v - s * 0.1); ctx.lineTo(u - s * 0.2, v + s * 0.1); ctx.fill(); }
      [[-0.85, 0], [0.85, 1]].forEach(([side, paper]) => {
        ctx.fillStyle = k.paper[paper]; ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(side * s, -s * 0.2); ctx.lineTo(0, -s * 0.2); ctx.fill();
        ctx.fillStyle = k.paper[1 - paper]; ctx.beginPath(); ctx.moveTo(0, s * 1.3); ctx.lineTo(side * s, -s * 0.2); ctx.lineTo(0, -s * 0.2); ctx.fill();
      });
      ctx.restore();
    }
    hush(canvas, ctx);
  };
  if (calm) return new ResizeObserver(() => draw(0)).observe(canvas); // still, but there
  whileSeen(canvas, draw);
  const card = canvas.parentElement!;
  card.addEventListener('pointermove', (e) => { gust = ((e.clientX - card.getBoundingClientRect().x) / card.clientWidth - 0.5) * 260; });
  card.addEventListener('pointerleave', () => { gust = 0; });
}
const EFFECTS: Record<EventId, (canvas: HTMLCanvasElement) => void> = { natal: snow, virada: sparks, pipas: gale };

/** Fills a section with the card of an event. live: it is going on, also when only the address says so. */
export function showEvent(host: HTMLElement, id: EventId, live = turnOf(id).on) {
  const { name, color, about, points, ends, starts, play }: GameEvent = EVENTS[id], { start, end, on } = turnOf(id), now = new Date();
  // On the last night of the year what matters is midnight.
  const eve = id === 'virada' && on && now.getMonth() === 11, medal = itemsOn('badge').find((item) => badgeOf(item).party?.code === `${id.toUpperCase()}-${end.getFullYear()}`);
  const buttons = [live && `<a class="button${on ? ' dark' : ''}" href="/?${id}=1">${play}</a>`, id === 'natal' && '<a class="button" href="/personagens.html#noel">Ver o Noel em 3D</a>'].filter(Boolean).join('');
  host.innerHTML = `<div class="card" style="--cor: var(${color})">
    <canvas aria-hidden="true"></canvas>
    <div class="top"><h2>${name}</h2><p class="lead">${about}</p><ul>${points.map((point) => `<li>${point}</li>`).join('')}</ul></div>
    <div>
      <h3>${eve ? `${midnight(now).year} chega em` : on ? ends : starts}</h3>
      <div class="clock" role="timer">${['dias', 'horas', 'min', 's'].map((unit) => `<div><b></b><span>${unit}</span></div>`).join('')}</div>
      ${medal && !live ? '<p class="prize">E tem uma insígnia surpresa, de graça, só para quem vencer a missão nesses dias.</p>' : medal ? `<div class="prize">${picture(itemOf(medal))}<p><b>Insígnia ${itemOf(medal).name}</b><br><span class="soft">De graça, só para quem vencer a missão do evento nesses dias.</span></p></div>` : ''}
      ${buttons ? `<div class="actions">${buttons}</div>` : ''}
    </div>
  </div>`;
  countdown(host, eve ? midnight(now).at : on ? end : start);
  EFFECTS[id](host.querySelector('canvas')!);
}
