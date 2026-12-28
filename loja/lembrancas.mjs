// Grava as lembranças dos itens da loja: os modelos 3D que o jogador abre no próprio aparelho, em public/loja.
// Um arquivo por item, <item>.glb; no iPhone o jogo converte na hora (src/shop/ar.ts). Os modelos estão em src/shop/keepsake.ts.
// Precisa do Playwright e do jogo aberto em outro terminal (npm run dev).
//   node loja/lembrancas.mjs            grava todos
//   node loja/lembrancas.mjs skin-gelo  grava só os pedidos
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const jogo = process.env.JOGO ?? 'http://localhost:5173/', pasta = fileURLToPath(new URL('../public/loja/', import.meta.url));
const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pagina = await navegador.newPage();
pagina.on('pageerror', (e) => console.error(e.message));
await pagina.goto(`${jogo}lembranca.html`);
const todos = await pagina.evaluate(async () => Object.keys((await import('/src/shop/catalog.ts')).CATALOG));
const pedidos = process.argv.slice(2);
for (const item of pedidos.length ? pedidos : todos) {
  if (!todos.includes(item)) throw new Error(`Item que não está no catálogo: ${item}`);
  await pagina.goto(`${jogo}lembranca.html?nome=${item}`);
  await pagina.waitForFunction(() => document.title === 'pronto', null, { timeout: 120000 });
  const bytes = Buffer.from(await pagina.evaluate(() => window.file()), 'base64');
  writeFileSync(join(pasta, `${item}.glb`), bytes);
  console.log(`${item}.glb`.padEnd(32), `${Math.round(bytes.length / 1024)} kB`);
}
await navegador.close();
