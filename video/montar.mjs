// Junta as cenas de video/cenas/ num vídeo por formato, com legendas. Uso: node video/montar.mjs [--cameras] [--rascunho]
// --cameras monta o segundo corte: primeira pessoa e outras câmeras.
// O ffmpeg daqui não escreve texto, então cada legenda é uma imagem transparente tirada pelo Chrome.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrirChrome, FORMATOS } from './capturar.mjs';
import { CENAS } from './cenas.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const FIM = 4; // segundos do cartão final
// `dura` numa legenda corta a cena antes do fim dela.
const CAMERAS = [
  ['orbita', { titulo: 'Carcará', linha: 'O jogo por outras câmeras' }],
  ['p1voo', { acima: 'Primeira pessoa', linha: 'De dentro do capacete, a 270 km/h', dura: 5 }],
  ['rasante', { linha: 'Voo rasante entre os prédios' }],
  ['p1combate', { acima: 'Primeira pessoa', linha: 'Mísseis, raio do peito e lasers' }],
  ['impacto', { linha: 'Mergulho com impacto, em câmera lenta' }],
  ['p1rota', { acima: 'Missão: Rota Veloz', linha: 'Atravesse os anéis contra o relógio', dura: 6.5 }],
  ['p1couracado', { acima: 'Missão: Couraçado', linha: 'Destrua a máquina blindada', dura: 5.5 }],
  ['drone', { linha: 'Uma ilha inteira para sobrevoar', dura: 4 }],
  ['p1enxame', { acima: 'Missão: Enxame · Estrondo', linha: 'Raio, arremesso e golpe supremo', dura: 6 }],
  ['asgardOrbita', { acima: 'Segundo mundo', linha: 'Asgard', dura: 4.5 }],
  [null, { titulo: 'Carcará', linha: '2 heróis · 2 mundos · 7 missões', fundo: true, dura: 3.5 }],
];
const cameras = process.argv.includes('--cameras');
const ROTEIRO = cameras ? CAMERAS : [
  ['abertura', { titulo: 'Carcará', linha: 'Sobrevoe Porto Áureo' }],
  ['voo', { linha: 'Voe a 270 km/h entre os prédios' }],
  ['mergulho', { linha: 'Mergulho com impacto' }],
  ['combate', { linha: 'Mísseis, raio do peito e lasers' }],
  ['couracado', { acima: 'Missão: Couraçado', linha: '7 tipos de missão pela cidade' }],
  ['rota', { acima: 'Missão: Rota Veloz', linha: 'Corra contra o relógio' }],
  ['estrondo', { acima: 'Segundo herói', linha: 'Estrondo e o Racha-Céu' }],
  ['enxame', { acima: 'Missão: Enxame', linha: 'Raio, arremesso e golpe supremo' }],
  ['asgard', { acima: 'Segundo mundo', linha: 'Asgard' }],
  ['asgard2', { linha: 'Troque de herói e de mundo quando quiser' }],
  [null, { titulo: 'Carcará', linha: '2 heróis · 2 mundos · 7 missões', fundo: true }],
];

const pagina = ({ titulo, acima, linha, fundo }, vertical) => `<style>
  body { margin: 0; height: 100vh; display: flex; flex-direction: column; color: #f6ead4; font: 700 ${vertical ? 22 : 26}px/1.3 "Avenir Next", system-ui, sans-serif;
    ${fundo ? 'background: #16143a; justify-content: center; align-items: center; text-align: center;'
    : titulo ? `justify-content: ${vertical ? 'flex-end' : 'center'}; padding: 0 6vw ${vertical ? '14vh' : 0}; background: linear-gradient(${vertical ? '0deg, #16143af2 0 22%, #16143a00 55%' : '90deg, #16143af2 0 30%, #16143a00 70%'});`
    : `align-items: center; padding-top: ${vertical ? 27 : 20}vh; text-align: center;`} }
  h1 { margin: 0; font-size: ${vertical ? 76 : 104}px; line-height: .95; letter-spacing: -.03em; }
  small { display: block; color: #ffb547; font-size: .65em; letter-spacing: .08em; text-transform: uppercase; }
  .faixa { padding: 10px 22px; background: #16143acc; max-width: 86vw; }
  h1 + p { margin: 14px 0 0; color: #ffb547; }
</style>${titulo ? `<h1>${titulo}</h1><p>${linha}</p>` : `<div class="faixa">${acima ? `<small>${acima}</small>` : ''}${linha}</div>`}`;

const rascunho = process.argv.includes('--rascunho'), chrome = await abrirChrome();
try {
  for (const [f, { width, height, scale }] of Object.entries(FORMATOS)) {
    await chrome.cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: rascunho ? scale / 3 : scale, mobile: false });
    await chrome.cdp('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    const entradas = [], filtros = [];
    for (const [i, [nome, legenda]] of ROTEIRO.entries()) {
      await chrome.roda(`document.open(); document.write(${JSON.stringify(pagina(legenda, f === 'v'))}); document.close(); document.fonts.ready.then(() => 1)`);
      const png = join(AQUI, 'cenas', `legenda-${i}-${f}.png`), dura = legenda.dura ?? (nome ? CENAS[nome].dura : FIM);
      writeFileSync(png, Buffer.from((await chrome.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
      const some = `fade=in:st=0.3:d=0.4:alpha=1${nome ? `,fade=out:st=${Math.min(dura, 4.6) - 0.6}:d=0.4:alpha=1` : ''}`;
      if (nome) {
        entradas.push('-i', join(AQUI, 'cenas', `${nome}-${f}${rascunho ? '-rascunho' : ''}.mp4`), '-loop', '1', '-framerate', '30', '-t', String(dura), '-i', png);
        filtros.push(`[${i * 2 + 1}]format=rgba,${some}[l${i}];[${i * 2}][l${i}]overlay=shortest=1,setsar=1[c${i}]`);
      } else {
        // O cartão final é a própria legenda, com fundo.
        entradas.push('-loop', '1', '-framerate', '30', '-t', String(dura), '-i', png, '-loop', '1', '-framerate', '30', '-t', String(dura), '-i', png);
        filtros.push(`[${i * 2}]format=yuv420p,scale=trunc(iw/2)*2:trunc(ih/2)*2,setsar=1,fade=in:st=0:d=0.4,fade=out:st=${dura - 0.6}:d=0.6[c${i}]`);
      }
    }
    const total = ROTEIRO.reduce((s, [nome, l]) => s + (l.dura ?? (nome ? CENAS[nome].dura : FIM)), 0);
    filtros.push(`${ROTEIRO.map((_, i) => `[c${i}]`).join('')}concat=n=${ROTEIRO.length},fade=in:st=0:d=0.5,format=yuv420p[v]`);
    const saida = join(AQUI, `carcara${cameras ? '-cameras' : ''}-${f === 'h' ? 'horizontal' : 'vertical'}${rascunho ? '-rascunho' : ''}.mp4`);
    // Trilha de silêncio: alguns aplicativos recusam vídeo sem áudio.
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...entradas, '-f', 'lavfi', '-t', String(total), '-i', 'anullsrc=r=44100:cl=stereo',
      '-filter_complex', filtros.join(';'), '-map', '[v]', '-map', `${ROTEIRO.length * 2}:a`, '-r', '30', '-c:v', 'libx264', '-crf', '24', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', saida], { stdio: 'inherit' });
    console.log(saida, `${total} s`);
  }
} finally { chrome.fecha(); }
