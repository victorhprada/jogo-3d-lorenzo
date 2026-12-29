// Gera o ícone do jogo a partir dos modelos 3D. A cena e as versões estão em src/icon.ts.
// Precisa do Playwright e do jogo aberto em outro terminal (npm run dev).
//   node capas/icone.mjs <pasta> <versao...>   grava <versao>.png, com 1024 de lado, para comparar
//   node capas/icone.mjs --usar <versao>       troca o ícone do jogo: public/icone.png, public/icone-192.png e o do topo da release, public/icone-136.webp
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const [onde, ...versoes] = process.argv.slice(2), usar = onde === '--usar';
if (!versoes.length || (usar && versoes.length > 1)) throw new Error('Uso: node capas/icone.mjs <pasta> <versao...> ou --usar <versao>');
const publico = fileURLToPath(new URL('../public/', import.meta.url));

const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
await Promise.all(versoes.map(async (versao) => {
  const pagina = await navegador.newPage();
  pagina.on('pageerror', (e) => console.error(versao, e.message));
  await pagina.goto(`${process.env.JOGO ?? 'http://localhost:5173/'}icone.html?versao=${versao}`);
  await pagina.waitForFunction(() => document.title === 'pronto', null, { timeout: 120000 });
  const grava = async (arquivo, lado) => {
    // Desenhada grande e reduzida: as linhas finas ficam lisas.
    const png = await pagina.evaluate(([lado, webp]) => {
      const menor = Object.assign(document.createElement('canvas'), { width: lado, height: lado }), c = menor.getContext('2d');
      c.imageSmoothingQuality = 'high';
      c.drawImage(document.querySelector('canvas'), 0, 0, lado, lado);
      return menor.toDataURL(webp ? 'image/webp' : 'image/png', 0.9);
    }, [lado, arquivo.endsWith('.webp')]);
    writeFileSync(arquivo, Buffer.from(png.split(',')[1], 'base64'));
  };
  if (usar) for (const [nome, lado] of [['icone.png', 512], ['icone-192.png', 192], ['icone-136.webp', 136]]) await grava(join(publico, nome), lado);
  else await grava(join(onde, `${versao}.png`), 1024);
}));
await navegador.close();
