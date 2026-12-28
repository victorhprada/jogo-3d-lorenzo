// A keepsake of each thing of the shop: a small statue on a base, to take out of the game and look at on a table.
// Only plain materials and pictures, no shader of the game, so that it can be saved as a file: loja/lembrancas.mjs writes them to public/loja, and ar.ts opens them.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { shipParts } from '../combat/ships.ts';
import type { Input, World } from '../contracts.ts';
import { CARCARA, loadArmour } from '../hero/blender-armour.ts';
import { dyed } from '../hero/dye.ts';
import { createHero } from '../hero/hero.ts';
import { itemOf, type Badge, type Companion, type Emblem, type ItemId, type Skin, type Trail } from './catalog.ts';
import { createMedal, outlines } from './medal.ts';

/** Metres: the widest a keepsake is, and the radius and height of its base. */
export const SIZE = 0.16, BASE = 0.075, STEP = 0.012;

const gold = () => new THREE.MeshStandardMaterial({ color: 0xffc552, metalness: 1, roughness: 0.3 });
const glass = (color: number) => new THREE.MeshPhysicalMaterial({ color, metalness: 0.15, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 });
const shining = (color: THREE.ColorRepresentation, strength = 1.5) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: strength, roughness: 0.4 });

/** The base every keepsake stands on: dark, with a golden edge. The top is at y = STEP. */
function base() {
  const group = new THREE.Group();
  group.add(new THREE.Mesh(new THREE.CylinderGeometry(BASE, BASE * 1.06, STEP, 48).translate(0, STEP / 2, 0), new THREE.MeshStandardMaterial({ color: 0x16143a, metalness: 0.4, roughness: 0.45 })));
  group.add(new THREE.Mesh(new THREE.TorusGeometry(BASE * 0.97, STEP * 0.22, 8, 48).rotateX(Math.PI / 2).translate(0, STEP, 0), gold()));
  return group;
}

/** Files do not keep copies made by the graphics card: each copy becomes its own shape, all in one mesh. */
function plain(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof THREE.InstancedMesh)) return;
    const matrix = new THREE.Matrix4(), copies = Array.from({ length: o.count }, (_, i) => { o.getMatrixAt(i, matrix); return (o.geometry as THREE.BufferGeometry).clone().applyMatrix4(matrix); });
    const mesh = new THREE.Mesh(mergeGeometries(copies)!, o.material);
    mesh.applyMatrix4(o.matrix);
    o.parent!.add(mesh);
    o.removeFromParent();
  });
  // A relief that is only in the light does not go into a file either, nor a picture worked out in code.
  root.traverse((o) => {
    const material = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
    if (!material) return;
    material.bumpMap = null;
    if (material.roughnessMap instanceof THREE.DataTexture) material.roughnessMap = null;
    material.needsUpdate = true;
  });
  return root;
}

/** The medal leans back on a golden prop. */
function badge(item: Badge) {
  const group = new THREE.Group(), medal = plain(createMedal(item)), lean = -0.22;
  medal.scale.setScalar(SIZE);
  medal.rotation.x = lean;
  medal.position.set(0, STEP + Math.cos(lean) * SIZE / 2 - 0.002, 0.01);
  const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, SIZE * 0.62, 8), gold());
  prop.position.set(0, STEP + SIZE * 0.28, -0.03);
  prop.rotation.x = 0.45;
  group.add(medal, prop);
  return group;
}

/** The emblem in relief on a round plaque of enamel, like a trophy. */
function emblem({ path, color }: Emblem) {
  const group = new THREE.Group(), plaque = new THREE.Group(), turned = (profile: [number, number][], material: THREE.Material) => new THREE.Mesh(new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(r, z)), 56).rotateX(Math.PI / 2), material);
  plaque.add(turned([[0, -0.05], [0.46, -0.05], [0.5, -0.02], [0.5, 0.03], [0.485, 0.05], [0.455, 0.05], [0.44, 0.035], [0.43, 0.02]], gold()));
  plaque.add(turned([[0.44, 0.022], [0.3, 0.03], [0, 0.034]], glass(0x16143a)));
  const art = 0.6, front = new THREE.MeshPhysicalMaterial({ color, metalness: 0.55, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 });
  const relief = (depth: number, grow: number, material: THREE.Material, z: number) => {
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(outlines(path), { depth, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01 + grow, bevelOffset: grow, bevelSegments: 2, curveSegments: 8 }), material);
    mesh.scale.set(art, art, 1);
    mesh.position.z = z;
    plaque.add(mesh);
  };
  relief(0.02, 0.022, gold(), 0.03); // the golden rim around it
  relief(0.035, 0, front, 0.04);
  plaque.scale.setScalar(SIZE);
  plaque.rotation.x = -0.12;
  plaque.position.y = STEP + 0.02 + SIZE / 2;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.014, 0.03, 16).translate(0, STEP + 0.015, 0), gold());
  group.add(plaque, neck);
  return group;
}

/** The small ship, repainted as in the game, floats over the base on a clear rod and a ring of light. */
async function companion({ ship, paint, glow }: Companion) {
  const group = new THREE.Group(), parts = shipParts((await new GLTFLoader().loadAsync(`${import.meta.env.BASE_URL}modelos/${ship}.glb`)).scene);
  // The paint of the game is in a shader; here it goes into the colours of the corners.
  const colors = parts.hull.getAttribute('color'), friend = new THREE.Color(paint), c = new THREE.Color();
  for (let i = 0; i < colors.count; i++) {
    c.fromBufferAttribute(colors, i);
    const most = Math.max(c.r, c.g, c.b), least = Math.min(c.r, c.g, c.b), t = THREE.MathUtils.smoothstep((most - least) / Math.max(most, 0.001), 0.18, 0.4);
    c.lerp(friend.clone().multiplyScalar(THREE.MathUtils.clamp(most * 2.6 + 0.08, 0, 1)), t);
    colors.setXYZ(i, c.r, c.g, c.b);
  }
  parts.hull.deleteAttribute('aMat');
  parts.lamps?.deleteAttribute('aCentre');
  const body = new THREE.Group();
  body.add(new THREE.Mesh(parts.hull, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.45 })));
  if (parts.lamps) body.add(new THREE.Mesh(parts.lamps, shining(glow, 2)));
  const box = new THREE.Box3().setFromBufferAttribute(parts.hull.getAttribute('position') as THREE.BufferAttribute), size = box.getSize(new THREE.Vector3()), middle = box.getCenter(new THREE.Vector3());
  const scale = SIZE / Math.max(size.x, size.z), high = STEP + 0.05;
  body.scale.setScalar(scale);
  // Ships come out of Blender looking at -Y, which the game turns to its own front; here the nose points at whoever looks.
  body.position.set(-middle.x * scale, high - box.min.y * scale, -middle.z * scale);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.05, 8).translate(0, STEP + 0.025, 0), new THREE.MeshStandardMaterial({ color: 0xcfd8e6, roughness: 0.15, metalness: 0.2 }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(Math.min(size.x, size.z) * scale * 0.3, 0.0025, 8, 40).rotateX(Math.PI / 2).translate(0, STEP + 0.03, 0), shining(glow, 2.5));
  group.add(body, rod, ring);
  return group;
}

/** A trail cannot stand still: its keepsake is a ribbon of its colours that climbs in a spiral to a bright head. */
function trail({ color, second, style }: Trail) {
  const group = new THREE.Group(), turns = 1.6, rings = 90, sides = 10, tall = SIZE * 1.05, from = new THREE.Color(color), to = new THREE.Color(second ?? color);
  const at = (t: number) => new THREE.Vector3(Math.cos(t * turns * Math.PI * 2) * BASE * 0.6 * (1 - t * 0.55), STEP + 0.006 + t * tall, Math.sin(t * turns * Math.PI * 2) * BASE * 0.6 * (1 - t * 0.55));
  const position: number[] = [], colors: number[] = [], index: number[] = [], c = new THREE.Color(), out = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), along = new THREE.Vector3(), side = new THREE.Vector3();
  for (let i = 0; i <= rings; i++) {
    const t = i / rings, p = at(t);
    along.copy(at(Math.min(1, t + 0.01))).sub(at(Math.max(0, t - 0.01))).normalize();
    side.crossVectors(along, up).normalize();
    out.crossVectors(side, along);
    // Thin where it leaves the ground, wide in the middle, a point at the head; the aurora is a flat curtain.
    const wide = 0.011 * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.7 + 0.0015, flat = style === 'aurora' ? 0.25 : style === 'comet' ? 1 : 0.5;
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2;
      position.push(...p.clone().addScaledVector(side, Math.cos(a) * wide * flat).addScaledVector(out, Math.sin(a) * wide * (style === 'aurora' ? 2.2 : 1)).toArray());
      if (style === 'rainbow') c.setHSL((s / sides + t * 0.5) % 1, 1, 0.55);
      else if (style === 'sunset') c.copy(from).lerp(to, Math.sin(a) * 0.5 + 0.5);
      else c.copy(from).lerp(to, style === 'aurora' ? Math.sin(t * 14) * 0.5 + 0.5 : 0).lerp(new THREE.Color(0xffffff), style === 'comet' ? t * t * 0.8 : 0);
      colors.push(c.r, c.g, c.b);
      if (i < rings) { const k = i * sides + s, n = i * sides + (s + 1) % sides; index.push(k, n, k + sides, n, n + sides, k + sides); }
    }
  }
  const ribbon = new THREE.BufferGeometry().setIndex(index);
  ribbon.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  ribbon.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  ribbon.computeVertexNormals();
  // It takes its colour from the corners and shines a little by itself, in the main colour.
  group.add(new THREE.Mesh(ribbon, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0, emissive: style === 'rainbow' ? 0x333333 : from, emissiveIntensity: 0.18 })));
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.011, 2), shining(style === 'rainbow' || style === 'comet' ? 0xffffff : to, 2.5));
  head.position.copy(at(1));
  group.add(head);
  // Sparks around it: many for the gold dust, a few for the others.
  const sparks: THREE.BufferGeometry[] = [], count = style === 'dust' ? 46 : 9;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count, turn = i * 2.4, far = 0.012 + ((i * 7) % 5) * 0.004, p = at(t).add(new THREE.Vector3(Math.cos(turn) * far, Math.sin(i * 1.7) * 0.008, Math.sin(turn) * far));
    sparks.push(new THREE.OctahedronGeometry(style === 'dust' ? 0.0022 + (i % 3) * 0.001 : 0.002).translate(p.x, p.y, p.z));
  }
  group.add(new THREE.Mesh(mergeGeometries(sparks)!, shining(style === 'rainbow' ? 0xffffff : from, 2.5)));
  return group;
}

const still: Input = { strafe: 0, forward: 0, up: false, down: false, boost: false, fire: false, dodge: false, slam: false, missiles: false, toggleFlight: false, chestBeam: false, handBeam: false, thunder: false, toggleSuit: false };
const ground: World = { spawn: new THREE.Vector3(), groundHeight: () => 0, collide: () => null, raycast: () => null, update() {} };

/** A picture of the game as points that can be read and written. */
function pixels(texture: THREE.Texture | null, side: number) {
  const canvas = Object.assign(document.createElement('canvas'), { width: side, height: side }), ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  if (texture?.image) ctx.drawImage(texture.image as CanvasImageSource, 0, 0, side, side); else { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, side, side); }
  return { canvas, ctx, data: ctx.getImageData(0, 0, side, side) };
}
const toLinear = (v: number) => { const c = v / 255; return c < 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const toScreen = (v: number) => Math.round(255 * (v < 0.0031308 ? v * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055));

/** Carcará in the armour with that paint, standing. The paint is a shader in the game: here it is painted on a copy of his texture. */
async function statue({ main, trim, finish }: Skin, side = 1024) {
  const scene = new THREE.Scene(), hero = createHero(scene, undefined, await loadArmour(CARCARA));
  // He puts the armour on and waits for it to close.
  for (let i = 0; i < 60 * 6; i++) hero.update(1 / 60, { ...still, toggleSuit: i === 0 && !hero.suited }, new THREE.Vector3(0, 1.5, 10), ground);
  hero.object.updateWorldMatrix(true, true);
  const byMaterial = new Map<THREE.Material, THREE.BufferGeometry[]>();
  hero.object.traverse((o) => {
    let seen = true;
    for (let up: THREE.Object3D | null = o; up; up = up.parent) seen &&= up.visible;
    if (!seen || !(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || o.name === 'emblem') return;
    const material = o.material as THREE.Material, from = o.geometry as THREE.BufferGeometry;
    if (!(material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshBasicMaterial) || material.blending !== THREE.NormalBlending || !from.getAttribute('normal')) return;
    const geo = new THREE.BufferGeometry().setIndex(from.index);
    geo.setAttribute('position', from.getAttribute('position').clone());
    geo.setAttribute('normal', from.getAttribute('normal').clone());
    geo.setAttribute('uv', from.getAttribute('uv')?.clone() ?? new THREE.Float32BufferAttribute(new Float32Array(from.getAttribute('position').count * 2), 2));
    geo.applyMatrix4(o.matrixWorld);
    // The left side is the right one in a mirror: its triangles turn the other way.
    if (o.matrixWorld.determinant() < 0) {
      const index = (geo.index ?? new THREE.BufferAttribute(Uint32Array.from({ length: geo.getAttribute('position').count }, (_, i) => i), 1)).clone();
      for (let i = 0; i < index.count; i += 3) { const k = index.getX(i); index.setX(i, index.getX(i + 2)); index.setX(i + 2, k); }
      geo.setIndex(index);
    }
    byMaterial.set(material, [...(byMaterial.get(material) ?? []), geo]);
  });
  const group = new THREE.Group(), a = new THREE.Color(main), b = new THREE.Color(trim);
  for (const [from, parts] of byMaterial) {
    let made: THREE.Material;
    const material = from as THREE.MeshStandardMaterial;
    if (from instanceof THREE.MeshBasicMaterial) made = shining(0x7fdcff, 2);
    else if (!material.map) made = new THREE.MeshStandardMaterial({ color: material.color, roughness: material.roughness, metalness: material.metalness });
    else {
      const color = pixels(material.map, side), orm = pixels(material.roughnessMap, side), light = pixels(material.emissiveMap, side), frost = finish.frost ?? 0;
      if (!material.emissiveMap) light.data.data.fill(0);
      for (let i = 0; i < color.data.data.length; i += 4) {
        const c = color.data.data, o = orm.data.data, e = light.data.data;
        const next = dyed([toLinear(c[i]), toLinear(c[i + 1]), toLinear(c[i + 2])], material.roughness * o[i + 1] / 255, material.metalness * o[i + 2] / 255, a, b, finish);
        for (let k = 0; k < 3; k++) {
          c[i + k] = toScreen(next.color[k]);
          e[i + k] = toScreen(toLinear(e[i + k]) + next.color[k] * next.glow + [0.45, 0.75, 1][k] * 0.1 * frost * next.part);
        }
        o[i] = 255; o[i + 1] = Math.round(next.rough * 255); o[i + 2] = Math.round(next.metal * 255);
        c[i + 3] = o[i + 3] = e[i + 3] = 255;
      }
      const picture = ({ canvas, ctx, data }: ReturnType<typeof pixels>, colours: boolean) => {
        ctx.putImageData(data, 0, 0);
        const texture = new THREE.CanvasTexture(canvas);
        texture.flipY = material.map!.flipY;
        texture.wrapS = material.map!.wrapS;
        texture.wrapT = material.map!.wrapT;
        if (colours) texture.colorSpace = THREE.SRGBColorSpace;
        texture.userData.mimeType = 'image/jpeg';
        return texture;
      };
      const maps = picture(orm, false), shines = !!material.emissiveMap || !!finish.glow || frost > 0;
      made = new THREE.MeshStandardMaterial({ map: picture(color, true), roughnessMap: maps, metalnessMap: maps, normalMap: material.normalMap, emissiveMap: shines ? picture(light, true) : null, emissive: shines ? 0xffffff : 0x000000, emissiveIntensity: 1.5 });
    }
    group.add(new THREE.Mesh(mergeGeometries(parts)!, made));
  }
  const box = new THREE.Box3().setFromObject(group), scale = (SIZE * 1.45) / (box.max.y - box.min.y);
  group.scale.setScalar(scale);
  // The game's front is -z; whoever opens the file sees +z first.
  group.rotation.y = Math.PI;
  group.position.y = STEP - box.min.y * scale;
  return group;
}

/** Real size, in metres, standing on the ground and facing +z. */
export async function createKeepsake(id: ItemId) {
  const item = itemOf(id), group = new THREE.Group();
  group.name = id;
  group.add(base(), item.shelf === 'badge' ? badge(item) : item.shelf === 'emblem' ? emblem(item) : item.shelf === 'object' ? await companion(item) : item.shelf === 'trail' ? trail(item) : await statue(item));
  return group;
}
