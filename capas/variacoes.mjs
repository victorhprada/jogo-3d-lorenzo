// Variações estáticas da capa a partir de capas/capa-canva-herois.webp. Uso: node capas/variacoes.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrirChrome } from '../video/capturar.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const ARTE = 'data:image/webp;base64,' + readFileSync(join(AQUI, 'capa-canva-herois.webp')).toString('base64');
// Um pedaço da arte: começa no ponto (x, y) da imagem original, ampliado s vezes. A faixa do título original fica abaixo de y=800.
const arte = (x, y, s, extra = '') => `<div class="f" style="background:url(${ARTE}) ${-x * s}px ${-y * s}px/${1920 * s}px auto no-repeat;${extra}"></div>`;
const base = (l, a) => `<style>*{box-sizing:border-box;margin:0}body{width:${l}px;height:${a}px;overflow:hidden;position:relative;background:#07060d}.f{position:absolute;inset:0}.t{position:absolute}</style>`;
const IMPACT = "Impact,'Arial Narrow',sans-serif", AVENIR = "'Avenir Next','Helvetica Neue',sans-serif";

const VARIACOES = {
  original: [1920, 1080, arte(0, 0, 1)],
  cinema: [1920, 1080, `${arte(250, 0, 1.35, 'filter:contrast(1.1) saturate(1.1)')}
    <div class="f" style="background:linear-gradient(180deg,#000 0 8%,#0000 8% 62%,#05040aee 84%,#000 92%)"></div>
    <div class="t" style="left:0;right:0;bottom:150px;text-align:center;color:#fff;font:700 150px/1 Futura,${AVENIR};letter-spacing:.3em;padding-left:.3em;text-shadow:0 6px 40px #000">CARCARÁ</div>
    <div class="t" style="left:0;right:0;bottom:104px;text-align:center;color:#ffb648;font:600 28px/1 ${AVENIR};letter-spacing:.6em;padding-left:.6em">DOIS HERÓIS · DOIS MUNDOS</div>`],
  noir: [1920, 1080, `${arte(250, 0, 1.35, 'filter:grayscale(1) contrast(1.45) brightness(.9)')}
    <div class="f" style="background:linear-gradient(180deg,#0000 55%,#000 92%)"></div>
    <div class="t" style="left:100px;bottom:110px;background:#d81f26;color:#fff;font:400 190px/1 ${IMPACT};letter-spacing:.04em;padding:6px 40px 0">CARCARÁ</div>
    <div class="t" style="left:104px;bottom:60px;color:#fff;font:600 30px/1 ${AVENIR};letter-spacing:.4em">PORTO ÁUREO · ASGARD</div>`],
  quadrinhos: [1920, 1080, `${arte(250, 0, 1.35, 'filter:contrast(1.5) saturate(1.9)')}
    <div class="f" style="background:radial-gradient(#000 28%,#0000 30%) 0 0/9px 9px;opacity:.2;mix-blend-mode:multiply"></div>
    <div class="f" style="box-shadow:inset 0 0 0 22px #111,inset 0 0 0 34px #ffd400"></div>
    <div class="t" style="left:80px;bottom:70px;transform:rotate(-4deg);transform-origin:0 100%;color:#ffd400;font:400 230px/1 ${IMPACT};-webkit-text-stroke:10px #111;paint-order:stroke fill;text-shadow:12px 12px 0 #d81f26">CARCARÁ!</div>
    <div class="t" style="right:90px;bottom:90px;background:#ffd400;color:#111;border:8px solid #111;padding:16px 28px;transform:rotate(3deg);font:800 40px/1.15 ${AVENIR};text-align:center;box-shadow:10px 10px 0 #111">2 HERÓIS<br>2 MUNDOS</div>`],
  carcara: [1080, 1350, `${arte(300, 30, 1.75, 'filter:contrast(1.08) saturate(1.1)')}
    <div class="f" style="background:linear-gradient(180deg,#0000 55%,#0b0508f2 88%)"></div>
    <div class="t" style="left:0;right:0;bottom:120px;text-align:center;color:#fff;font:400 200px/1 ${IMPACT};letter-spacing:.06em;text-shadow:0 6px 40px #000">CARCARÁ</div>
    <div class="t" style="left:0;right:0;bottom:70px;text-align:center;color:#ffb648;font:700 30px/1 ${AVENIR};letter-spacing:.5em;padding-left:.5em">PORTO ÁUREO</div>`],
  estrondo: [1080, 1350, `${arte(1030, 0, 1.7, 'filter:contrast(1.08) saturate(1.15)')}
    <div class="f" style="background:linear-gradient(180deg,#0000 58%,#07051af2 90%)"></div>
    <div class="t" style="left:0;right:0;bottom:120px;text-align:center;color:#fff;font:400 190px/1 ${IMPACT};letter-spacing:.06em;text-shadow:0 6px 40px #000">ESTRONDO</div>
    <div class="t" style="left:0;right:0;bottom:70px;text-align:center;color:#b79bff;font:700 30px/1 ${AVENIR};letter-spacing:.5em;padding-left:.5em">GUERREIRO DA TEMPESTADE</div>`],
  quadrado: [1080, 1080, `${arte(400, 0, 1.08, 'height:864px')}
    <div class="f" style="background:linear-gradient(180deg,#0000 60%,#07060d 80%)"></div>
    <div class="t" style="left:0;right:0;bottom:84px;text-align:center;color:#fff;font:400 170px/1 ${IMPACT};letter-spacing:.06em">CARCARÁ</div>
    <div class="t" style="left:0;right:0;bottom:44px;text-align:center;font:700 26px/1 ${AVENIR};letter-spacing:.4em;padding-left:.4em"><span style="color:#ffb648">PORTO ÁUREO</span><span style="color:#fff8"> · </span><span style="color:#b79bff">ASGARD</span></div>`],
  vertical: [1080, 1920, `<div class="f" style="clip-path:polygon(0 0,100% 0,100% 44%,0 56%)">${arte(250, 20, 1.42, 'filter:contrast(1.08) saturate(1.1)')}</div>
    <div class="f" style="clip-path:polygon(0 56%,100% 44%,100% 100%,0 100%)">${arte(960, -640, 1.42, 'filter:contrast(1.08) saturate(1.15)')}</div>
    <div class="f" style="background:linear-gradient(173.6deg,#0000 49.6%,#fff 49.6% 50%,#0000 50%)"></div>
    <div class="t" style="left:0;right:0;top:860px;text-align:center;transform:rotate(-6.4deg)"><span style="display:inline-block;background:#111;color:#fff;font:400 170px/1 ${IMPACT};letter-spacing:.06em;padding:8px 40px 2px">CARCARÁ</span></div>
    <div class="t" style="left:60px;top:60px;color:#ffb648;font:700 34px/1 ${AVENIR};letter-spacing:.3em;text-shadow:0 2px 12px #000">PORTO ÁUREO</div>
    <div class="t" style="right:60px;bottom:60px;color:#d6c6ff;font:700 34px/1 ${AVENIR};letter-spacing:.3em;text-shadow:0 2px 12px #000">ASGARD</div>`],
};

const chrome = await abrirChrome();
try {
  for (const [nome, [l, a, html]] of Object.entries(VARIACOES)) {
    await chrome.cdp('Emulation.setDeviceMetricsOverride', { width: l, height: a, deviceScaleFactor: 1, mobile: false });
    await chrome.roda(`document.open(); document.write(${JSON.stringify(base(l, a) + html)}); document.close(); new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = ${JSON.stringify(ARTE)}; }).then(() => document.fonts.ready).then(() => new Promise((r) => setTimeout(r, 150))).then(() => 1)`);
    const png = join(AQUI, 'variacoes', `capa-${nome}.png`);
    writeFileSync(png, Buffer.from((await chrome.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    console.log(png);
  }
} finally { chrome.fecha(); }
