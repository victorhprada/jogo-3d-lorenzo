// Gera variações de capa do jogo em capas/*.png. Uso: node capas/capas.mjs
// As imagens são quadros reais do jogo, tirados das cenas "pose…" e "rasante" de video/cenas.mjs
// (grave antes: node video/capturar.mjs poseCarcara poseAtaque posePiloto poseEstrondo poseEstrondoCidade rasante --f=h).
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrirChrome } from '../video/capturar.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
/** Um quadro do jogo como data URL: cena, segundo e, se pedido, largura (pequena = pixelado). */
const quadro = (cena, t, largura) => 'data:image/jpeg;base64,' + execFileSync('ffmpeg', ['-loglevel', 'error', '-ss', String(t), '-i', join(AQUI, '..', 'video', 'cenas', `${cena}-h.mp4`),
  '-frames:v', '1', ...(largura ? ['-vf', `scale=${largura}:-1`] : []), '-q:v', '2', '-f', 'image2pipe', '-c:v', 'mjpeg', '-'], { maxBuffer: 1 << 26 }).toString('base64');
const F = {
  carcara: quadro('poseCarcara', 2), esquerda: quadro('poseCarcara', 2.2), ataque: quadro('poseAtaque', 0.5), piloto: quadro('posePiloto', 1.8),
  estrondo: quadro('poseEstrondo', 2.6), raio: quadro('poseEstrondo', 3.2), supremo: quadro('poseEstrondoCidade', 2), voo: quadro('rasante', 1), pixel: quadro('poseCarcara', 2, 192),
};
const BASE = `<style>*{box-sizing:border-box;margin:0}body{width:1920px;height:1080px;overflow:hidden;position:relative;background:#000}
.f{position:absolute;inset:0;background-size:cover;background-position:center}.t{position:absolute}</style>`;
const img = (k, extra = '') => `<div class="f" style="background-image:url(${F[k]});${extra}"></div>`;

const CAPAS = {
  // Cartaz de cinema: luz dourada, título largo embaixo.
  cinematica: `${img('carcara', 'filter:contrast(1.15) saturate(1.2);transform:scale(1.12);transform-origin:50% 40%')}
    <div class="f" style="background:linear-gradient(180deg,#ff9a3c55,#0000 45%,#0b0714f2 88%);mix-blend-mode:normal"></div>
    <div class="f" style="background:radial-gradient(ellipse at 50% 40%,#0000 40%,#0009)"></div>
    <div class="t" style="left:0;right:0;bottom:120px;text-align:center;color:#fff;font:700 190px/1 Futura,'Avenir Next',sans-serif;letter-spacing:.22em;padding-left:.22em;text-shadow:0 6px 40px #000a">CARCARÁ</div>
    <div class="t" style="left:0;right:0;bottom:66px;text-align:center;color:#ffb547;font:600 34px/1 Futura,'Avenir Next',sans-serif;letter-spacing:.6em;padding-left:.6em">PORTO ÁUREO</div>`,
  // Estrondo em Asgard: tempestade violeta, serifa clássica.
  tempestade: `${img('raio', 'filter:contrast(1.25) saturate(1.2) brightness(.85);transform:scale(1.25) translateX(12%);transform-origin:50% 35%')}
    <div class="f" style="background:linear-gradient(200deg,#5b2bd6,#0e2a3a);mix-blend-mode:soft-light"></div>
    <div class="f" style="background:linear-gradient(90deg,#090616e6 0,#09061680 28%,#0000 50%),linear-gradient(0deg,#090616cc,#0000 40%)"></div>
    <div class="t" style="left:110px;top:420px;color:#efe6ff;font:400 180px/.95 Didot,'Bodoni 72',serif;letter-spacing:.02em">Carcará</div>
    <div class="t" style="left:118px;top:620px;color:#c9a8ff;font:400 46px/1.3 Didot,'Bodoni 72',serif;font-style:italic">Estrondo e o Racha-Céu<br>O mundo de Asgard</div>`,
  // Os dois heróis e os dois mundos, divididos na diagonal.
  doisMundos: `<div class="f" style="clip-path:polygon(0 0,58% 0,42% 100%,0 100%)">${img('esquerda', 'transform:scale(1.15) translateX(-20%);filter:contrast(1.15) saturate(1.25)')}</div>
    <div class="f" style="clip-path:polygon(58% 0,100% 0,100% 100%,42% 100%)">${img('estrondo', 'transform:scale(1.15) translateX(22%);filter:contrast(1.2) saturate(1.2)')}</div>
    <div class="f" style="background:linear-gradient(99.3deg,#0000 49.7%,#fff 49.7% 50.3%,#0000 50.3%)"></div>
    <div class="f" style="background:linear-gradient(180deg,#0000 55%,#000c)"></div>
    <div class="t" style="left:0;right:0;bottom:150px;text-align:center"><span style="display:inline-block;background:#111;color:#fff;font:400 170px/1 Impact,'Arial Narrow',sans-serif;letter-spacing:.06em;padding:8px 46px 2px">CARCARÁ</span></div>
    <div class="t" style="left:110px;bottom:70px;color:#ff5a4d;font:700 38px/1 'Avenir Next',sans-serif;letter-spacing:.2em">PORTO ÁUREO</div>
    <div class="t" style="right:110px;bottom:70px;color:#3fe0c8;font:700 38px/1 'Avenir Next',sans-serif;letter-spacing:.2em">ASGARD</div>`,
  // Capa de gibi: retícula, cores estouradas, título inclinado.
  quadrinhos: `${img('ataque', 'filter:contrast(1.7) saturate(2.1) brightness(1.05)')}
    <div class="f" style="background:radial-gradient(#000 28%,#0000 30%) 0 0/9px 9px;opacity:.22;mix-blend-mode:multiply"></div>
    <div class="f" style="box-shadow:inset 0 0 0 22px #111, inset 0 0 0 34px #ffd400"></div>
    <div class="t" style="left:70px;top:60px;transform:rotate(-5deg);transform-origin:0 0;color:#ffd400;font:400 250px/1 Impact,sans-serif;-webkit-text-stroke:10px #111;paint-order:stroke fill;text-shadow:12px 12px 0 #e02222">CARCARÁ!</div>
    <div class="t" style="right:90px;bottom:90px;background:#ffd400;color:#111;border:8px solid #111;padding:18px 30px;transform:rotate(3deg);font:800 44px/1.15 'Avenir Next',sans-serif;text-align:center;box-shadow:10px 10px 0 #111">2 HERÓIS<br>2 MUNDOS</div>`,
  // O piloto, em preto e branco: uma pessoa comum.
  pessoaComum: `${img('piloto', 'filter:grayscale(1) contrast(1.3);transform:scale(1.5) translateX(15%);transform-origin:50% 45%')}
    <div class="f" style="background:linear-gradient(90deg,#000 0,#000d 34%,#0000 60%)"></div>
    <div class="t" style="left:120px;top:250px;color:#fff;font:200 64px/1.25 'Helvetica Neue',sans-serif;letter-spacing:.02em">Uma pessoa comum.<br>Uma armadura.</div>
    <div class="t" style="left:112px;top:470px;color:#e5332a;font:800 200px/1 'Helvetica Neue',sans-serif;letter-spacing:-.04em">Carcará</div>
    <div class="t" style="left:122px;top:690px;width:120px;height:6px;background:#e5332a"></div>`,
  // Neon: duas cores, brilho e linhas de varredura.
  neon: `${img('supremo', 'filter:grayscale(1) contrast(1.6) brightness(1.1)')}
    <div class="f" style="background:linear-gradient(160deg,#ff2bd1,#2b6bff 55%,#00e5ff);mix-blend-mode:multiply"></div>
    <div class="f" style="background:linear-gradient(160deg,#3a0052,#00123a);mix-blend-mode:lighten"></div>
    <div class="f" style="background:repeating-linear-gradient(0deg,#0000 0 4px,#0003 4px 6px)"></div>
    <div class="t" style="left:0;right:0;bottom:110px;text-align:center;color:#fff;font:italic 800 210px/1 'Avenir Next',sans-serif;letter-spacing:-.02em;text-shadow:0 0 18px #ff2bd1,0 0 60px #ff2bd1,0 0 120px #2b6bff">CARCARÁ</div>
    <div class="t" style="left:0;right:0;bottom:64px;text-align:center;color:#7df9ff;font:600 34px/1 'Avenir Next',sans-serif;letter-spacing:.5em;padding-left:.5em;text-shadow:0 0 14px #00e5ff">ESTRONDO · PORTO ÁUREO</div>`,
  // Pôster minimalista: muito espaço, o herói numa janela redonda.
  minimalista: `<div class="f" style="background:#f2ead8"></div>
    <div class="t" style="left:90px;top:390px;color:#c8201c;font:800 290px/1 'Helvetica Neue',sans-serif;letter-spacing:-.06em;white-space:nowrap">Carcará</div>
    <div class="t" style="left:1270px;top:250px;width:580px;height:580px;border-radius:50%;overflow:hidden"><img src="${F.carcara}" style="position:absolute;width:2496px;left:-1158px;top:-370px;filter:contrast(1.1) saturate(1.15)"></div>
    <div class="t" style="left:100px;top:110px;color:#1a1a1a;font:600 30px/1.4 'Helvetica Neue',sans-serif;letter-spacing:.14em">UM JOGO DE VOO<br>EM MUNDO ABERTO</div>
    <div class="t" style="left:100px;bottom:100px;color:#1a1a1a;font:400 30px/1.4 'Helvetica Neue',sans-serif">Porto Áureo · Asgard<br>2 heróis · 7 tipos de missão</div>`,
  // Voo: velocidade, faixa diagonal e número grande.
  velocidade: `${img('voo', 'filter:contrast(1.2) saturate(1.3);transform:scale(1.2) rotate(-4deg)')}
    <div class="f" style="background:linear-gradient(115deg,#0a1a3af2 0,#0a1a3acc 30%,#0000 52%)"></div>
    <div class="t" style="left:100px;top:150px;color:#3fe0ff;font:italic 800 300px/.9 'Avenir Next',sans-serif;letter-spacing:-.04em">270<span style="font-size:90px;letter-spacing:0"> km/h</span></div>
    <div class="t" style="left:108px;top:470px;color:#fff;font:italic 800 150px/1 'Avenir Next',sans-serif;letter-spacing:-.02em">Carcará</div>
    <div class="t" style="left:112px;top:640px;color:#cfe9ff;font:500 40px/1.3 'Avenir Next',sans-serif">Voe entre os prédios de Porto Áureo</div>`,
  // Fliperama: pixels grandes e letra de máquina.
  arcade: `<img src="${F.pixel}" style="position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;filter:contrast(1.3) saturate(1.6)">
    <div class="f" style="background:linear-gradient(180deg,#000a 0,#0000 30%,#0000 62%,#000d 100%)"></div>
    <div class="t" style="left:0;right:0;top:70px;text-align:center;color:#ffe45c;font:700 170px/1 Menlo,Courier,monospace;letter-spacing:.04em;text-shadow:10px 10px 0 #c8201c">CARCARA</div>
    <div class="t" style="left:0;right:0;bottom:90px;text-align:center;color:#fff;font:700 50px/1 Menlo,Courier,monospace;letter-spacing:.12em;text-shadow:5px 5px 0 #000">APERTE START</div>`,
};

const chrome = await abrirChrome();
try {
  await chrome.cdp('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  for (const [nome, html] of Object.entries(CAPAS)) {
    await chrome.roda(`document.open(); document.write(${JSON.stringify(BASE + html)}); document.close(); Promise.all([...document.querySelectorAll('.f')].map((e) => { const u = /url\\("?(data:[^")]+)/.exec(e.style.backgroundImage)?.[1]; return u ? new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = u; }) : 0; }).concat([...document.images].map((i) => i.decode().catch(() => 0)))).then(() => document.fonts.ready).then(() => 1)`);
    const png = join(AQUI, `capa-${nome}.png`);
    writeFileSync(png, Buffer.from((await chrome.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    console.log(png);
  }
} finally { chrome.fecha(); }
