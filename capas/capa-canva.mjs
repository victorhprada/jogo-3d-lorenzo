// Capa feita com as artes de conceito do Canva (imagens/soldado-*.png e estrondo-prancha.png), sem quadros do jogo.
// Uso: node capas/capa-canva.mjs   (os recortes capas/arte-*.png já estão prontos)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrirChrome } from '../video/capturar.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const arte = (n) => 'data:image/png;base64,' + readFileSync(join(AQUI, `arte-${n}.png`)).toString('base64');
// Prédios desenhados: largura e altura saem de uma conta fixa, para a capa sair sempre igual.
const predios = (n, cor, base, alto) => Array.from({ length: n }, (_, i) => {
  const l = 26 + ((i * 37) % 50), a = base + ((i * 71) % alto), x = i * (1100 / n) + ((i * 13) % 20);
  return `<rect x="${x}" y="${1080 - a}" width="${l}" height="${a}" fill="${cor}"/>`;
}).join('');

const html = `<style>*{box-sizing:border-box;margin:0}body{width:1920px;height:1080px;overflow:hidden;position:relative;background:#07060d}
.f{position:absolute;inset:0}.t{position:absolute}</style>
<div class="f" style="clip-path:polygon(0 0,60% 0,46% 100%,0 100%);background:radial-gradient(ellipse 70% 60% at 30% 78%,#ffb648 0,#e8612c 32%,#6b1d3a 62%,#160a1e 100%)"></div>
<svg class="f" viewBox="0 0 1920 1080" style="clip-path:polygon(0 0,60% 0,46% 100%,0 100%)">${predios(30, '#3a1230', 260, 330)}${predios(22, '#1a0a1c', 120, 260)}</svg>
<div class="f" style="clip-path:polygon(60% 0,100% 0,100% 100%,46% 100%);background:radial-gradient(ellipse 55% 65% at 74% 42%,#b79bff 0,#5a2fd0 26%,#1c1250 58%,#07061a 100%)"></div>
<svg class="f" viewBox="0 0 1920 1080" style="clip-path:polygon(60% 0,100% 0,100% 100%,46% 100%);filter:drop-shadow(0 0 14px #c9b0ff)" fill="none" stroke="#f3ecff" stroke-width="5" stroke-linejoin="round">
  <polyline points="1500,0 1462,150 1528,210 1470,360 1540,430 1492,560"/><polyline points="1528,210 1620,290 1596,380" stroke-width="3"/>
  <polyline points="1790,0 1760,120 1812,200 1776,330" stroke-width="3"/><polyline points="1180,0 1210,110 1168,200" stroke-width="3"/></svg>
<img class="t" src="${arte('estrondo')}" style="height:800px;right:250px;top:150px;filter:brightness(.5) contrast(1.2) saturate(1.3) drop-shadow(0 0 26px #a884ff) drop-shadow(0 0 70px #6a3cff)">
<img class="t" src="${arte('carcara-lado')}" style="height:900px;left:560px;top:130px;filter:brightness(.55) saturate(.9) drop-shadow(0 0 40px #0008)">
<img class="t" src="${arte('carcara')}" style="height:1240px;left:40px;top:40px;filter:contrast(1.08) saturate(1.1) drop-shadow(0 0 50px #ff8a3c88)">
<div class="f" style="background:linear-gradient(98.2deg,#0000 52.7%,#fff 52.7% 53%,#0000 53%)"></div>
<div class="f" style="background:linear-gradient(180deg,#0006 0,#0000 22%,#0000 48%,#05040af2 86%)"></div>
<div class="t" style="left:0;right:0;bottom:146px;text-align:center;color:#fff;font:400 200px/1 Impact,'Arial Narrow',sans-serif;letter-spacing:.08em;padding-left:.08em;text-shadow:0 8px 50px #000">CARCARÁ</div>
<div class="t" style="left:0;right:0;bottom:92px;text-align:center;font:700 40px/1 'Avenir Next',sans-serif;letter-spacing:.5em;padding-left:.5em"><span style="color:#ffb648">PORTO ÁUREO</span><span style="color:#fff8"> · </span><span style="color:#b79bff">ASGARD</span></div>
<div class="t" style="left:0;right:0;bottom:42px;text-align:center;color:#fffc;font:500 26px/1 'Avenir Next',sans-serif;letter-spacing:.3em;padding-left:.3em">2 HERÓIS. 2 MUNDOS.</div>`;

const chrome = await abrirChrome();
try {
  await chrome.cdp('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  await chrome.roda(`document.open(); document.write(${JSON.stringify(html)}); document.close(); Promise.all([...document.images].map((i) => i.decode().catch(() => 0))).then(() => document.fonts.ready).then(() => 1)`);
  const png = join(AQUI, 'capa-arte-canva.png');
  writeFileSync(png, Buffer.from((await chrome.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  console.log(png);
} finally { chrome.fecha(); }
