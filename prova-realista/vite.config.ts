import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const swap = (text: string, from: string, to: string) => {
  if (!text.includes(from)) throw new Error(`../index.html mudou: falta ${from}`);
  return text.replace(from, () => to);
};
const about = 'Jogo 3D de ação no navegador: o soldado blindado Carcará voa e combate drones em Porto Áureo, uma cidade inventada. Esta versão de teste usa texturas fotográficas e a luz de um céu real; a tecla G alterna com o visual original.';

/** Same page as the game, plus what this proof adds, so the two never drift apart. */
const page = () => {
  let html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  html = swap(html, '<title>Carcará: Porto Áureo</title>', `<title>Carcará realista</title>\n<meta name="claude:search" content="${about}">`);
  // A sandboxed frame may refuse gamepads by throwing, which would stop the game loop.
  html = swap(html, '</head>', '<script>try { navigator.getGamepads(); } catch { navigator.getGamepads = () => []; }</script>\n</head>');
  html = swap(html, '<dt>Esc</dt>', '<dt>G</dt><dt></dt><dd>Comparar: visual realista ou original</dd>\n    <dt>Esc</dt>');
  html = swap(html, '<div class="hud" id="fps"></div>', '<div class="hud" id="fps"></div>\n<div class="hud" id="look" role="status" style="right:20px;top:38px;font-size:13px">Carregando fotos</div>');
  return swap(html, '/src/main.ts', '/prova.ts');
};

export default defineConfig({
  base: './',
  // main.ts only hands out its scene in development.
  define: { 'import.meta.env.DEV': 'true' },
  server: { fs: { allow: ['..'] } },
  build: { chunkSizeWarningLimit: 2000 },
  plugins: [{ name: 'game-page', transformIndexHtml: { order: 'pre', handler: page } }],
});
