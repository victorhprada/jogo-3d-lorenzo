import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';

const swap = (text: string, from: string, to: string) => {
  if (!text.includes(from)) throw new Error(`O jogo mudou: falta ${from.slice(0, 80)}`);
  return text.replace(from, () => to);
};
const about = 'Jogo 3D de ação no navegador: o soldado blindado Carcará voa e combate drones em Porto Áureo, uma cidade inventada. Esta versão de teste se passa no fim de tarde, com sol baixo, névoa dourada, desfoque de movimento e texturas fotográficas.';

/** Same page as the game, plus what this proof adds, so the two never drift apart. */
const page = () => {
  let html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  html = swap(html, '<title>Carcará: Porto Áureo</title>', `<title>Carcará no fim de tarde</title>\n<meta name="claude:search" content="${about}">`);
  // A sandboxed frame may refuse gamepads by throwing, which would stop the game loop.
  html = swap(html, '</head>', '<script>try { navigator.getGamepads(); } catch { navigator.getGamepads = () => []; }</script>\n</head>');
  html = swap(html, '<div class="hud" id="fps"></div>', '<div class="hud" id="fps"></div>\n<div class="hud" id="look" role="status" style="right:20px;top:38px;font-size:13px">Carregando fotos</div>');
  html = swap(html, '<p>No controle do PS5, aperte X para jogar.</p>', `<p>No controle do PS5, aperte X para jogar.</p>
  <p style="font-size:13px;max-width:60ch">Carros: Daniel Zhabotinsky e Dogan Ulus, <a style="color:inherit" href="https://github.com/vevalabs/openx-assets" target="_blank" rel="noopener">OpenX Assets</a>, sob <a style="color:inherit" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> e <a style="color:inherit" href="https://mozilla.org/MPL/2.0/" target="_blank" rel="noopener">MPL 2.0</a>, com cores e peças adaptadas. Fotos: Poly Haven, CC0.</p>`);
  return swap(html, '/src/main.ts', '/prova.ts');
};

/** The game's own sources, relit for late afternoon while they are bundled: the files on disk stay as they are. */
const EDITS: Record<string, [string, string][]> = {
  '/src/city/materials.ts': [
    // Low and almost in line with the avenue, ahead of the hero, so its light runs down the whole street.
    ['new THREE.Vector3(-0.58, 0.5, 0.64)', 'new THREE.Vector3(-0.012, 0.19, -1)'],
    // The city shadow map walks away from the sun, which now stands at the other end.
    ['shift = SUN.x / SUN.z, drop = (SUN.y / SUN.z) * cell', 'shift = -SUN.x / SUN.z, drop = -(SUN.y / SUN.z) * cell'],
    ['for (let z = h - 2; z >= 0; z--) for (let x = 0; x < w; x++) {\n    const u', 'for (let z = 1; z < h; z++) for (let x = 0; x < w; x++) {\n    const u'],
    ['o = (z + 1) * w + i;', 'o = (z - 1) * w + i;'],
    ['zenith: [0.1, 0.21, 0.45], middle: [0.3, 0.46, 0.7], haze: [0.62, 0.69, 0.76], warm: [1.05, 0.78, 0.52]', 'zenith: [0.09, 0.15, 0.32], middle: [0.27, 0.3, 0.42], haze: [0.56, 0.4, 0.29], warm: [2.4, 1.3, 0.56]'],
    ['pow(s, 40.) * .35;', 'pow(s, 40.) * .8;'],
    // Golden haze: closer, and it keeps thinning with height.
    ['pow(d * .00029, 1.45)', 'pow(d * .0009, 1.2)'],
    // Leaves glow through less, and warmer; more rooms have their lamps on.
    ['col * vec3(1.2, 1.25, .5) * (.12 + 1.1 * through)', 'col * vec3(1.35, .95, .3) * (.05 + .4 * through)'],
    ['shop > 0. ? .15 : .84', 'shop > 0. ? .1 : .62'],
    ['step(.86, fract(id * 41.)) * .4', 'step(.68, fract(id * 41.)) * .7'],
    ['density: 0.00035', 'density: 0.0009'],
    ['setRGB(0.58, 0.65, 0.71)', 'setRGB(0.85, 0.62, 0.4)'],
  ],
  // Far cars and collisions follow the sizes of the models in carros.ts.
  '/src/city/cars.ts': [['const SHAPES = [SEDAN, SUV, HATCH, VAN];', 'const SHAPES = [SEDAN, { ...SEDAN, roof: 1.33 }, HATCH, { ...VAN, roof: 1.93 }];']],
  '/src/city/city.ts': [['0xffe0bc, 4.6)', '0xffb070, 9.5)']],
  '/src/post.ts': [
    ["import * as THREE from 'three';", "import * as THREE from 'three';\nimport { shared as city, SUN } from './city/materials.ts';"],
    ['bloom = 0.1,', 'bloom = 0.16,'],
    ['const size = new THREE.Vector2();', `const size = new THREE.Vector2(), now4 = new THREE.Matrix4(), before = new THREE.Matrix4(), spot = new THREE.Vector3();
  let last = 0;`],
    ['tBright: { value: bright.texture }, uTime: time }', 'tBright: { value: bright.texture }, uTime: time, ...motion }'],
    ['const pass = (uniforms', 'const motion = { uBefore: { value: new THREE.Matrix4() }, uSpeed: { value: 0 }, uHero: { value: new THREE.Vector4() }, uSun: { value: new THREE.Vector3() } };\n  const pass = (uniforms'],
    ['vec3 glow(float level) {', `uniform mat4 uBefore; uniform float uSpeed; uniform vec4 uHero; uniform vec3 uSun;
float heroAt(vec2 uv) { return 1. - smoothstep(.75, 1.15, length((uv - uHero.xy) / uHero.zw)); }
/** The frame smeared along the way each point moved since the last one. The hero moves with the camera and stays sharp. */
vec3 frameAt(vec2 uv, float d) {
  vec4 was = uBefore * vec4(vec3((uv * 2. - 1.) * uTan, -1.) * d, 1.);
  vec2 move = was.w > 0. ? (uv - (was.xy / was.w * .5 + .5)) * uSpeed * (1. - heroAt(uv)) : vec2(0.);
  move *= min(1., .035 / max(length(move), 1e-5));
  vec3 sum = texture2D(tFrame, uv).rgb; float n = 1.;
  if (length(move / uPixel) < 1.) return sum;
  float turn = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  for (int i = 0; i < 9; i++) {
    vec2 at = clamp(uv + move * ((float(i) + turn) / 8. - .5), uPixel, 1. - uPixel); float w = 1. - heroAt(at);
    sum += min(texture2D(tFrame, at).rgb, vec3(12.)) * w; n += w;
  }
  return sum / n;
}
/** Light streaming from the sun past whatever stands before it. */
vec3 shafts(vec2 uv) {
  if (uSun.z <= 0.) return vec3(0.);
  vec2 way = (uSun.xy - uv) / 20.; vec3 sum = vec3(0.); float left = 1.;
  float turn = fract(sin(dot(gl_FragCoord.xy, vec2(39.3468, 11.135))) * 24634.6345);
  for (int i = 0; i < 20; i++) { vec2 at = uv + way * (float(i) + turn); left *= .93; sum += max(textureLod(tBright, clamp(at, 0., 1.), 1.).rgb - .9, 0.) * left; }
  return sum / 20. * uSun.z;
}
vec3 glow(float level) {`],
    ['vec3 c = texture2D(tFrame, vUv).rgb;\n  float d = depthAt(vUv), sum', 'float d = depthAt(vUv), sum'],
    ['float open = sum / total, light', 'vec3 c = frameAt(vUv, d);\n  float open = sum / total, light'],
    ['glow(4.) * .1, ${f(bloom)});', 'glow(4.) * .1, ${f(bloom)}) + shafts(vUv) * vec3(1., .74, .45) * .4;\n  // Cool shadows, warm lights, a little more colour.\n  float lum = dot(c, vec3(.3, .6, .1)); c = max(mix(vec3(lum), c, 1.1), 0.) * mix(vec3(.86, .93, 1.1), vec3(1.06, 1., .92), smoothstep(.02, .5, lum));'],
    ['renderer.setRenderTarget(frame);', `camera.updateMatrixWorld();
      now4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      motion.uBefore.value.multiplyMatrices(before, camera.matrixWorld);
      // The same smear at any frame rate; none after a pause or on the first frame.
      motion.uSpeed.value = last && now - last < 200 ? 14 / Math.max(now - last, 4) : 0;
      spot.copy(city.uFocus.value); spot.y += 1;
      const far = spot.distanceTo(camera.position);
      spot.applyMatrix4(now4);
      motion.uHero.value.set(spot.x * .5 + .5, spot.y * .5 + .5, 1.05 / (far * tan.value.x) * .5, 1.35 / (far * tan.value.y) * .5);
      spot.copy(SUN).multiplyScalar(2000).add(camera.position).applyMatrix4(camera.matrixWorldInverse);
      const ahead = THREE.MathUtils.smoothstep(-spot.z / 2000, .25, .7);
      spot.applyMatrix4(camera.projectionMatrix);
      motion.uSun.value.set(spot.x * .5 + .5, spot.y * .5 + .5, ahead);
      before.copy(now4); last = now;
      renderer.setRenderTarget(frame);`],
  ],
};
const relight = (code: string, id: string) => {
  const file = Object.keys(EDITS).find((k) => id.endsWith(k));
  return file && EDITS[file].reduce((text, [from, to]) => swap(text, from, to), code);
};

/** The game's models made in Blender, from ../public/modelos. Left out: its cars, which would take the place of those
 *  in carros.ts, and the soldiers that only modelo.html and prova.html show. */
const FOLDER = new URL('../public/modelos/', import.meta.url);
const models = () => existsSync(FOLDER) ? readdirSync(FOLDER).filter((name) => name.endsWith('.glb') && name !== 'carros.glb' && !name.startsWith('soldado-')) : [];
const modelos: Plugin = {
  name: 'game-models',
  transform: {
    order: 'pre',
    handler(code, id) {
      if (!/\/src\/.*\.ts$/.test(id.split('?')[0])) return;
      // The proof may live in a subfolder, so paths start at the page.
      const text = code.replace(/(['"`])\/modelos\//g, '$1./modelos/').replace("if (typeof document !== 'undefined' && cars.length) new GLTFLoader()", 'if (false) new GLTFLoader()');
      return text === code ? undefined : text;
    },
  },
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      const name = models().find((file) => request.url?.split('?')[0].endsWith(`/modelos/${file}`));
      if (!name) return next();
      response.setHeader('Content-Type', 'model/gltf-binary');
      response.end(readFileSync(new URL(name, FOLDER)));
    });
  },
  generateBundle() {
    for (const name of models()) this.emitFile({ type: 'asset', fileName: `modelos/${name}`, source: readFileSync(new URL(name, FOLDER)) });
  },
};

export default defineConfig({
  base: './',
  // main.ts only hands out its scene in development.
  define: { 'import.meta.env.DEV': 'true' },
  server: { fs: { allow: ['..'] } },
  build: { chunkSizeWarningLimit: 2000 },
  plugins: [{ name: 'game-page', transformIndexHtml: { order: 'pre', handler: page }, transform: { order: 'pre', handler: relight } }, modelos],
});
