// Grava as ilustrações dos livros dos personagens em public/livros, com fundo transparente. As cenas estão em src/books/scenes.ts.
// Precisa do Playwright e do jogo aberto em outro terminal (npm run dev).
//   node capas/gravuras.mjs                   grava todas
//   node capas/gravuras.mjs fenrir-filhote    grava só as pedidas
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const pagina_ = `${process.env.JOGO ?? 'http://localhost:5173/'}gravura.html`, pasta = new URL('../public/livros/', import.meta.url);
const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pagina = await navegador.newPage();
pagina.on('pageerror', (e) => console.error(e.message));
pagina.on('console', (m) => { if (m.type() === 'error') console.error(m.text()); });
const abre = async (nome) => { await pagina.goto(nome ? `${pagina_}?nome=${nome}` : pagina_); await pagina.waitForFunction(() => document.title === 'pronto', null, { timeout: 180000 }); };
await abre();
const todas = await pagina.evaluate(() => window.pictures), pedidas = process.argv.slice(2);
for (const nome of pedidas.length ? pedidas : todas) {
  if (!todas.includes(nome)) throw new Error(`Ilustração que não existe: ${nome}`);
  await abre(nome);
  // Desenhada com o dobro do tamanho e reduzida: as linhas finas ficam lisas.
  const webp = await pagina.evaluate(() => {
    const de = document.querySelector('canvas'), para = Object.assign(document.createElement('canvas'), { width: de.width / 2, height: de.height / 2 }), c = para.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(de, 0, 0, para.width, para.height);
    return para.toDataURL('image/webp', 0.35);
  });
  const bytes = Buffer.from(webp.split(',')[1], 'base64');
  writeFileSync(fileURLToPath(new URL(`${nome}.webp`, pasta)), bytes);
  console.log(`${nome}.webp`.padEnd(28), `${Math.round(bytes.length / 1024)} kB`);
}
await navegador.close();
