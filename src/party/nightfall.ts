// The end of season 3 of Porto Áureo: the Cuca lets go of the last minute, and after a whole month of afternoon the night comes. Drawn over the game: the skyline, the clock of the tower, and the windows that light up and go out one by one while the city sings under its breath.
const DUSK = 5, LIT = 20, DARK = 33, END = 39;
/** When each line shows (s), who says it and what. */
export const LULLABY: [number, string, string][] = [
  [1, 'A Cuca', 'Que silêncio… bom…'],
  [5, 'Nina', '♪ Nana, Cuca… ♪'],
  [8, 'O Saci e o Boto', '♪ …que a noite já vem… ♪'],
  [11.5, 'Mestre Tenaz e o Boitatá', '♪ …o Porto apagou as luzes… ♪'],
  [15, 'Dona Marola, bem baixinho', '♪ …e não acorda ninguém. ♪'],
  [20, 'A Cuca', 'Boa noite… meninos…'],
  [25, '', ''],
  [30, 'Nina, cochichando', 'Missão cumprida, herói. Agora, cama.'],
];
const smooth = (a: number, b: number, t: number) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
/** What the tower shows: 5:47 until the minute is let go. */
export const clockAt = (t: number) => (t < DUSK ? '17:47' : '17:48');
/** How many windows are lit, 0..1. */
export const windowsAt = (t: number) => smooth(DUSK, 11, t) * (1 - smooth(LIT, DARK, t));

export function createNightfall(host: HTMLElement) {
  const canvas = host.querySelector('canvas')!, who = host.querySelector('b')!, line = host.querySelector('span')!, ctx = canvas.getContext('2d')!;
  let time = -1, wait = -1, shown = -1, seed = 1;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // Everything in shares of the width, so that it fits any screen.
  const row = (count: number, low: number, high: number) => Array.from({ length: count }, (_, i) => ({ x: (i + random() * 0.3) / count, w: (0.8 + random() * 0.4) / count, h: low + random() * (high - low), lamps: Array.from({ length: 60 }, random) }));
  const far = row(22, 0.16, 0.34), near = row(13, 0.1, 0.26), stars = Array.from({ length: 150 }, () => [random(), random() * 0.7, random()]);

  function paint(t: number) {
    const width = canvas.width = Math.min(1600, host.clientWidth * Math.min(2, devicePixelRatio)), height = canvas.height = Math.max(1, width * host.clientHeight / Math.max(1, host.clientWidth)), size = Math.min(height, width * 1.4);
    const night = smooth(DUSK, 13, t), lit = windowsAt(t), mix = (a: number[], b: number[]) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * night)).join()})`;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, mix([92, 96, 160], [6, 8, 26])); sky.addColorStop(0.55, mix([240, 150, 96], [22, 22, 58])); sky.addColorStop(0.8, mix([255, 206, 128], [52, 44, 92]));
    ctx.fillStyle = sky; ctx.fillRect(0, 0, width, height);
    for (const [x, y, s] of stars) { ctx.globalAlpha = night * (0.35 + 0.65 * s) * (0.75 + 0.25 * Math.sin(t * 1.5 + s * 40)); ctx.fillStyle = '#fff6dc'; ctx.fillRect(x * width, y * height, 1 + s * width / 700, 1 + s * width / 700); }
    ctx.globalAlpha = 1;
    // The sun goes down at last, and the moon comes up.
    const disc = (x: number, y: number, r: number, color: string) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
    disc(width * 0.27, height * (0.62 + smooth(DUSK, 11, t) * 0.4), size * 0.07, '#ffe9ae');
    const up = height * (0.75 - smooth(8, 18, t) * 0.53);
    ctx.globalAlpha = night; disc(width * 0.78, up, size * 0.055, '#fff3cf'); disc(width * 0.78 - size * 0.024, up - size * 0.012, size * 0.049, mix([92, 96, 160], [14, 15, 42])); ctx.globalAlpha = 1;
    [far, near].forEach((blocks, depth) => {
      for (const b of blocks) {
        const x = b.x * width, w = b.w * width, top = height * (0.88 - b.h), unit = size * (depth ? 0.021 : 0.015), columns = Math.max(1, Math.floor(w / unit) - 1);
        ctx.fillStyle = depth ? mix([84, 58, 92], [9, 10, 24]) : mix([150, 98, 116], [18, 19, 44]);
        ctx.fillRect(x, top, w, height - top);
        ctx.fillStyle = '#ffd27a';
        b.lamps.forEach((lamp, i) => { const y = top + unit * (1 + Math.floor(i / columns) * 1.5); if (lamp < lit * 0.85 && y < height * 0.95) ctx.fillRect(x + unit * (0.6 + (i % columns)), y, unit * 0.45, unit * 0.65); });
      }
    });
    // The clock of the tower.
    const cx = width / 2, base = height * 0.9, w = size * 0.13, top = height * 0.44;
    ctx.fillStyle = mix([66, 44, 78], [6, 7, 18]); ctx.fillRect(cx - w / 2, top, w, height - top);
    ctx.beginPath(); ctx.moveTo(cx - w * 0.6, top); ctx.lineTo(cx, top - w * 0.75); ctx.lineTo(cx + w * 0.6, top); ctx.fill(); ctx.fillRect(cx - w * 0.6, base, w * 1.2, height - base);
    const y = top + w * 0.55, r = w * 0.38, tick = smooth(DUSK - 0.15, DUSK + 0.1, t), minute = ((47 + tick) / 60) * Math.PI * 2, hour = ((5 + (47 + tick) / 60) / 12) * Math.PI * 2;
    disc(cx, y, r * 1.12, '#c99a3c'); disc(cx, y, r, '#fff3d0');
    ctx.strokeStyle = '#2a1c30'; ctx.lineCap = 'round';
    for (const [a, long, thick] of [[hour, 0.5, 0.11], [minute, 0.8, 0.07]]) { ctx.lineWidth = r * thick; ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx + Math.sin(a) * r * long, y - Math.cos(a) * r * long); ctx.stroke(); }
    // Darkness to sleep in.
    ctx.fillStyle = `rgba(2,3,12,${0.45 * smooth(LIT, DARK, t)})`; ctx.fillRect(0, 0, width, height);
  }

  function stop() { time = -1; host.hidden = true; }
  return {
    /** The night falls after so many seconds: first the Cuca shuts her eyes. */
    start(delay: number) { wait = delay; },
    /** True while it is drawn; the game waits. */
    get on() { return time >= 0; },
    /** True from the end of the duel to the end of the night: the story waits for it. */
    get coming() { return time >= 0 || wait > 0; },
    stop,
    update(dt: number) {
      if (wait > 0 && (wait -= dt) <= 0) { time = 0; shown = -1; host.hidden = false; }
      if (time < 0) return;
      time += dt;
      if (time >= END) return stop();
      host.style.opacity = String(Math.min(smooth(0, 1.6, time), 1 - smooth(END - 1.6, END, time)));
      const now = LULLABY.filter(([at]) => time >= at).length - 1;
      if (now !== shown) { shown = now; who.textContent = now < 0 ? '' : LULLABY[now][1]; line.textContent = now < 0 ? '' : LULLABY[now][2]; host.dataset.clock = clockAt(time); }
      paint(time);
    },
  };
}
