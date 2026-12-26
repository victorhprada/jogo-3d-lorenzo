// Imagens de antes e depois de um vilão, tiradas da página de teste do jogo (vilao.html), com a luz e a pele do jogo.
// Precisa de dois `npm run dev` abertos: um na versão antiga (por exemplo, um `git worktree` da main) e outro na nova.
//   node modelos-de-teste/antes-depois.cjs ferrugem http://localhost:5182 http://localhost:5181
// Grava modelos-de-teste/antes-depois/<nome>-<vista>-<formato>.png: frente e costas, deitado (3840x2160) e em pé (2160x3840).
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const [, , nome, antes, depois] = process.argv;
if (!depois) { console.error('uso: node antes-depois.cjs <nome> <endereço de antes> <endereço de depois>'); process.exit(1); }
const pasta = path.join(__dirname, 'antes-depois');
fs.mkdirSync(pasta, { recursive: true });
const VISTAS = { frente: 'giro=25', costas: 'giro=205' };
const FORMATOS = { deitado: { w: 1920, h: 1080, lado: 'row' }, 'em-pe': { w: 1080, h: 1920, lado: 'column' } };
const ESPERA = 9000; // ms para o modelo carregar e a pose assentar

(async () => {
  const navegador = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [vista, giro] of Object.entries(VISTAS)) {
    for (const [formato, { w, h, lado }] of Object.entries(FORMATOS)) {
      const [pw, ph] = lado === 'row' ? [w / 2, h] : [w, h / 2];
      const fotos = [];
      for (const base of [antes, depois]) {
        const pagina = await navegador.newPage({ viewport: { width: pw, height: ph }, deviceScaleFactor: 2 });
        pagina.on('pageerror', (e) => console.log('ERRO', base, e.message));
        await pagina.goto(`${base}/vilao.html?nome=${nome}&${giro}&perto=0.85`);
        await pagina.waitForTimeout(ESPERA);
        fotos.push((await pagina.screenshot()).toString('base64'));
        await pagina.close();
      }
      const folha = await navegador.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
      await folha.setContent(`<style>
        body { margin: 0; display: flex; flex-direction: ${lado}; font: 700 30px/1 system-ui, sans-serif; letter-spacing: .14em; }
        div { position: relative; width: ${pw}px; height: ${ph}px; background-size: cover; }
        div + div { box-shadow: 0 0 0 2px #fff; }
        b { position: absolute; left: 36px; top: 36px; padding: 14px 20px 12px; border-radius: 6px; color: #fff; background: #16181dcc; }
        div + div b { color: #16181d; background: #ffd24a; }
      </style>${fotos.map((f, i) => `<div style="background-image:url(data:image/png;base64,${f})"><b>${i ? 'DEPOIS' : 'ANTES'}</b></div>`).join('')}`);
      const arquivo = path.join(pasta, `${nome}-${vista}-${formato}.png`);
      await folha.screenshot({ path: arquivo });
      await folha.close();
      console.log(arquivo);
    }
  }
  await navegador.close();
})();
