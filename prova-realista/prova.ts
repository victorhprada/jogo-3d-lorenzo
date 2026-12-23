import '../src/main.ts';
import * as THREE from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { ASGARD } from '../src/city/layout.ts';
import { SUN } from '../src/city/materials.ts';
import { plant } from './arvores.ts';
import { drive } from './carros.ts';

/** Swaps the drawn surfaces and sky of the running game for photographs. The game's own files stay as they are. */
const { scene } = (window as unknown as { game: { scene: THREE.Scene } }).game;
const look = document.getElementById('look')!;

const swap = (text: string, from: string, to: string) => {
  if (!text.includes(from)) throw new Error(`Shader do jogo mudou: falta "${from.slice(0, 60)}"`);
  return text.replace(from, () => to);
};
const cut = (text: string, from: string, until: string, to: string) => {
  const a = text.indexOf(from), b = text.indexOf(until, a);
  if (a < 0 || b < 0) throw new Error(`Shader do jogo mudou: falta "${from.slice(0, 60)}"`);
  return text.slice(0, a) + to + text.slice(b);
};

const textures = new THREE.TextureLoader();
const photo = (name: string, colour = false) => textures.loadAsync(`./tex/${name}.jpg`).then((t) => {
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (colour) t.colorSpace = THREE.SRGBColorSpace;
  return { value: t };
});

/** Tints of an afternoon photo turned to evening: away from the sun and towards it. */
const DUSK = [0.4, 0.42, 0.55], GOLD = [1.7, 0.92, 0.42];
/** The photographed sky without its surroundings: the church is covered with clouds mirrored from both sides, the view
 *  starts above the trees, and the brightest clouds turn to the game's sun. Below the horizon: street colour. */
function createSky(source: THREE.DataTexture) {
  const { width: w, height: h, data } = source.image as { width: number; height: number; data: Float32Array };
  const out = new Uint16Array(w * h * 4), half = THREE.DataUtils.toHalfFloat, TREES = 17, CHURCH = Math.round(w * 0.77), SUN_AT = 0.594;
  const turn = Math.round((Math.atan2(SUN.z, SUN.x) / (Math.PI * 2) + 0.5 - SUN_AT) * w);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + (x + turn + w) % w) * 4, up = ((y + 0.5) / h - 0.5) * 180;
    const row = Math.min(h - 1, Math.floor((0.5 - (TREES + up * (1 - TREES / 90)) / 180) * h)) * w;
    const k = THREE.MathUtils.smoothstep(x, CHURCH, w - 1), a = x < CHURCH ? x : 2 * CHURCH - x, b = x < CHURCH ? x : w - x - 1;
    const lon = ((x + turn + w) % w + 0.5) / w * Math.PI * 2 - Math.PI, lat = up * Math.PI / 180;
    const s = Math.max(0, Math.cos(lat) * (Math.cos(lon) * SUN.x + Math.sin(lon) * SUN.z) + Math.sin(lat) * SUN.y), gold = s ** 3;
    for (let c = 0; c < 3; c++) {
      const sky = Math.min(6, data[(row + a) * 4 + c]) * (1 - k) + Math.min(6, data[(row + b) * 4 + c]) * k;
      out[o + c] = half(up > 0 ? sky * (DUSK[c] + (GOLD[c] - DUSK[c]) * gold) : [0.2, 0.16, 0.12][c]);
    }
    out[o + 3] = 15360;
  }
  const texture = new THREE.DataTexture(out, w, h, THREE.RGBAFormat, THREE.HalfFloatType, THREE.EquirectangularReflectionMapping);
  texture.wrapS = THREE.RepeatWrapping;
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

const PHOTO = /* glsl */`
/** Lays a photo over the game's own colour: only its pattern counts, relative to its average (the last mipmap). */
void photo(inout vec3 col, sampler2D d, sampler2D n, vec2 uv, vec3 T, vec3 B, float bump, float contrast) {
  col *= pow(texture2D(d, uv).rgb / textureLod(d, uv, 10.).rgb, vec3(contrast));
  vec3 t = texture2D(n, uv).xyz * 2. - 1.;
  gN = normalize(gN + (T * t.x + B * t.y) * bump);
}
`;

function groundShader(s: string) {
  s = swap(s, 'void asphalt(', `uniform sampler2D uAsphalt, uAsphaltN, uAsphaltR, uPaving, uPavingN, uPavingR;\n${PHOTO}void asphalt(`);
  s = swap(s, 'gRough = .82 + .12 * fine.b;', `photo(col, uAsphalt, uAsphaltN, p / 2.2, vec3(1., 0., 0.), vec3(0., 0., 1.), 1.2, 1.7);
  gRough = texture2D(uAsphaltR, p / 2.2).g;`);
  s = cut(s, 'float joint = max(rep(p.x + shift', 'col = (vStyle', 'float joint = 0., tone = .5, n = 0.;\n  ');
  return swap(s, 'gRough = .85;', `photo(col, uPaving, uPavingN, p / 2.4, vec3(1., 0., 0.), vec3(0., 0., 1.), 1., 1.3);
  gRough = texture2D(uPavingR, p / 2.4).g;`);
}
function facadeShader(s: string) {
  s = swap(s, 'vec3 goods(', `uniform sampler2D uBrick, uBrickN, uPaving, uPavingN, uTile, uTileN;\n${PHOTO}vec3 goods(`);
  s = cut(s, 'float course = floor(uv.y / .076)', '} else if (!glass) {', 'photo(col, uBrick, uBrickN, uv / 3., T, vec3(0., 1., 0.), 1., 1.);\n  ');
  // Paving slabs in a running bond read as ashlar at twice their size.
  s = cut(s, 'float tall = base > 0.', 'col *= (.74 + .52 * mid.b)', `if (modern) photo(col, uTile, uTileN, uv / 3.6, T, vec3(0., 1., 0.), 1., 1.2);
    else photo(col, uPaving, uPavingN, uv / 3.72, T, vec3(0., 1., 0.), 1., 1.3);
  }
  `);
  return swap(s, 'gRough = metal > 0. ? .5 : .88;', `if (metal < .5) photo(col, uPaving, uPavingN, uv / 3.72, vec3(-N.z, 0., N.x), vec3(0., 1., 0.), .8, 1.2);
    gRough = metal > 0. ? .5 : .88;`);
}

async function start() {
  const [asphalt, asphaltN, asphaltR, paving, pavingN, pavingR, tile, tileN, brick, brickN, hdr] = await Promise.all([
    photo('asphalt_03_diff', true), photo('asphalt_03_nor_gl'), photo('asphalt_03_rough'),
    photo('concrete_pavement_diff', true), photo('concrete_pavement_nor_gl'), photo('concrete_pavement_rough'),
    photo('concrete_tile_facade_diff', true), photo('concrete_tile_facade_nor_gl'),
    photo('brick_wall_006_diff', true), photo('brick_wall_006_nor_gl'),
    new HDRLoader().setDataType(THREE.FloatType).loadAsync('./tex/ceu.hdr'),
  ]);
  const uniforms = {
    uAsphalt: asphalt, uAsphaltN: asphaltN, uAsphaltR: asphaltR, uPaving: paving, uPavingN: pavingN, uPavingR: pavingR,
    uTile: tile, uTileN: tileN, uBrick: brick, uBrickN: brickN,
  };
  const sky = createSky(hdr);

  const patched = new Set<THREE.Material>();
  let dome: THREE.Mesh | undefined;
  scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || Array.isArray(o.material)) return;
    const material = o.material as THREE.Material;
    if (material instanceof THREE.ShaderMaterial && material.fragmentShader.includes('vec3 d = normalize(vDir)')) dome = o;
    const key = material.customProgramCacheKey(), edit = key.includes('void asphalt(') ? groundShader : key.includes('vec3 goods(') ? facadeShader : null;
    if (!edit || patched.has(material)) return;
    patched.add(material);
    const compile = material.onBeforeCompile;
    material.onBeforeCompile = (shader, r) => {
      compile.call(material, shader, r);
      Object.assign(shader.uniforms, uniforms);
      shader.fragmentShader = edit(shader.fragmentShader);
    };
    material.customProgramCacheKey = () => `${key} photo`;
  });
  if (!dome || patched.size !== 2) throw new Error('A cidade do jogo mudou: chão, fachadas ou céu não encontrados.');

  const drawn = dome.material as THREE.ShaderMaterial, clouds = drawn.clone();
  clouds.uniforms = { ...drawn.uniforms, uSky: { value: sky } };
  clouds.fragmentShader = cut(swap(drawn.fragmentShader, 'varying vec3 vDir;', 'varying vec3 vDir;\nuniform sampler2D uSky;'), 'if (d.y > .015) {', 'gl_FragColor', `if (d.y > 0.) {
    // Noise bends the lookup, which gives the 1K photo finer cloud edges than its own pixels.
    vec2 q = d.xz / (d.y + .2), bend = (noise(q * .31).rb - .5) * .010 + (noise(q * 1.3).br - .5) * .004;
    vec2 at = vec2(atan(d.z, d.x) / 6.28318531 + .5, asin(d.y) / 3.14159265 + .5) + bend * vec2(1., .7);
    vec3 cloud = textureLod(uSky, at, 0.).rgb * .72;
    c = mix(c, cloud + vec3(1., .86, .62) * (pow(s, 900.) * 3. + pow(s, 40.) * .35), smoothstep(.0, .16, d.y));
  }
  `);

  dome.material = clouds;
  scene.environment = sky;
  scene.environmentIntensity = 0.55;
  for (const material of patched) material.needsUpdate = true;
  const [trees, cars] = await Promise.all([plant(scene, swap), drive(scene, swap)]);
  console.info(`Triângulos: árvore ${trees.join(', ')}; carros ${cars.join(', ')}`);
  look.textContent = '';
}
// The photographs are of a city: Asgard keeps the game's own surfaces.
if (ASGARD) look.textContent = '';
else start().catch((e) => { look.textContent = 'Fotos não carregaram; visual simples'; console.error(e); });
