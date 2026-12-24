// Grava cenas do jogo para o vídeo de apresentação: pilota o jogo num Chrome sem janela e manda os quadros ao ffmpeg.
// Uso: node video/capturar.mjs [cena...] [--f=h|v] [--rascunho]   (o jogo precisa estar em http://localhost:5199)
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CENAS } from './cenas.mjs';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const JOGO = process.env.JOGO ?? 'http://localhost:5199/'; // outra porta: JOGO=http://localhost:5198/ node video/capturar.mjs
const PORTA = 9377, FPS = 30;
export const FORMATOS = { h: { width: 1280, height: 720, scale: 1.5 }, v: { width: 540, height: 960, scale: 2 } };
const AQUI = dirname(fileURLToPath(import.meta.url));

/** Roda dentro da página antes do jogo: o relógio e os comandos passam a ser nossos, quadro a quadro. */
function injetar() {
  const PASSO = 1 / 60, MOUSE = 0.0023;
  let agora = 0, tempo = 0, atirando = false;
  const fila = [], apertadas = new Set();
  let quer = new Set(), querTiro = false, querOlhar = null;
  // Câmeras próprias: o jogo segue mirando com a câmera dele (rumo), e a cena filma de onde quiser (tomada).
  let tomada = null, rumo = [0, 0], antes = 0, rola = 0;
  const olho = { x: 0, y: 0, z: 0 };
  const dirige = (cam, yaw, pitch) => {
    rola += (limite(volta(yaw - antes) * 12, 0.18) - rola) * 0.08;
    rumo = [yaw, pitch]; antes = yaw;
    olho.x = cam.position.x; olho.y = cam.position.y; olho.z = cam.position.z;
    game.hero.object.visible = !tomada?.olhos;
    if (!tomada) return;
    const h = game.hero.position;
    if (tomada.olhos) { cam.position.set(h.x, h.y + 1.7, h.z); cam.rotation.z = rola; }
    else { cam.position.set(...tomada.de); cam.lookAt(tomada.para?.x ?? h.x, (tomada.para?.y ?? h.y + 1.1), tomada.para?.z ?? h.z); }
    if (cam.fov !== tomada.fov) { cam.fov = tomada.fov; cam.updateProjectionMatrix(); }
  };
  performance.now = () => agora;
  // Um controle ligado ao computador (alguém jogando ao lado) não pode pilotar a gravação.
  navigator.getGamepads = () => [];
  // Acaso com semente: a gravação final repete o rascunho que foi conferido.
  let semente = 1889;
  Math.random = () => { semente = (semente + 0x6d2b79f5) | 0; let r = Math.imul(semente ^ (semente >>> 15), 1 | semente); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
  window.requestAnimationFrame = (cb) => fila.push(cb);
  const volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const limite = (v, m) => Math.max(-m, Math.min(m, v));
  const c = window.c = {
    get yaw() { return rumo[0]; },
    get pitch() { return rumo[1]; },
    /** Filma este quadro do ponto `de` ([x, y, z]), olhando para `para` (sem ele, o herói). */
    filma(de, para, fov = 55) { tomada = { de, para, fov }; },
    /** Filma este quadro em primeira pessoa, de dentro do capacete. */
    olhos(fov = 78) { tomada = { olhos: true, fov }; },
    segura: (...teclas) => teclas.forEach((k) => quer.add(k)),
    /** Aperta a tecla só no instante dado. */
    toca: (quando, tecla) => { if (tempo >= quando && tempo - PASSO < quando) quer.add(tecla); },
    atira: () => { querTiro = true; },
    /** Vira a câmera para o rumo dado, no máximo `giro` rad/s. */
    olha(yaw, pitch, giro = 999) { querOlhar = [limite(volta(yaw - c.yaw), giro * PASSO), limite(pitch - c.pitch, giro * PASSO)]; },
    /** Vira a câmera para um ponto; devolve o erro em radianos. */
    mira(p, giro = 3) {
      const de = olho, x = p.x - de.x, y = p.y - de.y, z = p.z - de.z;
      const yaw = Math.atan2(-x, -z), pitch = Math.asin(y / Math.hypot(x, y, z));
      c.olha(yaw, pitch, giro);
      return Math.hypot(volta(yaw - c.yaw), pitch - c.pitch);
    },
    /** Voo rápido num rumo e altura, subindo quando há prédio à frente. */
    voa(rumo, altura, giro = 1.6) {
      const p = game.hero.position, olho = p.clone().setY(p.y + 1.5), frente = p.clone().set(-Math.sin(rumo), 0, -Math.cos(rumo));
      const parede = game.world.raycast(olho, frente, 200);
      c.olha(rumo, parede ? 0.6 : limite((altura - p.y) / 60, 0.45), giro);
      c.segura('KeyW', 'ShiftLeft');
    },
    /** O inimigo vivo mais perto do herói. */
    perto(lista) {
      let melhor = null, d = Infinity;
      for (const e of lista) if (e.wait <= 0 && e.position.distanceTo(game.hero.position) < d) { melhor = e; d = e.position.distanceTo(game.hero.position); }
      return melhor;
    },
    leva(p, sobe = 0) { game.hero.position.set(p.x, p.y + sobe, p.z); game.hero.velocity.set(0, 0, 0); },
  };
  window.__cena = (cena, desde) => { window.__roda = cena; tempo = desde; };
  window.__passo = () => {
    quer = new Set(); querTiro = false; querOlhar = null; tomada = null;
    game.director.shot = dirige;
    window.__roda?.(tempo, game, c);
    for (const k of quer) if (!apertadas.has(k)) { apertadas.add(k); dispatchEvent(new KeyboardEvent('keydown', { code: k })); }
    for (const k of [...apertadas]) if (!quer.has(k)) { apertadas.delete(k); dispatchEvent(new KeyboardEvent('keyup', { code: k })); }
    if (querTiro !== atirando) {
      atirando = querTiro;
      if (atirando) game.renderer.domElement.dispatchEvent(new MouseEvent('mousedown', { button: 0 })); else dispatchEvent(new MouseEvent('mouseup', { button: 0 }));
    }
    if (querOlhar) dispatchEvent(new MouseEvent('mousemove', { movementX: -querOlhar[0] / MOUSE, movementY: -querOlhar[1] / MOUSE, buttons: 1 }));
    agora += 1000 * PASSO;
    tempo += PASSO;
    for (const cb of fila.splice(0)) cb(agora);
  };
}

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

export async function abrirChrome() {
  const perfil = join(tmpdir(), `carcara-video-${process.pid}`);
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORTA}`, `--user-data-dir=${perfil}`, '--no-first-run', '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  let alvo;
  for (let i = 0; i < 100 && !alvo; i++) {
    await espera(100);
    alvo = await fetch(`http://127.0.0.1:${PORTA}/json/list`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page'), () => null);
  }
  if (!alvo) throw new Error('O Chrome não abriu.');
  const ws = new WebSocket(alvo.webSocketDebuggerUrl), pedidos = new Map();
  await new Promise((ok, erro) => { ws.onopen = ok; ws.onerror = erro; });
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data), p = pedidos.get(m.id);
    if (!p) return;
    pedidos.delete(m.id);
    if (m.error) p.erro(new Error(m.error.message)); else p.ok(m.result);
  };
  let id = 0;
  const cdp = (method, params = {}) => new Promise((ok, erro) => { pedidos.set(++id, { ok, erro }); ws.send(JSON.stringify({ id, method, params })); });
  const roda = async (expression) => {
    const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const fecha = () => { ws.close(); chrome.kill(); rmSync(perfil, { recursive: true, force: true, maxRetries: 20 }); };
  return { cdp, roda, fecha };
}

async function gravar({ cdp, roda }, nome, formato, rascunho) {
  const cena = CENAS[nome], { width, height, scale } = FORMATOS[formato], zoom = rascunho ? scale / 3 : scale;
  await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: zoom, mobile: false });
  await cdp('Page.navigate', { url: JOGO + (cena.mundo ?? '') });
  for (let i = 0; !(await roda('!!window.game && !!window.__passo').catch(() => false)); i++) {
    if (i > 300) throw new Error(`O jogo não carregou em ${JOGO}`);
    await espera(100);
  }
  await roda(`(() => {
    for (const el of document.querySelectorAll('${cena.limpo ? '.hud' : '#fps'}')) el.style.visibility = 'hidden';
    game.renderer.setPixelRatio(${zoom}); game.renderer.setSize(innerWidth, innerHeight); game.post.resize();
    __passo();
    document.getElementById('play').click();
    (${cena.antes ?? (() => {})})(game, c);
    __cena(${cena.roda}, ${-(cena.aquece ?? 0)});
    for (let i = 0; i < ${Math.round((cena.aquece ?? 0) * 60)}; i++) __passo();
  })()`);
  const arquivo = join(AQUI, 'cenas', `${nome}-${formato}${rascunho ? '-rascunho' : ''}.mp4`);
  const ffmpeg = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-crf', '15', '-pix_fmt', 'yuv420p', arquivo], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fim = new Promise((ok) => ffmpeg.on('close', ok));
  for (let q = 0; q < cena.dura * FPS; q++) {
    await roda(cena.lento ? '__passo()' : '__passo(); __passo()');
    const { data } = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 93 });
    if (!ffmpeg.stdin.write(Buffer.from(data, 'base64'))) await new Promise((ok) => ffmpeg.stdin.once('drain', ok));
  }
  ffmpeg.stdin.end();
  if (await fim) throw new Error(`O ffmpeg falhou em ${arquivo}`);
  console.log(arquivo, await roda('`${game.hero.state} ${game.hero.position.toArray().map(Math.round)}`'));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), nomes = args.filter((a) => !a.startsWith('--'));
  const formatos = args.find((a) => a.startsWith('--f='))?.slice(4).split(',') ?? Object.keys(FORMATOS);
  for (const n of nomes) if (!CENAS[n]) throw new Error(`Cena desconhecida: ${n}. Existem: ${Object.keys(CENAS).join(', ')}`);
  mkdirSync(join(AQUI, 'cenas'), { recursive: true });
  const chrome = await abrirChrome();
  try {
    await chrome.cdp('Page.enable');
    await chrome.cdp('Emulation.setFocusEmulationEnabled', { enabled: true });
    await chrome.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `(${injetar})()` });
    for (const nome of nomes.length ? nomes : Object.keys(CENAS)) for (const f of formatos) await gravar(chrome, nome, f, args.includes('--rascunho'));
  } finally { chrome.fecha(); }
}
