// Surface of the villains: wear, dirt and grain worked out by the graphics card, on top of the colours painted in Blender.
// The files stay small and the detail stays sharp up close. Each villain has a file in skins/.
import * as THREE from 'three';
import { createShipMaterial } from '../combat/ships.ts';
import { lobisomem } from './skins/lobisomem.ts';
import { mula } from './skins/mula.ts';
import { iara } from './skins/iara.ts';
import { curupira } from './skins/curupira.ts';
import { skrymir } from './skins/skrymir.ts';
import { hugi } from './skins/hugi.ts';
import { elli } from './skins/elli.ts';
import { utgarda } from './skins/utgarda.ts';
import { cabra } from './skins/cabra.ts';
import { vaqueiro } from './skins/vaqueiro.ts';
import { mae } from './skins/mae.ts';
import { boi } from './skins/boi.ts';
import { anoes } from './skins/anoes.ts';
import { baugi } from './skins/baugi.ts';
import { gunnlod } from './skins/gunnlod.ts';
import { bragi } from './skins/bragi.ts';
import { perna } from './skins/perna.ts';
import { fulo } from './skins/fulo.ts';
import { pisa } from './skins/pisa.ts';
import { romao } from './skins/romao.ts';
import { ran } from './skins/ran.ts';
import { garm } from './skins/garm.ts';
import { nott } from './skins/nott.ts';
import { surt } from './skins/surt.ts';
import { alamoa } from './skins/alamoa.ts';
import { barba } from './skins/barba.ts';
import { caninana } from './skins/caninana.ts';
import { cobra } from './skins/cobra.ts';
import { treze } from './skins/treze.ts';
import { leppa } from './skins/leppa.ts';
import { gato } from './skins/gato.ts';
import { gryla } from './skins/gryla.ts';
import { velha } from './skins/velha.ts';
import { alviss } from './skins/alviss.ts';
import { boitata } from './skins/boitata.ts';
import { boto } from './skins/boto.ts';
import { cuca } from './skins/cuca.ts';
import { eclipse } from './skins/eclipse.ts';
import { fenrir } from './skins/fenrir.ts';
import { ferrugem } from './skins/ferrugem.ts';
import { jormungandr } from './skins/jormungandr.ts';
import { logi } from './skins/logi.ts';
import { loki } from './skins/loki.ts';
import { mapinguari } from './skins/mapinguari.ts';
import { matinta } from './skins/matinta.ts';
import { miragem } from './skins/miragem.ts';
import { hel } from './skins/hel.ts';
import { hrungnir } from './skins/hrungnir.ts';
import { hrym } from './skins/hrym.ts';
import { nidhogg } from './skins/nidhogg.ts';
import { papao } from './skins/papao.ts';
import { tenaz } from './skins/tenaz.ts';
import { skoll } from './skins/skoll.ts';
import { thjazi } from './skins/thjazi.ts';
import { thrym } from './skins/thrym.ts';
import { noel } from './skins/noel.ts';
import { vespeira } from './skins/vespeira.ts';

/**
 * parts: materials of the Blender script that the code tells apart, with `is(k_name)`, a dash written as _.
 * code: GLSL that changes `paint` (linear colour), `rough`, `metal` and `height` (metres, for the relief), and may set `skinGlow`, the light the spot gives off. Parts that glow with 1.5 or more skip it; weaker ones arrive from the file as 1. It reads:
 *   p      point in the part, in metres of the model (about 2 m tall), y up
 *   edge   0..1, on bevels and tight curves
 *   shade  how light this spot was painted against the rest of its material: multiply new colours by it to keep the shadows in the gaps
 *   fine   1 up close, 0 where details of a few millimetres would flicker
 *   noise(vec3), fbm(vec3)   0..1, mostly around 0.5
 */
export interface Skin { parts: string[]; code: string }

export const SKINS: Record<string, Skin | undefined> = { gryla, gato, leppa, treze, cobra, caninana, barba, alamoa, surt, nott, garm, ran, romao, pisa, fulo, perna, bragi, gunnlod, baugi, anoes, noel, boi, mae, vaqueiro, cabra, utgarda, elli, hugi, skrymir, curupira, iara, mula, lobisomem, velha, alviss: { ...alviss, code: `const float ember = 1.;${alviss.code}` }, boitata: { ...boitata, code: `const float ember = 1.;${boitata.code}` }, boto, cuca, eclipse, fenrir, ferrugem, jormungandr, logi: { ...logi, code: `const float ember = 1.;${logi.code}` }, loki, mapinguari, matinta, miragem, nidhogg, hrungnir, hrym, hel, tenaz, thjazi, thrym, vespeira, papao, skoll };

/** For each corner of a mesh: which part of the skin it is, -1 for none, and the usual lightness of that part. */
export function skinOf(mesh: THREE.Mesh, skins = SKINS): Float32Array {
  const { name } = mesh.material as THREE.Material, dash = name.indexOf('-'), color = mesh.geometry.getAttribute('color');
  const kind = skins[name.slice(0, dash).toLowerCase()]?.parts.indexOf(name.slice(dash + 1)) ?? -1, n = mesh.geometry.getAttribute('position').count;
  // Textured models have no painted corners: their usual lightness is 1.
  const light = !color ? new Float32Array(n).fill(1) : Float32Array.from({ length: n }, (_, i) => color.getX(i) * 0.3 + color.getY(i) * 0.6 + color.getZ(i) * 0.1).sort();
  const usual = Math.max(light[n >> 1], 1e-4), out = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { out[i * 2] = kind; out[i * 2 + 1] = usual; }
  return out;
}

const COMMON = /* glsl */`
varying vec3 vSpot; varying vec2 vSkin;
vec3 skinGlow = vec3(0.);
float hash(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f *= f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { return noise(p) * .5 + noise(p * 2.03 + 5.) * .3 + noise(p * 4.1 + 9.) * .2; }
bool is(float kind) { return abs(vSkin.x - kind) < .5; }
`;

/** The material of a villain. Without a skin of its own, the same as that of the ships. */
export function createSkin(name: string, skins = SKINS) {
  const material = createShipMaterial(), skin = skins[name];
  if (!skin) return material;
  const paintShip = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    paintShip.call(material, shader, renderer);
    const kinds = skin.parts.map((part, i) => `const float k_${part.replaceAll('-', '_')} = ${i}.;`).join('\n');
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aSkin; varying vec3 vSpot; varying vec2 vSkin;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSpot = position; vSkin = aSkin;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${COMMON}${kinds}
void wear(inout vec3 paint, inout float rough, inout float metal, inout float height, vec3 p, float edge, float shade, float fine) {${skin.code}
}`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
float skinHeight = 0.;
{
  vec3 along = fwidth(vSpot);
  float step_ = max(length(along), 1e-6), bend = length(fwidth(normalize(vNormal))) / step_;
  if (vSkin.x > -.5 && vMat.z < 1.5) wear(diffuseColor.rgb, roughnessFactor, metalnessFactor, skinHeight, vSpot,
    smoothstep(6., 30., bend), clamp(dot(diffuseColor.rgb, vec3(.3, .6, .1)) / vSkin.y, .2, 1.4), 1. - smoothstep(.002, .008, step_));
  roughnessFactor = clamp(roughnessFactor, .05, 1.); metalnessFactor = clamp(metalnessFactor, 0., 1.);
}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += skinGlow;')
      // The relief: the normal leans away from where the height rises on the screen.
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  vec3 ex = dFdx(vViewPosition), ey = dFdy(vViewPosition), rx = cross(ey, normal), ry = cross(normal, ex);
  float scale = length(ex) / max(length(dFdx(vSpot)), 1e-6), det = dot(ex, rx) * faceDirection;
  vec2 rise = clamp(vec2(dFdx(skinHeight), dFdy(skinHeight)) * scale, -length(ex) * .7, length(ex) * .7);
  normal = normalize(abs(det) * normal + sign(det) * (rise.x * rx + rise.y * ry));
}`);
  };
  material.customProgramCacheKey = () => `skin ${name}`;
  return material;
}
/** Those made of fire, with their fire out, and Alvíss as the sun leaves him. */
export function createCold(name: 'boitata' | 'logi' | 'alviss') {
  const skin = { boitata, logi, alviss }[name], material = createSkin(name, { [name]: { ...skin, code: `const float ember = 0.;${skin.code}` } });
  material.customProgramCacheKey = () => `skin ${name} cold`;
  return material;
}
