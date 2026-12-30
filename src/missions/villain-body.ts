// Bodies of the villains, made in Blender (scripts in blender/, files in public/modelos) or in code (bodies/): one mesh per joint, turned by code.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { join } from '../combat/ships.ts';
import { ASGARD } from '../city/layout.ts';
import { buildGryla } from './bodies/gryla.ts';
import { buildGato } from './bodies/gato.ts';
import { buildLeppa } from './bodies/leppa.ts';
import { buildTreze } from './bodies/treze.ts';
import { buildCobra } from './bodies/cobra.ts';
import { buildCaninana } from './bodies/caninana.ts';
import { buildBarba } from './bodies/barba.ts';
import { buildAlamoa } from './bodies/alamoa.ts';
import { buildSurt } from './bodies/surt.ts';
import { buildNott } from './bodies/nott.ts';
import { buildGarm } from './bodies/garm.ts';
import { buildRan } from './bodies/ran.ts';
import { buildRomao } from './bodies/romao.ts';
import { buildPisa } from './bodies/pisa.ts';
import { buildFulo } from './bodies/fulo.ts';
import { buildPerna } from './bodies/perna.ts';
import { buildBragi } from './bodies/bragi.ts';
import { buildGunnlod } from './bodies/gunnlod.ts';
import { buildBaugi } from './bodies/baugi.ts';
import { buildAnoes } from './bodies/anoes.ts';
import { buildBoi } from './bodies/boi.ts';
import { buildMae } from './bodies/mae.ts';
import { buildVaqueiro } from './bodies/vaqueiro.ts';
import { buildCabra } from './bodies/cabra.ts';
import { buildUtgarda } from './bodies/utgarda.ts';
import { buildElli } from './bodies/elli.ts';
import { buildHugi } from './bodies/hugi.ts';
import { buildSkrymir } from './bodies/skrymir.ts';
import { buildCurupira } from './bodies/curupira.ts';
import { buildIara } from './bodies/iara.ts';
import { buildMula } from './bodies/mula.ts';
import { buildLobisomem } from './bodies/lobisomem.ts';
import { buildVelha } from './bodies/velha.ts';
import { buildAlviss } from './bodies/alviss.ts';
import { buildBoitata } from './bodies/boitata.ts';
import { buildBoto } from './bodies/boto.ts';
import { buildCuca } from './bodies/cuca.ts';
import { buildFenrir } from './bodies/fenrir.ts';
import { buildHel } from './bodies/hel.ts';
import { buildHrungnir } from './bodies/hrungnir.ts';
import { buildHrym } from './bodies/hrym.ts';
import { buildJormungandr } from './bodies/jormungandr.ts';
import { buildLogi } from './bodies/logi.ts';
import { buildLoki } from './bodies/loki.ts';
import { buildMapinguari } from './bodies/mapinguari.ts';
import { buildMatinta } from './bodies/matinta.ts';
import { buildNidhogg } from './bodies/nidhogg.ts';
import { buildPapao } from './bodies/papao.ts';
import { buildSkoll } from './bodies/skoll.ts';
import { buildTenaz } from './bodies/tenaz.ts';
import { buildThjazi } from './bodies/thjazi.ts';
import { buildThrym } from './bodies/thrym.ts';
import { createCold, skinOf } from './skin.ts';

export const VILLAINS = ['ferrugem', 'vespeira', 'miragem', 'eclipse', 'noel', 'thrym', 'thjazi', 'loki', 'fenrir', 'tenaz', 'boto', 'boitata', 'jormungandr', 'nidhogg', 'hrungnir', 'hrym', 'hel', 'matinta', 'papao', 'mapinguari', 'cuca', 'skoll', 'logi', 'alviss', 'velha', 'lobisomem', 'mula', 'iara', 'curupira', 'skrymir', 'hugi', 'elli', 'utgarda', 'cabra', 'vaqueiro', 'mae', 'boi', 'anoes', 'baugi', 'gunnlod', 'bragi', 'perna', 'fulo', 'pisa', 'romao', 'ran', 'garm', 'nott', 'surt', 'alamoa', 'barba', 'caninana', 'cobra', 'treze', 'leppa', 'gato', 'gryla'] as const;
export type Villain = (typeof VILLAINS)[number];
/** Villains who never leave Asgard. */
const NORSE: readonly Villain[] = ['thrym', 'thjazi', 'loki', 'fenrir', 'nidhogg', 'hrungnir', 'hrym', 'hel', 'skoll', 'logi', 'alviss', 'velha', 'skrymir', 'hugi', 'elli', 'utgarda', 'anoes', 'baugi', 'gunnlod', 'bragi', 'ran', 'garm', 'nott', 'surt', 'treze', 'leppa', 'gato', 'gryla'];
/** Those who came in with the tide of Porto Áureo or later, and stay there. */
export const TIDE: readonly Villain[] = ['tenaz', 'boto', 'boitata', 'jormungandr', 'matinta', 'papao', 'mapinguari', 'cuca', 'lobisomem', 'mula', 'iara', 'curupira', 'cabra', 'vaqueiro', 'mae', 'boi', 'perna', 'fulo', 'pisa', 'romao', 'alamoa', 'barba', 'caninana', 'cobra'];
/** Who is on the island: Noel only comes for the Christmas special. */
export const rosterOf = (natal: boolean, asgard = ASGARD): Villain[] => VILLAINS.filter((v) => (natal || v !== 'noel') && !(asgard ? TIDE : NORSE).includes(v));
/** Those that go on foot; the others hover. */
export const walks = (name: Villain | null) => name === 'ferrugem' || name === 'noel' || name === 'thrym' || name === 'fenrir' || name === 'tenaz' || name === 'hrungnir' || name === 'papao' || name === 'mapinguari' || name === 'skoll' || name === 'logi' || name === 'alviss' || name === 'velha' || name === 'gryla' || name === 'gato' || name === 'leppa' || name === 'treze' || name === 'cobra' || name === 'caninana' || name === 'barba' || name === 'alamoa' || name === 'surt' || name === 'nott' || name === 'garm' || name === 'ran' || name === 'romao' || name === 'pisa' || name === 'fulo' || name === 'perna' || name === 'bragi' || name === 'gunnlod' || name === 'baugi' || name === 'anoes' || name === 'boi' || name === 'mae' || name === 'vaqueiro' || name === 'cabra' || name === 'utgarda' || name === 'elli' || name === 'hugi' || name === 'skrymir' || name === 'curupira' || name === 'iara' || name === 'mula' || name === 'lobisomem';
/** What the body is doing. */
export type Act = 'idle' | 'walk' | 'fly' | 'aim' | 'strike' | 'dash' | 'leap' | 'stun' | 'down';

/** Which part each part hangs from; limbs keep their side, -e (left, +X) or -d. */
const PARENT: Record<string, string> = {
  tronco: 'quadril', cauda: 'quadril', coxa: 'quadril', cabeca: 'tronco', halo: 'tronco', capa: 'tronco', racha: 'tronco',
  asa: 'tronco', asinha: 'tronco', braco: 'tronco', antebraco: 'braco', canela: 'coxa', presente: 'antebraco', ponta: 'asa', mandibula: 'cabeca', laco1: 'tronco', laco2: 'tronco', laco3: 'tronco',
  barriga: 'quadril', casca1: 'quadril', casca2: 'quadril', casca3: 'quadril', trinca1: 'quadril', trinca2: 'quadril', patab: 'quadril', patac: 'quadril', pinca: 'antebraco',
  cadeira: 'quadril', escudo: 'quadril', remo1: 'quadril', remo2: 'quadril', remo3: 'quadril', chapeu: 'cabeca', boto: 'quadril', rabo: 'boto',
  rolo: 'quadril', fogueira: 'rolo', gomo: 'quadril', labareda: 'quadril', chama: 'tronco', juba: 'cabeca',
  crista: 'tronco', palpebra: 'cabeca', recife: 'rolo', navio: 'rolo', leque: 'rolo',
  sono: 'cabeca', pilha: 'tronco', saco: 'quadril',  cachecol: 'tronco',  monte: 'quadril',  barba: 'cabeca', barbab: 'cabeca', pompom: 'cabeca', farol: 'antebraco', espada: 'tronco', espadaf: 'tronco', aba: 'tronco', orelha: 'cabeca', teia: 'tronco', coque: 'cabeca', harpa: 'antebraco', broca: 'cabeca', gorro: 'cabeca', panela: 'cabeca', aventalr: 'tronco', aventalz: 'tronco', fogo: 'cabeca', maleta: 'tronco', xale: 'tronco', trancas: 'cabeca', vaso: 'quadril', flor: 'quadril', tampa: 'tronco', goela: 'tronco', ponteiro: 'tronco', saia: 'quadril', coruja: 'quadril', mascara: 'coruja', voo: 'coruja', pluma: 'voo',
  peao: 'quadril', pernas: 'peao', mao: 'peao',
};
export function parentOf(part: string) {
  const [name, side] = part.split('-'), parent = PARENT[name];
  return parent && side && PARENT[parent] && parent !== 'tronco' && parent !== 'coruja' && parent !== 'cabeca' && parent !== 'peao' ? `${parent}-${side}` : parent;
}

/** `look`: the material of the file, for the models that come with textures instead of painted corners. */
export interface Part { name: string; at: THREE.Vector3; geometry: THREE.BufferGeometry; look?: THREE.MeshStandardMaterial }
/** The parts of a model, each with its joint at the origin of the geometry and `at` in the body. */
export function bodyParts(model: THREE.Object3D, skins?: Parameters<typeof skinOf>[1]): Part[] {
  model.updateWorldMatrix(true, true);
  return model.children.map((o) => {
    const at = o.getWorldPosition(new THREE.Vector3());
    const geometry = join([o], true).translate(-at.x, -at.y, -at.z), skin: number[] = [];
    let look: THREE.MeshStandardMaterial | undefined;
    o.traverse((mesh) => {
      if (!(mesh instanceof THREE.Mesh)) return;
      for (const v of skinOf(mesh, skins)) skin.push(v);
      if (mesh.material.map) look = mesh.material;
    });
    geometry.setAttribute('aSkin', new THREE.Float32BufferAttribute(skin, 2));
    return { name: o.name.slice(o.name.indexOf('-') + 1), at, geometry, look };
  });
}

/** Villains made in code, without a file to download. */
export const HAND_MADE: Partial<Record<Villain, () => THREE.Object3D>> = { thrym: buildThrym, thjazi: buildThjazi, loki: buildLoki, fenrir: buildFenrir, skoll: buildSkoll, logi: buildLogi, alviss: buildAlviss, gryla: buildGryla, gato: buildGato, leppa: buildLeppa, treze: buildTreze, cobra: buildCobra, caninana: buildCaninana, barba: buildBarba, alamoa: buildAlamoa, surt: buildSurt, nott: buildNott, garm: buildGarm, ran: buildRan, romao: buildRomao, pisa: buildPisa, fulo: buildFulo, perna: buildPerna, bragi: buildBragi, gunnlod: buildGunnlod, baugi: buildBaugi, anoes: buildAnoes, boi: buildBoi, mae: buildMae, vaqueiro: buildVaqueiro, cabra: buildCabra, utgarda: buildUtgarda, elli: buildElli, hugi: buildHugi, skrymir: buildSkrymir, curupira: buildCurupira, iara: buildIara, mula: buildMula, lobisomem: buildLobisomem, velha: buildVelha, tenaz: buildTenaz, boto: buildBoto, boitata: buildBoitata, jormungandr: buildJormungandr, nidhogg: buildNidhogg, hrungnir: buildHrungnir, hrym: buildHrym, hel: buildHel, matinta: buildMatinta, papao: buildPapao, mapinguari: buildMapinguari, cuca: buildCuca };
let making = Promise.resolve();
/** One at a time, with room for a frame between them. */
const make = (build: () => THREE.Object3D) => { const made = making.then(() => new Promise<Part[]>((done, fail) => setTimeout(() => { try { done(bodyParts(build())); } catch (error) { fail(error); } }))); making = made.then(() => {}, () => {}); return made; };
/** A phone on the move loses a download now and then: two more tries before giving up. */
const fetchModel = async (name: Villain) => {
  for (const wait of [1000, 3000, 0]) {
    try { return (await new GLTFLoader().loadAsync(`/modelos/${name}.glb`)).scene; }
    catch (error) { if (!wait) throw error; await new Promise((done) => setTimeout(done, wait)); }
  }
  throw new Error('unreachable');
};
const files = new Map<Villain, Promise<Part[]>>();
export const loadParts = (name: Villain) => {
  if (!files.has(name)) {
    const parts = HAND_MADE[name] ? make(HAND_MADE[name]!) : fetchModel(name).then((scene) => bodyParts(scene));
    files.set(name, parts);
    parts.catch(() => files.delete(name)); // whoever asks later tries again
  }
  return files.get(name)!;
};

/** What the weight rests on. Arms, wings and cape must not push the body up: their poses keep them off the ground. */
/** Where the Vaqueiro sits when he is thrown, seen from the saddle. */
const BESIDE = new THREE.Vector3(0.78, -1.0, 0.35), seat = new THREE.Vector3();
const BEARS = new Set(['quadril', 'tronco', 'coxa', 'canela', 'patab', 'patac', 'boto', 'rabo', 'rolo', 'saia', 'coruja', 'monte']), ON_FOURS = new Set([...BEARS, 'braco', 'antebraco']), ON_BACK = new Set([...ON_FOURS, 'cabeca', 'mandibula', 'orelha', 'cauda']);
// Directions spread evenly over a sphere, to find the points of a part that can be its lowest.
const AROUND = Array.from({ length: 240 }, (_, i) => new THREE.Vector3().setFromSphericalCoords(1, Math.acos(1 - (2 * i + 1) / 240), i * Math.PI * (3 - Math.sqrt(5))));
const outlines = new WeakMap<THREE.BufferGeometry, THREE.Vector3[]>();
/** The few outermost points of a part: enough to tell how low it reaches, however it is turned. */
function outline(geometry: THREE.BufferGeometry) {
  let points = outlines.get(geometry);
  if (!points) {
    const { array, count } = geometry.attributes.position, found = new Set<number>();
    for (const { x, y, z } of AROUND) {
      let best = 0, most = -Infinity;
      for (let i = 0; i < count; i++) {
        const d = array[i * 3] * x + array[i * 3 + 1] * y + array[i * 3 + 2] * z;
        if (d > most) { most = d; best = i; }
      }
      found.add(best);
    }
    outlines.set(geometry, points = [...found].map((i) => new THREE.Vector3().fromBufferAttribute(geometry.attributes.position, i)));
  }
  return points;
}

/** Angles of a joint. Limbs hang down: x negative swings them forward, and `out` lifts them sideways. */
type Turn = [x: number, y: number, out: number];

export function createBody(name: Villain, size: number, material: THREE.Material, shadow = true) {
  const bears = name === 'garm' || name === 'gato' ? ON_BACK : name === 'fenrir' || name === 'skoll' || name === 'mula' || name === 'vaqueiro' ? ON_FOURS : BEARS;
  const object = new THREE.Group(), joints = new Map<string, THREE.Object3D>(), rest = new Map<string, THREE.Vector3>();
  object.name = name;
  object.rotation.order = 'YXZ';
  object.scale.setScalar(size);
  object.visible = false;
  // Shown until the model arrives, and kept if it never does.
  const simple = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1.1, 4, 10).translate(0, 1, 0), new THREE.MeshStandardMaterial({ color: 0x3a3442, roughness: 0.5, metalness: 0.4 }));
  object.add(simple);

  let twin = false, skip = 0;
  function swap() { for (const [part, on] of [['gorro', false], ['aventalr', false], ['panela', true], ['aventalz', true]] as const) { const joint = joints.get(part); if (joint) joint.visible = on; } }
  function dress(parts: Part[]) {
    const look = parts.find((p) => p.look)?.look;
    if (look && material instanceof THREE.MeshStandardMaterial) {
      // The textures are made for studio light: a stronger relief and less sky keep the shape under the low sun.
      Object.assign(material, { map: look.map, normalMap: look.normalMap, roughnessMap: look.roughnessMap, metalnessMap: look.metalnessMap, side: look.side, envMapIntensity: 0.6, needsUpdate: true });
      material.normalScale.setScalar(1.6);
    }
    for (const { name: part, geometry } of parts) {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = shadow;
      joints.set(part, mesh);
      if (bears.has(part.split('-')[0])) outline(geometry); // worked out while loading, not in the middle of a duel
    }
    for (const { name: part, at } of parts) {
      const parent = parentOf(part), from = parts.find((p) => p.name === parent);
      const place = from ? at.clone().sub(from.at) : at.clone();
      joints.get(part)!.position.copy(place);
      rest.set(part, place);
      (from ? joints.get(parent!)! : object).add(joints.get(part)!);
    }
    for (const later of ['racha', 'laco1', 'laco2', 'laco3', 'casca2', 'casca3', 'trinca1', 'trinca2', 'boto', 'gomo', 'labareda', 'palpebra', 'cadeira', 'coruja', 'goela', 'sono', 'flor', 'cachecol', 'monte', 'barbab', 'pompom', 'espadaf', 'teia', 'coque', 'panela', 'aventalz']) { const joint = joints.get(later); if (joint) joint.visible = false; } // shown by the duel
    if (twin) swap();
    object.remove(simple);
    simple.geometry.dispose();
  }
  if (typeof document !== 'undefined') loadParts(name).then(dress).catch((error) => console.error(`Modelo ${name}:`, error));

  const goals = new Map<string, Turn>();
  const set = (part: string, x: number, y = 0, out = 0) => { goals.set(part, [x, y, out]); };
  const both = (part: string, x: number, y = 0, out = 0) => { set(`${part}-e`, x, y, out); set(`${part}-d`, x, y, out); };
  let hour = -1, time = Math.random() * 9, stride = 0, sink = 0, crumple = 0, beat = 0, fish = false, owl = false, lit = true, cold: THREE.Material | null = null;

  const places = new Map<string, THREE.Matrix4>(), point = new THREE.Vector3();
  /** Height of the lowest point the weight can rest on, over the ground the body stands on. */
  function lowest() {
    let low = Infinity;
    const visit = (part: THREE.Object3D, name: string, parent?: THREE.Matrix4) => {
      if (!places.has(name)) places.set(name, new THREE.Matrix4());
      const place = places.get(name)!;
      part.updateMatrix();
      if (parent) place.multiplyMatrices(parent, part.matrix); else place.copy(part.matrix);
      if (bears.has(name.split('-')[0])) for (const p of outline((part as THREE.Mesh).geometry)) low = Math.min(low, point.copy(p).applyMatrix4(place).y);
    };
    // Hips first, then what hangs from them.
    for (const name of ['quadril', 'rolo', 'tronco', 'coxa-e', 'coxa-d', 'canela-e', 'canela-d', 'braco-e', 'braco-d', 'antebraco-e', 'antebraco-d', 'patab-e', 'patab-d', 'patac-e', 'patac-d', 'boto', 'rabo', 'saia', 'monte', 'coruja', 'cabeca', 'mandibula', 'orelha-e', 'orelha-d', 'cauda']) {
      const joint = joints.get(name), parent = parentOf(name);
      if (joint && joint.visible && (!parent || joints.get(parent)!.visible)) visit(joint, name, parent ? places.get(parent) : undefined);
    }
    return low;
  }

  return {
    object, dress,
    /** Shows or hides the present in Noel's hand. */
    carry(on: boolean) {
      const gift = joints.get('presente-d');
      if (gift) gift.visible = on;
    },
    /** The red cap of Romãozinho, on his head or not. */
    cap(on: boolean) { const joint = joints.get('gorro'); if (joint) joint.visible = on; },
    /** Shows a part, or hides it. */
    show(part: string, on: boolean) { const joint = joints.get(part); if (joint) joint.visible = on; },
    /** How big the sack of Grýla is, times its size in the model. */
    stuff(size: number) { joints.get('saco')?.scale.setScalar(size); },
    /** The Perna Cabeluda: how high she is in the small hops of her walk, from 0 to 1. */
    get skip() { return skip; },
    /** The harp of Bragi: in his hand, or on the ground at his feet. */
    unhand(off: boolean) {
      const joint = joints.get('harpa-e'), home = off ? object : joints.get('antebraco-e');
      if (!joint || !home || joint.parent === home) return;
      home.add(joint);
      if (off) { joint.position.set(0.95, 0.1, 0.62); joint.rotation.set(0.1, 0.5, -1.45); } else { joint.position.copy(rest.get('harpa-e')!); joint.rotation.set(0, 0, 0); }
    },
    /** The drill of Baugi: on his head, turned and lifted, or on the ground beside him. */
    drill(off: boolean, turn: number, lift: number) {
      const joint = joints.get('broca'), home = off ? object : joints.get('cabeca');
      if (!joint || !home) return;
      if (joint.parent !== home) home.add(joint);
      if (off) { joint.position.set(1.15, 0.31, 0.5); joint.rotation.set(0.3, 0.5, -1.5); } else { joint.position.copy(rest.get('broca')!).y += lift; joint.rotation.set(0, turn, lift * Math.sin(time * 9) * 0.6); }
    },
    /** Galar instead of Fjalar: the pot and the blue apron. */
    second() { twin = true; swap(); },
    /** Opens or closes the crack in the ice of Thrym. */
    crack(on: boolean) {
      const gap = joints.get('racha');
      if (gap) gap.visible = on;
    },
    /** The clock in the belly of the Mapinguari: turns of its hand, from 0 at the top. */
    tick(turn: number) {
      hour = turn;
    },
    /** Turns of the ribbon around Fenrir, 0 to 3. */
    bind(turns: number) {
      for (let i = 1; i <= 3; i++) { const turn = joints.get(`laco${i}`); if (turn) turn.visible = i <= turns; }
    },
    /** The container Tenaz lives in, 1 to 3, or 0 for none, and how cracked it is, 0 to 2. */
    shell(which: number, cracks = 0) {
      for (let i = 1; i <= 3; i++) { const box = joints.get(`casca${i}`); if (box) box.visible = i === which; }
      for (let i = 1; i <= 2; i++) { const crack = joints.get(`trinca${i}`); if (crack) crack.visible = !!which && i <= cracks; }
    },
    /** Without his hat, the Boto is a dolphin out of the water. */
    hatless(on: boolean) {
      fish = on;
      for (const part of ['tronco', 'coxa-e', 'coxa-d', 'boto']) { const joint = joints.get(part); if (joint && name === 'boto') joint.visible = on === (part === 'boto'); }
    },
    /** Matinta Perera: the owl in the air, or the old woman with her mug. */
    owl(on: boolean) {
      owl = on;
      if (name === 'matinta') for (const part of ['saia', 'tronco', 'coruja']) { const joint = joints.get(part); if (joint) joint.visible = on === (part === 'coruja'); }
    },
    /** The Boitatá and Logi: whether it burns, and whether it lies in its coil or the game trails the body behind it. */
    burn(on: boolean, coiled: boolean) {
      if (name !== 'boitata' && name !== 'logi' || !joints.size) return;
      const coil = joints.get('rolo');
      if (coil) coil.visible = coiled;
      for (const part of ['chama', 'juba', 'fogueira']) { const joint = joints.get(part); if (joint) joint.visible = on; }
      if (on === lit) return;
      lit = on;
      cold ??= createCold(name);
      for (const joint of joints.values()) (joint as THREE.Mesh).material = on ? material : cold;
    },
    /** Alvíss: whether the sun has him by the feet. */
    petrify(on: boolean) {
      if (name !== 'alviss' || !joints.size || on === !lit) return;
      lit = !on;
      cold ??= createCold(name);
      for (const part of ['quadril', 'coxa-e', 'coxa-d', 'canela-e', 'canela-d']) (joints.get(part) as THREE.Mesh).material = on ? cold : material;
    },
    /** Jörmungandr: whether she lies in her coil, or the game trails the body behind her, and whether she sleeps. */
    coil(on: boolean, asleep: boolean) {
      if (name !== 'jormungandr' || !joints.size) return;
      joints.get('rolo')!.visible = on;
      joints.get('palpebra')!.visible = asleep;
    },
    /** Nidhogg: whether his burrow goes with him, or the game leaves it where he dug it. */
    burrow(on: boolean) {
      const hole = joints.get('rolo');
      if (hole && name === 'nidhogg') hole.visible = on;
    },
    /** The oars of the Naglfar that are whole: three on the left from the bow, then three on the right. */
    row(whole: (i: number) => boolean) {
      for (let i = 0; i < 6; i++) { const oar = joints.get(`remo${(i % 3) + 1}-${i < 3 ? 'e' : 'd'}`); if (oar) oar.visible = whole(i); }
    },
    /** 1 when the warm half of Hel is on her left, -1 when she has changed sides. */
    half(side: 1 | -1) { object.scale.x = size * side; },
    /** Where the hips are now, in the world: the body that the game draws ends there. */
    root(out: THREE.Vector3) {
      const hips = joints.get('quadril');
      object.updateMatrix();
      return hips ? out.copy(hips.position).applyMatrix4(object.matrix) : out.copy(object.position);
    },
    /** Where the music is, in beats: the Boto dances to it. */
    dance(beats: number) { beat = beats; },
    /** 0 the wolf, 1 the puppy he becomes: a big head on a small body. He has grown a little by then. */
    puppy(k: number) {
      joints.get('cabeca')?.scale.setScalar(1 + k * 0.7);
      object.scale.setScalar(k ? size * (1.2 - k * 0.85) : size);
    },
    /** t: 0..1 through the act, where it has an end. speed: metres per second over the ground. */
    pose(act: Act, dt: number, t = 0, speed = 0) {
      time += dt;
      stride += (speed / size) * dt * 2.2;
      const breath = Math.sin(time * 1.9), sway = Math.sin(time * 1.1);
      const heavy = name === 'ferrugem' || name === 'thrym' || name === 'hrungnir', noel = name === 'noel', floats = !walks(name);
      // Standing, the starting point of every act.
      set('quadril', 0);
      set('tronco', (heavy ? 0.16 : 0) + breath * 0.02, sway * 0.04);
      set('cabeca', breath * 0.03, sway * 0.12);
      both('braco', -0.1 + breath * 0.03, 0, 0.12);
      both('antebraco', -0.3);
      both('coxa', 0, 0, heavy ? 0.06 : 0.03);
      both('canela', 0);
      set('capa', 0.05 + breath * 0.03);
      set('cauda', sway * 0.12, Math.sin(time * 1.4) * 0.12);
      if (noel) { // his arms are modelled apart already; he nods to a beat of his own
        both('braco', breath * 0.03);
        both('antebraco', -0.12);
        set('cabeca', Math.sin(time * 4.2) * 0.05, sway * 0.16);
      }
      let drop = 0, rate = 9;
      if (floats && act !== 'down') { // legs trail in the air
        both('coxa', 0.18 + breath * 0.04, 0, 0.05);
        both('canela', 0.5);
        set('coxa-d', -0.25 + breath * 0.04, 0, 0.05);
        set('canela-d', 0.85);
        set('capa', 0.3 + Math.sin(time * 5) * 0.07);
        drop = Math.sin(time * 1.7) * 0.06;
      }
      if (act === 'idle') { // a taunt now and then: fists together, or arms crossed low
        const taunt = Math.sin(time * 0.7) > 0.35;
        if (heavy && taunt) { both('braco', -0.75, 0, -0.12); both('antebraco', -1.25 + Math.max(0, Math.sin(time * 9)) * 0.35); }
        else if (noel) { if (taunt) { set('braco-e', -1.5, 0, 0.1); set('antebraco-e', -0.75 + Math.sin(time * 6) * 0.3); set('tronco', -0.08, sway * 0.1); } }
        else if (taunt) { set('braco-d', -1.25 + breath * 0.1, 0, 0.25); set('antebraco-d', -0.5 + Math.sin(time * 5) * 0.25); }
        if ((name === 'eclipse' || name === 'loki') && !taunt) { both('braco', -0.45, 0, 0.05); both('antebraco', -1.7); }
      } else if (act === 'walk') {
        const s = Math.sin(stride);
        for (const [side, k] of [['e', s], ['d', -s]] as const) {
          set(`coxa-${side}`, -k * (heavy ? 0.4 : 0.55), 0, 0.06); // short legs and long toes: a smaller step
          set(`canela-${side}`, Math.max(0, k) * 0.2 + Math.max(0, -Math.cos(stride) * (side === 'e' ? -1 : 1)) * 0.6);
          set(`braco-${side}`, k * 0.45, 0, 0.2);
          set(`antebraco-${side}`, -0.45);
        }
        set('tronco', 0.26, s * 0.14);
        if (noel) { // a swagger, with the present held still
          for (const side of ['e', 'd'] as const) { const [x, y, out] = goals.get(`coxa-${side}`)!; set(`coxa-${side}`, x * 0.85, y, out); }
          set('braco-e', s * 0.6);
          set('braco-d', -s * 0.15);
          both('antebraco', -0.25);
          set('tronco', 0.06, s * 0.16);
          set('quadril', 0, 0, s * 0.06);
        }
        drop = Math.abs(Math.cos(stride)) * 0.05;
        rate = 16;
      } else if (act === 'fly') {
        const lean = Math.min(speed / 40, 0.6);
        set('quadril', lean);
        set('cabeca', -lean * 0.8, sway * 0.1);
        both('braco', 0.25, 0, 0.3);
      } else if (act === 'aim') {
        rate = 12;
        if (heavy) { both('braco', -2.75, 0, 0.15); both('antebraco', -0.35); set('tronco', -0.22); }
        else if (noel) { set('braco-d', -2.5, 0, 0.1); set('antebraco-d', -0.5); set('braco-e', -1.2, 0, 0.1); set('tronco', -0.2, -0.35); }
        else if (name === 'vespeira') { set('quadril', -0.35); both('braco', 0.7, 0, 0.6); both('antebraco', -1.6); set('cauda', -0.7); }
        else if (name === 'miragem') { both('braco', -1.35, 0, 0.75); both('antebraco', -0.25); set('tronco', -0.12); }
        else { both('braco', -0.5, 0, 1.9); both('antebraco', -0.5); set('tronco', -0.18); set('cabeca', -0.2); }
      } else if (act === 'strike') {
        rate = 26;
        if (heavy) { both('braco', -0.95, 0, -0.05); both('antebraco', -0.53); set('tronco', 0.75); both('coxa', -0.7, 0, 0.12); both('canela', 0.9); drop = 0.2; }
        else { set('braco-d', -1.55, 0, 0.05); set('antebraco-d', -0.05); set('braco-e', 0.3, 0, 0.35); set('tronco', 0.12, 0.35); }
      } else if (act === 'dash') {
        rate = 18;
        set('quadril', 1.25);
        set('cabeca', -1.0);
        both('braco', -2.8, 0, 0.05);
        both('antebraco', -0.05);
        both('coxa', 0.15);
        both('canela', 0.1);
        set('cauda', 0.5);
      } else if (act === 'leap') {
        rate = 12;
        both('braco', t < 0.75 ? -2.6 : -1.1, 0, 0.3);
        both('coxa', -0.9 + t * 0.5, 0, 0.12);
        both('canela', 1.3 - t * 0.8);
        set('tronco', t < 0.75 ? -0.1 : 0.5);
      } else if (act === 'stun' && name === 'thrym') { // reels back, with the crack in his chest in plain sight
        set('tronco', -0.22 + breath * 0.05, Math.sin(time * 3) * 0.12);
        set('cabeca', -0.35, Math.sin(time * 4) * 0.25);
        both('braco', 0.15, 0, 0.75 + Math.sin(time * 5) * 0.08);
        both('antebraco', -0.35);
      } else if (act === 'stun') {
        set('tronco', 0.5 + breath * 0.06, Math.sin(time * 3) * 0.1);
        set('cabeca', 0.45, Math.sin(time * 4) * 0.3);
        both('braco', heavy ? -0.5 : 0.1, 0, 0.1);
        both('antebraco', heavy ? -0.6 : -0.15);
        if (heavy) { both('coxa', -0.55, 0, 0.12); both('canela', 0.8); drop = 0.13; }
      } else if (act === 'down' && noel) { // sits down in the snow, legs ahead
        set('quadril', -0.18);
        set('tronco', 0.1 + t * 0.25);
        set('cabeca', 0.4, Math.sin(time * 3) * 0.25);
        both('coxa', -1.35, 0, 0.2);
        both('canela', 0.1);
        set('braco-d', -0.75, 0, 0.35); // the present stays off the snow
        set('antebraco-d', -0.6);
        drop = 0.44;
        rate = 8;
      } else if (act === 'down' && heavy) { // legs too short to kneel: he drops on his seat, then slumps over his fists
        set('quadril', -0.1);
        set('tronco', 0.2 + t * 0.4);
        set('cabeca', 0.5);
        both('braco', -0.75, 0, 0.2);
        both('antebraco', -0.9);
        both('coxa', -1.3, 0, 0.25);
        both('canela', 0.15);
        drop = 0.7;
        rate = 7;
      } else if (act === 'down') { // on the knees, then forward
        set('tronco', 0.35 + t * 0.55);
        set('cabeca', 0.6);
        both('braco', -0.25, 0, 0.2);
        both('coxa', -0.35);
        both('canela', 2.2);
        set('capa', 0.35); // cape and sting clear of the ground
        set('cauda', 0.35);
        drop = 0.6; // more than the legs allow: the ground stops the fall
        rate = 6;
      }

      if (name === 'hrungnir') { // the shield always before him, held by the left arm
        const guard = joints.get('escudo'), bare = act === 'stun' || act === 'down';
        if (guard) guard.visible = !bare;
        set('escudo', breath * 0.015, sway * 0.03);
        if (!bare) { set('braco-e', -0.95, 0, 0.06); set('antebraco-e', -0.7); }
        if (act === 'idle') { set('braco-d', -0.15 + breath * 0.03, 0, 0.16); set('antebraco-d', -0.35); if (Math.sin(time * 0.7) > 0.35) set('escudo', 0, Math.sin(time * 9) * 0.05); } // knocks on his own door
        else if (act === 'walk') { set('tronco', 0.12, Math.sin(stride) * 0.1); set('escudo', 0.03, 0, Math.sin(stride) * 0.05); }
        else if (act === 'aim') { set('tronco', -0.12, 0.2); set('escudo', -0.12); }
        else if (act === 'strike') { set('tronco', 0.3); set('escudo', 0.08); set('cabeca', -0.1); }
        else if (act === 'leap') { set('tronco', 0.1); set('escudo', 0.1); }
        else if (act === 'dash') { // behind the door, at a run
          const s = Math.sin(time * 15);
          drop = 0.06;
          rate = 18;
          set('quadril', 0);
          set('tronco', 0.38, s * 0.08);
          set('cabeca', -0.25);
          set('escudo', 0.12, 0, s * 0.03);
          set('braco-d', 0.6, 0, 0.25);
          set('antebraco-d', -0.6);
          set('coxa-e', -s * 0.6, 0, 0.06);
          set('coxa-d', s * 0.6, 0, 0.06);
          both('canela', 0.35);
        } else if (act === 'stun') { // on tiptoe upon the shield, looking for whoever comes from below
          const step = Math.sin(time * 5);
          drop = 0;
          rate = 12;
          set('tronco', 0.02, Math.sin(time * 1.7) * 0.3, step * 0.05);
          set('cabeca', 0.3, Math.sin(time * 2.3) * 0.6);
          both('braco', -0.15 + step * 0.1, 0, 1.0 + breath * 0.1);
          both('antebraco', -0.7);
          set('coxa-e', -Math.max(0, step) * 0.55, 0, 0.05);
          set('canela-e', Math.max(0, step) * 0.7);
          set('coxa-d', -Math.max(0, -step) * 0.55, 0, 0.05);
          set('canela-d', Math.max(0, -step) * 0.7);
        } else if (act === 'down') { // sits down and cries, both hands on his face
          const sob = Math.max(0, Math.sin(time * 7)) * 0.08;
          set('quadril', 0);
          both('coxa', -1.52, 0, 0.22);
          both('canela', 0);
          drop = 0.75;
          set('tronco', 0.22 + sob);
          set('cabeca', 0.42 + sob);
          set('braco-e', -1.05 - sob, -0.5, -0.1);
          set('antebraco-e', -1.75, 0, -0.35);
          set('braco-d', -0.75, 0, 0.35); // the whetstone lies beside him
          set('antebraco-d', -0.8);
        }
      }

      if (name === 'fenrir' || name === 'skoll') { // on four legs, nothing of the above serves
        goals.clear();
        const run = Math.sin(stride * 0.8), lift = Math.cos(stride * 0.8), jaw = (x: number) => set('mandibula', x);
        const leg = (side: 'e' | 'd', front: number, knee: number, hind: number, hock: number) => { set(`braco-${side}`, front); set(`antebraco-${side}`, knee); set(`coxa-${side}`, hind); set(`canela-${side}`, hock); };
        const legs = (...turns: [number, number, number, number]) => { leg('e', ...turns); leg('d', ...turns); };
        drop = 0;
        rate = 10;
        legs(0, 0, 0, 0);
        set('quadril', 0);
        set('tronco', breath * 0.015);
        set('cabeca', breath * 0.03, sway * 0.22);
        set('cauda', 0.1, Math.sin(time * 1.6) * 0.25);
        jaw(0.06 + breath * 0.03);
        if (act === 'idle') { if (Math.sin(time * 0.7) > 0.35) { jaw(0.22); set('cabeca', 0.22, sway * 0.1); set('tronco', 0.05); } } // a growl, head low
        else if (act === 'walk') {
          leg('e', -run * 0.6, Math.max(0, lift) * 0.8, run * 0.55, Math.max(0, -lift) * 0.5);
          leg('d', run * 0.6, Math.max(0, -lift) * 0.8, -run * 0.55, Math.max(0, lift) * 0.5);
          set('tronco', 0.03, run * 0.06);
          set('cabeca', 0.08);
          set('cauda', 0.35, run * 0.15);
          rate = 18;
        } else if (act === 'aim') { // a howl at the sky
          set('cabeca', -0.95 + Math.sin(time * 16) * 0.03);
          set('tronco', -0.12);
          jaw(0.5);
          set('cauda', -0.1);
        } else if (act === 'strike') { set('tronco', 0.1); set('cabeca', 0.15); jaw(0.75); leg('e', -0.7, 0.3, 0.25, 0); leg('d', -0.45, 0.2, 0.35, 0); rate = 26; }
        else if (act === 'dash' || act === 'leap') {
          if (t < 0.7) legs(-1.15, 0.2, 0.75, 0.3); else legs(-0.5, 0.5, -0.4, 0.5);
          set('cabeca', -0.1);
          set('cauda', 0.7);
          jaw(0.55);
          rate = 14;
        } else if (act === 'stun') { // out of breath, legs apart and tongue out
          legs(-0.18, 0.12, 0.12, 0.05);
          set('cabeca', 0.28, Math.sin(time * 1.3) * 0.12);
          set('tronco', 0.04 + Math.sin(time * 9) * 0.025);
          jaw(0.42 + Math.sin(time * 9) * 0.1);
          set('cauda', -0.12);
        } else if (act === 'down') { // lies down, like any dog at a fire
          legs(-1.35, 0.1, -1.0, 1.45);
          set('cabeca', -0.05, sway * 0.2);
          set('cauda', 0.75, Math.sin(time * 9) * 0.3);
          jaw(0.2);
          drop = 0.9;
          rate = 5;
        }
        if (name === 'skoll') {
          const hic = Math.max(0, Math.sin(time * 2.6)) ** 24; // hiccups, with a flash of light
          if (act === 'walk') { // a gallop, stretched and gathered
            const reach = Math.sin(stride * 0.55), fold = Math.max(0, -reach);
            legs(-reach * 0.95, fold * 0.45, reach * 0.95, fold * 0.25);
            set('quadril', reach * 0.1); set('tronco', -reach * 0.14); set('cabeca', -0.1 + reach * 0.1); set('cauda', 0.1 + reach * 0.15); jaw(0.3);
            drop = 0.6; // the ground holds him up
            rate = 24;
          } else if (act === 'stun') { // all brakes on: up on his haunches, with the belly in the light
            set('quadril', -0.38); set('tronco', -0.14 + Math.sin(time * 8) * 0.02 - hic * 0.15); set('cabeca', 0.55 - hic * 0.5, Math.sin(time * 1.9) * 0.35);
            leg('e', -0.85 + breath * 0.1, 0.5, -0.35, 0.35); leg('d', -0.55 - breath * 0.1, 0.6, -0.35, 0.35);
            jaw(0.35 + hic * 0.5); set('cauda', 0.55, Math.sin(time * 3) * 0.2);
            drop = 0.14;
            rate = 14;
          } else if (act === 'idle' || act === 'down') { set('tronco', breath * 0.02 - hic * 0.1); set('cabeca', act === 'down' ? 0 : 0.05 - hic * 0.35, sway * 0.4); jaw(0.15 + hic * 0.45); }
        }
      }

      if (name === 'tenaz') { // six legs that swing around, two claws and eyes on stalks
        goals.clear();
        const home = !!(joints.get('casca1')?.visible || joints.get('casca2')?.visible || joints.get('casca3')?.visible), s = Math.sin(stride * 1.5), c = Math.cos(stride * 1.5);
        /** swing: forward on both sides. lift: off the ground. */
        const leg = (part: string, side: 1 | -1, swing: number, lift = 0) => set(`${part}-${side > 0 ? 'e' : 'd'}`, 0, -side * swing, lift);
        const legs = (swing: number, lift = 0) => { for (const part of ['coxa', 'patab', 'patac']) for (const side of [1, -1] as const) leg(part, side, swing, lift); };
        const claw = (side: 'e' | 'd', x: number, out: number, fore: number, open: number) => { set(`braco-${side}`, x, 0, out); set(`antebraco-${side}`, fore); set(`pinca-${side}`, open); };
        const claws = (x: number, out: number, fore: number, open: number) => { claw('e', x, out, fore, open); claw('d', x, out, fore, open); };
        const click = Math.max(0, Math.sin(time * 5)) * Math.max(0, Math.sin(time * 0.9));
        drop = 0.02 + breath * 0.012;
        rate = 10;
        legs(0);
        set('quadril', 0);
        set('tronco', breath * 0.015);
        set('cabeca', breath * 0.05, sway * 0.35);
        set('barriga', breath * 0.05, sway * 0.12);
        claws(breath * 0.04, 0, -0.05, 0.12 + click * 0.45);
        if (act === 'idle' && Math.sin(time * 0.7) > 0.45) claw('e', -0.35, 0.1, -0.5 + Math.sin(time * 6) * 0.12, 0.3 + Math.sin(time * 12) * 0.25); // shakes a claw at whoever looks
        else if (act === 'walk') {
          // Three legs on the ground at any time.
          for (const [i, part] of ['coxa', 'patab', 'patac'].entries()) for (const side of [1, -1] as const) { const k = (i % 2 ? -1 : 1) * side; leg(part, side, s * k * 0.3, Math.max(0, c * k) * 0.22); }
          set('quadril', 0, 0, s * 0.05);
          if (home) claws(-0.15, 0.05, -0.15, 0.15);
          else { claw('e', -0.9 + s * 0.2, 0.35, -0.7, 0.5); claw('d', -0.9 - s * 0.2, 0.35, -0.7, 0.5); set('cabeca', -0.1, Math.sin(time * 7) * 0.6); set('barriga', 0.12, s * 0.35); } // runs in a panic, looking to every side
          rate = 18;
        } else if (act === 'aim') { set('quadril', -0.16); claws(-1.0, 0.25, -0.45, 0.65); drop = -0.02; rate = 12; }
        else if (act === 'strike') { set('quadril', 0.08); claws(0.2, 0, 0.1, 0); drop = 0.1; rate = 28; }
        else if (act === 'leap' || act === 'dash') { legs(0, 0.75); claws(-0.5, -0.1, -0.9, 0); set('cabeca', 0.5); set('quadril', act === 'leap' ? Math.sin(t * Math.PI) * -0.3 : 0); if (act === 'dash') drop = 0.36; rate = 14; } // tucked into the shell
        else if (act === 'stun') {
          legs(0, 0.1);
          set('cabeca', 0.15 + Math.sin(time * 9) * 0.08, Math.sin(time * 6) * 0.4);
          claws(home ? 0.12 : -0.95, home ? 0.2 : -0.1, home ? 0 : -0.85, 0.2);
          drop = 0.12;
        } else if (act === 'down') { // flat on the sand, claws over his eyes
          legs(0, 0.42);
          set('cabeca', 0.35 + breath * 0.05, 0);
          set('barriga', 0.15, sway * 0.15);
          claws(-0.55, -0.35, -0.75, 0);
          drop = 0.6;
          rate = 5;
        }
      }

      if (name === 'boto' && fish) { // belly down, beating the ground with his tail
        goals.clear();
        const beats = act === 'down' ? 0.15 : 1, s = Math.sin(time * 11) * beats;
        set('quadril', -0.1 * beats + s * 0.13, Math.sin(time * 4.3) * 0.2 * beats, Math.sin(time * 6.1) * 0.22 * beats);
        set('rabo', -s * 0.55 + 0.12, Math.sin(time * 5) * 0.2 * beats);
        drop = 0.75;
        rate = 20;
      } else if (name === 'boto') { // a dance hall of his own: hips on the beat, one hand never far from the hat
        const half = beat * Math.PI, hip = Math.sin(half), step = Math.abs(Math.cos(half)), side = Math.floor(beat / 4) % 2;
        if (act === 'idle' || act === 'fly' || act === 'walk') {
          set('quadril', 0, hip * 0.22, hip * 0.09);
          set('tronco', -0.04, -hip * 0.34, -hip * 0.1);
          set('cabeca', 0.05, hip * 0.2, hip * 0.08);
          set('coxa-e', -0.12 - Math.max(0, hip) * 0.55, 0, 0.1); set('canela-e', 0.12 + Math.max(0, hip) * 0.8);
          set('coxa-d', -0.12 - Math.max(0, -hip) * 0.55, 0, 0.1); set('canela-d', 0.12 + Math.max(0, -hip) * 0.8);
          const up = side ? 'e' : 'd', low = side ? 'd' : 'e';
          set(`braco-${up}`, -2.35, 0, 0.5 + hip * 0.12); set(`antebraco-${up}`, -1.0); // to the brim
          set(`braco-${low}`, -0.5 + hip * 0.3, 0, 0.85); set(`antebraco-${low}`, -0.7 - step * 0.4);
          drop = step * 0.035;
          rate = 13;
        } else if (act === 'aim' || act === 'dash') { // up on one foot, arms overhead or folded in: the pirouette
          const tight = act === 'dash';
          set('quadril', tight ? 0.22 : 0);
          set('tronco', -0.1); set('cabeca', -0.1);
          both('braco', tight ? -1.1 : -2.6, 0, tight ? -0.2 : 0.35); both('antebraco', tight ? -1.8 : -0.5);
          set('coxa-e', 0.05, 0, 0); set('canela-e', 0.05);
          set('coxa-d', -0.95, 0, 0.35); set('canela-d', 1.9);
          rate = 16;
        } else if (act === 'strike') { // throws the water with a wide sweep of the arm
          const now = side ? 'e' : 'd', then = side ? 'd' : 'e';
          set(`braco-${now}`, -1.5, 0, 0.35); set(`antebraco-${now}`, -0.05);
          set(`braco-${then}`, -2.4, 0, 0.5); set(`antebraco-${then}`, -1.0);
          set('tronco', 0.05, side ? -0.45 : 0.45, 0);
          set('coxa-e', -0.5, 0, 0.12); set('canela-e', 0.6); set('coxa-d', 0.35, 0, 0.12); set('canela-d', 0.25);
          rate = 24;
        }
      }

      const serpent = name === 'jormungandr';
      if (name === 'boitata' || serpent) { // a neck that never stops swaying over the coil
        goals.clear();
        const jaw = (x: number) => set('mandibula', x), slow = Math.sin(time * (serpent ? 0.8 : 1.3)), quick = Math.sin(time * 7);
        drop = 0;
        rate = 9;
        set('tronco', 0.05 + breath * 0.04, slow * 0.25, sway * 0.1);
        set('cabeca', 0.02 - breath * 0.05, slow * 0.3, -sway * 0.08);
        jaw(0.12 + Math.max(0, Math.sin(time * 0.9)) * 0.25);
        if (act === 'fly' || act === 'walk') { const lean = Math.min(speed / 26, 0.55); set('tronco', lean, slow * 0.2, sway * 0.12); set('cabeca', -lean * 0.85, slow * 0.2); }
        else if (act === 'aim') { set('tronco', -0.42, 0, quick * 0.04); set('cabeca', 0.45); jaw(0.75); rate = 11; }
        else if (act === 'strike') { set('tronco', 0.3); set('cabeca', -0.25); jaw(0.8); rate = 26; }
        else if (act === 'dash' || act === 'leap') { set('tronco', 0.95, 0, quick * 0.05); set('cabeca', -0.85); jaw(t < 0.8 ? 0.8 : 0.1); rate = 18; }
        else if (act === 'stun' && serpent) { set('tronco', 0.95 + quick * 0.03, 0, quick * 0.05); set('cabeca', -0.75, 0, quick * 0.09); jaw(0.3 + quick * 0.04); } // tugs at her own tail
        else if (act === 'down' && serpent) { set('tronco', 1.2, 0, 0); set('cabeca', -0.95, 0, 0.1); jaw(0.04 + breath * 0.02); rate = 2.5; } // lays it down
        else if (act === 'stun') { set('tronco', 0.5 + breath * 0.05, slow * 0.55, sway * 0.12); set('cabeca', -0.2, Math.sin(time * 2.6) * 0.5, slow * 0.2); jaw(0.06 + Math.max(0, quick) * 0.05); } // feels its way in the dark
        else if (act === 'down') { set('tronco', 0.75, 0, 0.12); set('cabeca', 0.35, sway * 0.12); jaw(0.03); rate = 4; } // bows its head
      }

      if (name === 'nidhogg') { // out of his burrow like a worm out of an apple, always chewing
        goals.clear();
        const jaw = (x: number) => set('mandibula', x), slow = Math.sin(time * 1.1), quick = Math.sin(time * 13), chew = Math.max(0, Math.sin(time * 8)) * 0.16;
        const paws = (x: number, out: number, fore: number) => { both('braco', x, 0, out); both('antebraco', fore); };
        drop = 0;
        rate = 9;
        set('tronco', 0.04 + breath * 0.04, slow * 0.28, sway * 0.08);
        set('cabeca', 0.05 - breath * 0.04, slow * 0.25, sway * 0.12);
        jaw(0.08 + chew);
        paws(-0.1 + breath * 0.06, 0, -0.15);
        if (act === 'idle' && Math.sin(time * 0.7) > 0.35) { set('braco-d', -0.5, 0, 0.1); set('antebraco-d', -0.4 + quick * 0.2); set('cabeca', -0.12, slow * 0.1, 0.14); jaw(0.2 + Math.max(0, Math.sin(time * 10)) * 0.25); } // complains to whoever looks
        else if (act === 'aim') { set('tronco', -0.42, 0, quick * 0.03); set('cabeca', 0.42, 0, quick * 0.03); jaw(0.8); paws(-0.7, 0.35, -0.3); rate = 11; }
        else if (act === 'strike') { set('tronco', 0.22); set('cabeca', -0.2); jaw(0.7); paws(0.3, 0.2, 0); rate = 26; }
        else if (act === 'dash') { set('tronco', 1.5); set('cabeca', -0.8); jaw(0.95); paws(1.1, 0.2, 0.2); drop = -0.6; rate = 16; }
        else if (act === 'stun') { const pull = Math.sin(time * 9); set('tronco', 1.55 + pull * 0.06, 0, quick * 0.05); set('cabeca', -0.7 - pull * 0.14, 0, quick * 0.05); jaw(0.12); paws(-0.6 + pull * 0.35, 0.3, -0.3); drop = -0.5 - pull * 0.05; rate = 16; } // his teeth are in the ground, and he pushes with both paws
        else if (act === 'leap') { set('tronco', -0.05, 0, quick * 0.05); set('cabeca', -0.55); jaw(0.3); paws(-1.4 + quick * 0.4, 0.2, -0.3); rate = 14; } // digs
        else if (act === 'down') { set('tronco', 0.6 + t * 0.15, 0, 0.1); set('cabeca', 0.3, sway * 0.15); jaw(0.05); paws(-0.35, -0.1, -0.5); rate = 4; } // hangs his head
      }

      if (name === 'hel') { // a lady never hurries: the gown moves more than she does
        const slow = Math.sin(time * 1.2), quick = Math.sin(time * 6);
        both('coxa', 0.1 + slow * 0.05, 0, 0.0);
        both('canela', 0.22 + Math.sin(time * 1.2 - 0.8) * 0.09);
        set('capa', 0.18 + slow * 0.06);
        set('cabeca', 0.04 + breath * 0.02, sway * 0.12, slow * 0.03);
        if (act === 'idle' || act === 'fly' || act === 'walk') {
          set('quadril', Math.min(speed / 60, 0.25));
          both('braco', -0.42 + breath * 0.03, 0, 0.0); both('antebraco', -0.95, 0, -0.45); // hands folded before her
        } else if (act === 'aim') { set('tronco', -0.12); set('cabeca', -0.1); both('braco', -0.7, 0, 1.25); both('antebraco', -0.35 + quick * 0.05); }
        else if (act === 'strike') { set('tronco', 0.14); both('braco', -1.45, 0, 0.12); both('antebraco', -0.1); rate = 20; }
        else if (act === 'down') { // sits down, with somebody in her lap
          drop = 0.46;
          rate = 5;
          set('quadril', 0); set('tronco', 0.06 + breath * 0.02); set('cabeca', 0.38, slow * 0.1, 0.08);
          both('coxa', -1.5, 0, 0.02); both('canela', 1.48);
          both('braco', -0.55, 0, 0.12); both('antebraco', -1.0 + Math.max(0, slow) * 0.1, 0, -0.5);
          set('capa', 0.1);
        }
      }

      if (name === 'matinta' && owl) { // broad, slow wings that make no sound
        goals.clear();
        const slow = Math.sin(time * 1.1), beat = Math.sin(time * 4.4), late = Math.sin(time * 4.4 - 0.9);
        let lift = beat * 0.42, sweep = 0.05, bend = late * 0.3;
        drop = beat * 0.06;
        rate = 12;
        set('quadril', Math.min(speed / 45, 0.45));
        set('mascara', -Math.min(speed / 45, 0.45) * 0.8, slow * 0.35, Math.sin(time * 0.6) * 0.14); // owls turn their heads all the time
        if (act === 'aim') { set('quadril', -0.3); set('mascara', -0.25, 0, Math.sin(time * 30) * 0.03); lift = 0.75 + Math.sin(time * 14) * 0.08; bend = 0.15; } // a deep breath
        else if (act === 'strike') { set('quadril', 0.12); set('mascara', 0.12); lift = -0.1; rate = 24; }
        else if (act === 'dash') { set('quadril', 0.95); set('mascara', -0.8); lift = 0.1; sweep = 0.75; bend = -0.2; rate = 18; }
        else if (act === 'leap') { set('quadril', -0.35); set('mascara', 0.3); lift = 0.5 + Math.sin(time * 12) * 0.35; bend = Math.sin(time * 12 - 0.8) * 0.3; } // brakes, talons first
        else if (act === 'stun' || act === 'down') { set('quadril', 0.05); set('mascara', 0.2, slow * 0.3); lift = -0.75; sweep = 0.5; bend = -0.3; }
        for (const [side, s] of [['e', 1], ['d', -1]] as const) { set(`voo-${side}`, 0, s * sweep, lift); set(`pluma-${side}`, 0, s * sweep * 0.4, bend); }
      } else if (name === 'matinta') { // bent, unhurried, and never far from her mug
        const slow = Math.sin(time * 1.2), sip = act === 'stun' || act === 'down' ? Math.max(0, Math.sin(time * 1.5)) ** 0.5 : Math.max(0, Math.sin(time * 0.8) - 0.75) * 4;
        drop = 0;
        set('quadril', 0); set('saia', breath * 0.012, slow * 0.05);
        set('tronco', 0.1 + breath * 0.025 - sip * 0.1, slow * 0.08);
        set('cabeca', -0.04 - sip * 0.16, sway * 0.22 * (1 - sip), slow * 0.05);
        set('braco-d', -0.42 - sip * 0.42, 0, 0.05 - sip * 0.1); set('antebraco-d', -1.1 - sip * 0.72, 0, -0.1 - sip * 0.32);
        set('braco-e', -0.2 + breath * 0.03, 0, 0.12); set('antebraco-e', -0.85, 0, -0.45);
        if (act === 'aim' || act === 'strike') { set('braco-e', -1.5, 0, 0.1); set('antebraco-e', -0.3 + Math.sin(time * 11) * 0.25); set('tronco', 0.2); } // that finger, up
        rate = 7;
      }

      if (name === 'cuca') { // sitting up in bed, for want of anything better
        const shut = act === 'down' || act === 'leap' && t > 0.25, lids = joints.get('sono'), nod = Math.sin(time * 0.9);
        if (lids) lids.visible = shut;
        for (const part of ['quadril', 'mandibula', 'tronco']) set(part, 0);
        set('quadril', Math.sin(time * 0.8) * 0.025, 0, Math.sin(time * 0.6) * 0.03);
        set('tronco', breath * 0.02, sway * 0.03); set('cabeca', 0.08 + breath * 0.03, sway * 0.14); set('mandibula', 0.03 + breath * 0.02);
        both('braco', -0.05 + breath * 0.03, 0, 0.04); both('antebraco', -0.1);
        if (act === 'aim') { set('tronco', -0.12); set('cabeca', -0.12); set('mandibula', 0.3); both('braco', -1.6, 0, 0.3); both('antebraco', -0.5); }
        else if (act === 'strike') { set('tronco', 0.22); set('mandibula', 0.4); both('braco', -0.9, 0, 0.1); both('antebraco', -0.1); rate = 22; }
        else if (act === 'stun') { set('cabeca', 0.3 + Math.max(0, nod) * 0.3, sway * 0.08, 0.1); set('tronco', 0.1 + Math.max(0, nod) * 0.06); rate = 5; } // nodding off
        else if (act === 'leap') { const wide = Math.sin(Math.min(1, t) * Math.PI); set('cabeca', -0.5 * wide, 0, 0.05); set('mandibula', 0.85 * wide); set('tronco', -0.14 * wide); set('braco-e', -1.7 * wide, 0, 0.55 * wide); set('antebraco-e', -0.9 * wide); rate = 12; } // the yawn
        else if (act === 'dash') { set('tronco', -0.15); set('cabeca', -0.25, Math.sin(time * 14) * 0.12); set('mandibula', 0.6); both('braco', -0.8, 0, 0.6); rate = 24; } // who was that?
        else if (act === 'down') { set('tronco', -0.16 + breath * 0.03); set('cabeca', 0.25 + breath * 0.05, 0.1, 0.16); set('mandibula', 0.06 + Math.max(0, breath) * 0.12); both('braco', 0.05); both('antebraco', 0.05); rate = 4; }
        drop = Math.sin(time * 1.1) * 0.04;
      }
      if (name === 'mapinguari') { // hands on his belly: a promise is a promise
        const s = Math.sin(stride), ring = Math.sin(time * 42) * 0.035, yawn = act === 'stun' || act === 'down' && t < 0.55;
        const lid = joints.get('tampa'), throat = joints.get('goela'), hand = joints.get('ponteiro');
        if (lid && throat && hand) { lid.visible = !yawn; throat.visible = yawn; hand.visible = !yawn; hand.rotation.z = -Math.PI * 2 * (hour < 0 ? Math.floor(time * 2) / 24 : hour); }
        set('tronco', 0.04 + breath * 0.02, sway * 0.04); set('cabeca', breath * 0.03, sway * 0.18);
        both('braco', -0.12 + breath * 0.04, 0, 0.08); both('antebraco', -0.3); both('coxa', 0, 0, 0.04);
        if (act === 'idle') { if (Math.sin(time * 0.6) > 0.2) { set('braco-d', -0.55, 0, -0.1); set('antebraco-d', -1.2 + Math.sin(time * 6) * 0.12, 0, -0.5); set('cabeca', 0.3, 0.1); } } // pats his belly, looking down at it
        else if (act === 'walk') { set('quadril', 0, 0, s * 0.07); set('tronco', 0.08, s * 0.1); set('braco-e', s * 0.45, 0, 0.14); set('braco-d', -s * 0.45, 0, 0.14); both('antebraco', -0.35); }
        else if (act === 'aim') { set('tronco', -0.18); set('cabeca', 0.05); both('braco', -2.6, 0, 0.25); both('antebraco', -0.45); }
        else if (act === 'strike') { set('tronco', 0.4); set('cabeca', -0.25); both('braco', -1.0, 0, 0.12); both('antebraco', -0.35); rate = 24; }
        else if (act === 'leap') { set('tronco', 0.12); both('braco', -2.4, 0, 0.5); both('antebraco', -0.3); both('coxa', -0.5, 0, 0.2); both('canela', 0.7); }
        else if (act === 'dash') { set('quadril', 0.35); set('cabeca', -0.3); both('braco', 0.5, 0, 0.4); }
        else if (act === 'stun') { set('tronco', -0.16 + ring, ring); set('cabeca', -0.3, ring * 3); both('braco', 0.25 + ring, 0, 0.85); both('antebraco', -0.7); both('coxa', 0, 0, 0.14); rate = 16; } // every alarm in town at once
        else if (act === 'down') { set('tronco', -0.1 + (yawn ? ring : breath * 0.02)); set('cabeca', yawn ? -0.35 : 0.2, sway * 0.15); both('coxa', -1.4, 0, 0.25); both('canela', 0.2); both('braco', -0.5, 0, -0.02); both('antebraco', -1.0, 0, -0.45); }
      }
      if (name === 'papao') { // all arms, and not half as brave as he looks
        const s = Math.sin(stride), shiver = Math.sin(time * 38) * 0.03;
        set('tronco', breath * 0.03, sway * 0.06); set('cabeca', breath * 0.03, sway * 0.16, sway * 0.05);
        both('braco', breath * 0.05, 0, 0.12); both('antebraco', -0.2 + breath * 0.04);
        if (act === 'idle' && Math.sin(time * 0.7) > 0.3) { set('braco-d', -2.4, 0, 0.35 + Math.sin(time * 7) * 0.2); set('antebraco-d', -0.4); } // practises his boo
        else if (act === 'walk') { set('quadril', 0, 0, s * 0.1); set('tronco', 0.1, s * 0.12); set('braco-e', s * 0.4, 0, 0.18); set('braco-d', -s * 0.4, 0, 0.18); }
        else if (act === 'aim') { set('tronco', -0.2); set('cabeca', -0.2); both('braco', -2.5, 0, 0.45 + Math.sin(time * 16) * 0.06); both('antebraco', -0.35); }
        else if (act === 'strike') { set('tronco', 0.35); set('cabeca', -0.15); both('braco', -1.4, 0, 0.3); both('antebraco', -0.1); rate = 24; }
        else if (act === 'dash') { set('quadril', 0); set('tronco', 0.2); set('cabeca', -0.1); both('braco', -1.6, 0, 0.35); both('antebraco', -0.2); }
        else if (act === 'leap') { set('tronco', 0.1); both('braco', -2.7, 0, 0.7); both('antebraco', -0.2); both('coxa', -0.6, 0, 0.3); both('canela', 0.8); }
        else if (act === 'stun') { set('tronco', 0.16, shiver); set('cabeca', 0.2, shiver * 1.5); both('braco', -1.5 + shiver, 0, -0.22); both('antebraco', -1.2, 0, -0.75); both('coxa', 0, 0, -0.05); rate = 14; } // if I can't see you, you can't see me
        else if (act === 'down') { set('tronco', 0.05 + breath * 0.02); set('cabeca', 0.12, sway * 0.2); both('coxa', -1.45, 0, 0.18); both('canela', 0.15); set('braco-e', -0.7, 0, -0.25); set('antebraco-e', -0.9, 0, -0.5); set('braco-d', -0.6, 0, -0.2); set('antebraco-d', -0.8, 0, -0.4); } // sits down and hugs his bear
      }

      if (name === 'logi') { // light on his feet, and always at the table
        const s = Math.sin(stride), munch = Math.sin(time * 9), hic = Math.max(0, Math.sin(time * 4.4)) ** 14;
        const crown = joints.get('juba'), back = joints.get('chama');
        for (const [joint, k] of [[crown, 1], [back, 0.5]] as const) if (joint) { joint.scale.set(1 + Math.sin(time * 11) * 0.04 * k, 1 + Math.sin(time * 8.3) * 0.12 * k + Math.sin(time * 19) * 0.04 * k, 1 + Math.cos(time * 10) * 0.04 * k); joint.rotation.z = Math.sin(time * 5.1) * 0.07 * k; }
        set('tronco', breath * 0.03, sway * 0.05, sway * 0.03); set('cabeca', breath * 0.04, sway * 0.18, sway * 0.06);
        both('braco', -0.2 + breath * 0.05, 0, 0.1); both('antebraco', -0.35); both('coxa', 0, 0, 0.02);
        if (act === 'idle') { if (Math.sin(time * 0.8) > -0.1) { set('braco-d', -0.75 - munch * 0.12, 0, 0.12); set('braco-e', -0.75 + munch * 0.12, 0, 0.12); both('antebraco', -0.5); set('cabeca', 0.06 + munch * 0.05, sway * 0.12); } } // drums on the table with his cutlery
        else if (act === 'walk') { set('quadril', 0, 0, s * 0.1); set('tronco', 0.06, s * 0.12, -s * 0.08); set('coxa-e', -s * 0.6); set('coxa-d', s * 0.6); set('canela-e', Math.max(0, -s) * 0.7); set('canela-d', Math.max(0, s) * 0.7); set('braco-e', -0.4 + s * 0.35, 0, 0.16); set('braco-d', -0.4 - s * 0.35, 0, 0.16); }
        else if (act === 'aim') { set('tronco', -0.22); set('cabeca', -0.22); both('braco', -2.2, 0, 0.35); both('antebraco', -0.3); } // breathes in
        else if (act === 'strike') { set('tronco', 0.3); set('cabeca', 0.1); both('braco', -0.7, 0, 0.45); both('antebraco', -0.2); rate = 22; }
        else if (act === 'leap') { set('tronco', 0.05); both('braco', -2.3, 0, 0.6); both('antebraco', -0.3); both('coxa', -0.6, 0, 0.25); both('canela', 0.8); }
        else if (act === 'dash') { set('quadril', 0.3); set('cabeca', -0.3); both('braco', 0.4, 0, 0.5); }
        else if (act === 'stun') { set('tronco', 0.14 - hic * 0.3, Math.sin(time * 34) * 0.03); set('cabeca', 0.16 - hic * 0.45, 0); both('braco', -0.75 - hic * 0.4, 0, -0.12 + hic * 0.4); both('antebraco', -0.8, 0, -0.35); both('coxa', 0, 0, -0.04); rate = 16; } // cold, wet, and with the hiccups
        else if (act === 'down') { set('tronco', -0.06 + breath * 0.02 - hic * 0.2); set('cabeca', 0.08 - hic * 0.3, sway * 0.2); both('coxa', -1.4, 0, 0.22); both('canela', 0.1); both('braco', -0.55, 0, 0.05); both('antebraco', -0.35); }
      }

      if (name === 'lobisomem') { // a gentleman above the belt, a wolf below it
        const s = Math.sin(stride * 1.5), sniff = Math.sin(time * 11), bag = joints.get('maleta');
        if (bag) bag.visible = act !== 'stun';
        const carry = (lift = 0) => { set('braco-e', -0.05 + lift, 0, 0.62); set('antebraco-e', -0.1, 0, 0.12); set('maleta', lift * 0.5); };
        set('quadril', 0); set('tronco', 0.12 + breath * 0.02, sway * 0.04); set('cabeca', -0.06 + breath * 0.02, sway * 0.22); set('cauda', sway * 0.08, sway * 0.2); both('coxa', -0.05); both('canela', 0.08);
        drop = 0.02; carry(); set('braco-d', -0.1, 0, 0.08); set('antebraco-d', -0.45);
        if (act === 'idle') { set('braco-d', -0.75, 0, -0.25); set('antebraco-d', -1.35, 0, -0.35); } // straightens his tie
        else if (act === 'walk') { drop = 0.16; set('tronco', 0.32, s * 0.08); set('cabeca', -0.28, 0); set('coxa-e', -s * 0.75); set('coxa-d', s * 0.75); set('canela-e', 0.15 + Math.max(0, -s) * 0.9); set('canela-d', 0.15 + Math.max(0, s) * 0.9); set('braco-d', s * 0.7, 0, 0.1); }
        else if (act === 'aim') { set('tronco', -0.12); set('cabeca', -0.75, 0, sniff * 0.02); set('braco-d', -0.9, 0, 0.5); set('antebraco-d', -1.0); } // at the moon
        else if (act === 'dash') { set('quadril', 0.35); set('tronco', 0.45); set('cabeca', -0.7); carry(0.4); set('braco-d', -2.1, 0, 0.1); set('antebraco-d', -0.2); set('coxa-e', 0.7); set('coxa-d', -0.9); set('canela-e', 0.4); set('canela-d', 0.6); rate = 18; }
        else if (act === 'strike') { set('tronco', 0.3); set('cabeca', -0.2); set('braco-d', -0.6, 0, -0.35); set('antebraco-d', -0.2); rate = 18; }
        else if (act === 'leap') { set('tronco', 0.35); carry(0.5); set('braco-d', -1.7, 0, 0.5); both('coxa', -0.9); both('canela', 1.3); }
        else if (act === 'stun' || act === 'down') { // on his knees, among the receipts
          drop = 0.75;
          const pick = Math.sin(time * 5), busy = act === 'stun';
          set('tronco', busy ? 0.75 : 0.25); set('cabeca', busy ? 0.1 + Math.abs(pick) * 0.1 : -0.1, busy ? pick * 0.35 : 0); both('coxa', -1.35, 0, 0.12); both('canela', 2.0); set('cauda', 0.4, sway * 0.4);
          if (busy) { set('braco-e', -1.0 + pick * 0.45, 0, 0.1); set('braco-d', -1.0 - pick * 0.45, 0, 0.1); set('antebraco-e', -0.25 - Math.max(0, -pick) * 0.9); set('antebraco-d', -0.25 - Math.max(0, pick) * 0.9); rate = 14; }
          else { set('braco-d', -0.75, 0, -0.25); set('antebraco-d', -1.35, 0, -0.35); }
        }
      }

      if (name === 'mula') { // four legs again, but hooves instead of paws
        goals.clear();
        const run = Math.sin(stride * 0.9), lift = Math.cos(stride * 0.9);
        const leg = (side: 'e' | 'd', front: number, knee: number, hind: number, hock: number) => { set(`braco-${side}`, front); set(`antebraco-${side}`, knee); set(`coxa-${side}`, hind); set(`canela-${side}`, hock); };
        const legs = (...turns: [number, number, number, number]) => { leg('e', ...turns); leg('d', ...turns); };
        const fire = joints.get('fogo'), small = act === 'stun' || act === 'down';
        if (fire) { const tall = small ? 0.3 : 1 + Math.sin(time * 13) * 0.05 + (act === 'aim' ? 0.25 : 0), to = (is: number, want: number) => is + (want - is) * 0.12; fire.scale.set(to(fire.scale.x, small ? 0.4 : 1), to(fire.scale.y, tall), to(fire.scale.z, small ? 0.4 : 1)); }
        drop = 0; rate = 10;
        legs(0, 0, 0, 0); set('quadril', 0); set('tronco', breath * 0.012); set('cabeca', breath * 0.03, sway * 0.18); set('cauda', 0.1 + Math.max(0, Math.sin(time * 3)) * 0.15, Math.sin(time * 2.1) * 0.3); set('fogo', 0, Math.sin(time * 5) * 0.05);
        if (act === 'idle') { const paw = Math.max(0, Math.sin(time * 1.4)); leg('d', -paw * 0.55, paw * 1.1, 0, 0); } // scrapes the ground
        else if (act === 'walk') {
          leg('e', -run * 0.55, Math.max(0, lift) * 0.9, run * 0.5, Math.max(0, -lift) * 0.55); leg('d', run * 0.55, Math.max(0, -lift) * 0.9, -run * 0.5, Math.max(0, lift) * 0.55);
          set('cabeca', 0.1 + Math.abs(run) * 0.08, 0); set('cauda', 0.45, run * 0.15); rate = 18;
        } else if (act === 'aim') { set('quadril', -0.42); leg('e', -1.0 + Math.sin(time * 14) * 0.25, 1.3, 0.4, 0); leg('d', -0.9 - Math.sin(time * 14) * 0.25, 1.4, 0.4, 0); set('cabeca', -0.05); set('cauda', 0.5); drop = 0.02; } // rears up
        else if (act === 'strike') { set('quadril', 0.12); legs(0.15, 0, -0.7, 0.2); set('cabeca', 0.3); rate = 24; }
        else if (act === 'dash' || act === 'leap') { const beat = Math.sin(time * 15); set('quadril', beat * 0.1); set('cabeca', 0.3 - beat * 0.12); set('cauda', 0.95); leg('e', -0.35 - beat * 0.75, Math.max(0, beat) * 0.9, 0.2 + beat * 0.75, Math.max(0, -beat) * 0.8); leg('d', -0.25 - beat * 0.65, Math.max(0, beat) * 0.7, 0.1 + beat * 0.7, Math.max(0, -beat) * 0.8); rate = 22; }
        else if (act === 'stun') { set('cabeca', 0.5 + Math.sin(time * 1.6) * 0.05, sway * 0.12); set('tronco', 0.03); leg('d', 0, 0, -0.18, 0.35); set('cauda', 0, Math.sin(time * 2.4) * 0.35); rate = 5; } // rests a hind leg, as they do
        else if (act === 'down') { legs(-1.45, 0.4, -1.15, 1.6); set('cabeca', 0.1, sway * 0.2); set('cauda', 0.75, Math.sin(time * 5) * 0.3); drop = 0.9; rate = 5; }
      }

      if (name === 'iara') { // no legs: the wave carries her
        goals.clear();
        const wave = joints.get('saia'), low = act === 'stun' || act === 'down', to = (is: number, want: number) => is + (want - is) * 0.14, swell = Math.sin(time * 2.6);
        if (wave) { wave.scale.set(to(wave.scale.x, low ? 1.5 : 1 + swell * 0.04), to(wave.scale.y, low ? 0.14 : 1 - swell * 0.05), to(wave.scale.z, low ? 1.5 : 1 + swell * 0.04)); wave.position.y = to(wave.position.y, rest.get('saia')!.y + (low ? 0.33 : 0)); wave.rotation.y = (time * 1.7) % (Math.PI * 2); }
        drop = low ? 0.62 : swell * 0.02; rate = 8;
        set('quadril', 0); set('tronco', breath * 0.02, sway * 0.12, swell * 0.03); set('cabeca', breath * 0.03, sway * 0.18, sway * 0.08); set('rolo', 0, Math.sin(time * 1.9) * 0.12); set('capa', 0.05 + breath * 0.03, 0, swell * 0.03);
        set('braco-e', -0.35, 0, 0.3); set('antebraco-e', -0.55); set('braco-d', -0.15, 0, 0.25); set('antebraco-d', -0.35);
        if (act === 'idle') { set('braco-e', -0.8, 0, 0.05); set('antebraco-e', -1.9, 0, -0.35); set('cabeca', 0.08, 0.2, 0.1); set('braco-d', -0.6, 0, 0.55); set('antebraco-d', -2.1, 0, -0.5); } // the mirror, and a hand in her hair
        else if (act === 'walk') { set('quadril', 0.1); set('capa', 0.35 + swell * 0.05); set('tronco', 0.02, Math.sin(time * 2.2) * 0.14); }
        else if (act === 'aim') { set('tronco', -0.12); both('braco', -2.3, 0, 0.45); both('antebraco', -0.4); set('cabeca', -0.1); }
        else if (act === 'strike') { set('tronco', 0.25); both('braco', -1.3, 0, 0.2); both('antebraco', -0.1); rate = 22; }
        else if (act === 'dash') { const beat = Math.sin(time * 2.1); set('tronco', -0.06, beat * 0.2, beat * 0.08); set('cabeca', -0.14, -beat * 0.15, -beat * 0.12); set('braco-e', -1.15 - beat * 0.15, 0, 0.75 + beat * 0.12); set('braco-d', -1.15 + beat * 0.15, 0, 0.75 - beat * 0.12); both('antebraco', -0.35); set('capa', 0.2 + beat * 0.08); } // sings
        else if (act === 'leap') { set('quadril', 0.3); both('braco', -2.7, 0, 0.2); set('rolo', 0.7); set('capa', 0.6); }
        else if (act === 'stun') { set('rolo', 1.2 + Math.sin(time * 3) * 0.06, Math.sin(time * 1.5) * 0.1); set('tronco', 0.16, sway * 0.1); set('cabeca', 0.05, Math.sin(time * 1.4) * 0.4, Math.sin(time * 1.4) * 0.2); set('braco-e', -0.5, 0, 0.35); set('antebraco-e', -0.9); set('braco-d', -0.75, 0, -0.1); set('antebraco-d', -2.0, 0, -0.3); set('capa', -0.05); } // sits on the ground, chin in hand
        else if (act === 'down') { set('rolo', 1.2 + Math.sin(time * 4) * 0.06, 0); set('tronco', 0.05); set('cabeca', 0.05, sway * 0.2); both('braco', -0.5, 0, 0.1); both('antebraco', -0.8, 0, -0.4); set('capa', -0.05); }
      }

      if (name === 'curupira') { // never still, and the knees bend like everybody's: only the feet are the other way round
        const s = Math.sin(stride * 1.7), hop = Math.abs(Math.sin(time * 5)), mane = joints.get('juba');
        if (mane) mane.scale.set(1 + Math.sin(time * 11) * 0.04, 1 + Math.sin(time * 8.3) * 0.1 + Math.sin(time * 19) * 0.04, 1 + Math.cos(time * 10) * 0.04);
        set('quadril', 0); set('tronco', 0.05 + breath * 0.03, sway * 0.12); set('cabeca', breath * 0.04, sway * 0.25, sway * 0.14); both('braco', -0.1, 0, 0.12); both('antebraco', -0.35); both('coxa', -0.12, 0, 0.05); both('canela', 0.2); drop = 0.02;
        if (act === 'idle') { set('braco-d', -1.35, 0, -0.25); set('antebraco-d', -1.75, 0, -0.4); set('cabeca', -0.05, sway * 0.3, 0.15); } // whistles through his fingers
        else if (act === 'walk') { set('tronco', 0.2, s * 0.15); set('coxa-e', -s * 0.85); set('coxa-d', s * 0.85); set('canela-e', 0.15 + Math.max(0, -s) * 1.1); set('canela-d', 0.15 + Math.max(0, s) * 1.1); set('braco-e', s * 0.9, 0, 0.2); set('braco-d', -s * 0.9, 0, 0.2); both('antebraco', -0.9); drop = 0.05; rate = 16; }
        else if (act === 'aim') { set('tronco', -0.2); both('braco', -2.5, 0, 0.35); both('antebraco', -0.5); set('cabeca', -0.1); }
        else if (act === 'strike') { set('tronco', 0.35); both('braco', -1.1, 0, 0.1); both('antebraco', -0.1); rate = 24; }
        else if (act === 'leap' || act === 'dash') { set('tronco', 0.1); both('braco', -2.6, 0, 0.6); both('coxa', -1.1, 0, 0.25); both('canela', 1.6); rate = 14; }
        else if (act === 'stun') { set('quadril', -0.35); set('tronco', 0.05, Math.sin(time * 4) * 0.12); set('cabeca', 0.1, Math.sin(time * 3) * 0.3, Math.sin(time * 3.4) * 0.25); set('coxa-e', -1.25 + Math.sin(time * 9) * 0.25, 0, 0.3); set('coxa-d', -1.25 - Math.sin(time * 9) * 0.25, 0, 0.3); both('canela', 0.35); both('braco', 0.55, 0, 0.5); both('antebraco', -0.25); drop = 0.75; rate = 12; } // on his bottom, legs in the air
        else if (act === 'down') { set('tronco', 0.05); set('cabeca', -0.05, sway * 0.2, sway * 0.1); both('braco', -2.7, 0, 0.35 + hop * 0.15); both('antebraco', -0.2); drop = 0.02; } // jumps for joy, in place
      }

      if (name === 'skrymir') { // walks in his sleep, arms out in front
        const s = Math.sin(stride), snore = Math.sin(time * 1.5), lids = joints.get('palpebra'), awake = act === 'stun';
        if (lids) lids.visible = !awake;
        set('quadril', 0); set('tronco', 0.04 + snore * 0.05); set('cabeca', 0.18 - snore * 0.14, 0, sway * 0.12); set('juba', snore * 0.08, 0, sway * 0.12); both('braco', -0.1, 0, 0.1 + snore * 0.04); both('antebraco', -0.2);
        if (act === 'idle') { set('cabeca', 0.3 - snore * 0.16, 0, 0.14); set('tronco', 0.1 + snore * 0.05, 0, Math.sin(time * 0.7) * 0.06); }
        else if (act === 'walk') { both('braco', -1.35, 0, 0.05); set('braco-e', -1.2, 0, 0.12); both('antebraco', -0.12); set('quadril', 0, 0, s * 0.12); set('tronco', 0.06, s * 0.1, -s * 0.1); set('coxa-e', -s * 0.5); set('coxa-d', s * 0.5); set('canela-e', Math.max(0, -s) * 0.6); set('canela-d', Math.max(0, s) * 0.6); set('cabeca', 0.05, 0, s * 0.12); }
        else if (act === 'aim') { set('tronco', -0.22); set('cabeca', -0.38); both('braco', -0.3, 0, 0.55); } // breathes in, all of it
        else if (act === 'strike') { set('tronco', 0.25); set('cabeca', 0.1); both('braco', -0.5, 0, 0.4); set('coxa-d', -0.25); rate = 20; }
        else if (act === 'leap') { set('tronco', 0.1); both('braco', -1.5, 0, 0.3); both('coxa', -0.7, 0, 0.2); both('canela', 0.9); }
        else if (awake) { const daze = Math.sin(time * 5); set('tronco', -0.08, daze * 0.08); set('cabeca', -0.05, Math.sin(time * 2.6) * 0.5, daze * 0.08); both('coxa', -1.45, 0, 0.28); both('canela', 0.12); set('braco-e', 0.3, 0, 0.45); set('antebraco-e', -0.2); set('braco-d', -0.9, 0, 0.55); set('antebraco-d', -2.2, 0, -0.2); drop = 0.55; rate = 11; } // scratches his head
        else if (act === 'down') { set('tronco', 0.12 + snore * 0.05); set('cabeca', 0.35 - snore * 0.1, 0, 0.3); both('coxa', -1.45, 0, 0.2); both('canela', 0.1); both('braco', -0.55, 0, -0.1); both('antebraco', -0.9, 0, -0.5); drop = 0.55; rate = 5; } // back to sleep, with the mitten for a pillow
      }

      if (name === 'hugi') { // he runs even when he stands
        const s = Math.sin(stride * 1.6), jog = Math.sin(time * 9);
        set('quadril', 0); set('tronco', 0.04 + breath * 0.03); set('cabeca', -0.03, sway * 0.25); set('juba', Math.sin(time * 6) * 0.05, Math.sin(time * 4.3) * 0.08); both('braco', -0.1, 0, 0.1); both('antebraco', -0.5); drop = 0.02;
        const sprint = (lean: number, wide: number) => { set('tronco', lean, s * 0.18); set('cabeca', -lean * 0.8); set('coxa-e', -0.25 - s * wide); set('coxa-d', -0.25 + s * wide); set('canela-e', 0.35 + Math.max(0, -s) * 1.4); set('canela-d', 0.35 + Math.max(0, s) * 1.4); set('braco-e', s * 1.1, 0, 0.1); set('braco-d', -s * 1.1, 0, 0.1); both('antebraco', -1.5); drop = 0.3; rate = 20; };
        if (act === 'idle') { set('coxa-e', -Math.max(0, jog) * 0.7); set('coxa-d', -Math.max(0, -jog) * 0.7); set('canela-e', Math.max(0, jog) * 1.1); set('canela-d', Math.max(0, -jog) * 1.1); set('braco-e', jog * 0.5, 0, 0.1); set('braco-d', -jog * 0.5, 0, 0.1); both('antebraco', -1.4); rate = 18; } // jogs on the spot
        else if (act === 'walk') sprint(0.3, 0.9);
        else if (act === 'dash') sprint(0.42, 1.1);
        else if (act === 'leap') { sprint(0.55, 1.2); both('braco', 0.9, 0, 0.35); both('antebraco', -0.1); } // arms back, like in the cartoons
        else if (act === 'aim') { set('quadril', 0.1); set('tronco', 0.75); set('cabeca', -0.7); set('coxa-e', -1.25); set('canela-e', 1.1); set('coxa-d', -0.1); set('canela-d', 1); both('braco', -0.75, 0, 0.1); both('antebraco', -0.1); drop = 0.35; } // on your marks
        else if (act === 'strike') { set('tronco', 0.2); set('braco-d', -1.5); set('antebraco-d', -0.1); }
        else if (act === 'stun') { const pant = Math.sin(time * 7); set('tronco', 0.32 + pant * 0.06); set('cabeca', -0.15, Math.sin(time * 2.4) * 0.35, 0.12); both('coxa', -1.5, 0, 0.22); set('canela-e', 0.1); set('canela-d', 0.6); both('braco', -0.5, 0, 0.2); both('antebraco', -0.35); drop = 0.8; rate = 12; } // sits down, out of breath
        else if (act === 'down') { const pant = Math.sin(time * 5); set('tronco', 0.62 + pant * 0.05); set('cabeca', -0.45 + pant * 0.04); both('braco', -0.95, 0, -0.02); both('antebraco', -0.15); both('coxa', -0.35, 0, 0.12); both('canela', 0.45); drop = 0.1; } // hands on his knees
      }

      if (name === 'elli') { // slow, kind, and impossible to push
        const s = Math.sin(stride), rock = Math.sin(time * 1.8);
        set('quadril', 0); set('tronco', 0.12 + breath * 0.03); set('cabeca', -0.08 + breath * 0.02, sway * 0.2, sway * 0.06); set('capa', breath * 0.02); both('braco', -0.05, 0, 0.06); both('antebraco', -0.25); drop = 0.02;
        if (act === 'walk') { set('quadril', 0, 0, s * 0.05); set('tronco', 0.16, s * 0.06, -s * 0.05); set('coxa-e', -s * 0.4); set('coxa-d', s * 0.4); set('canela-e', Math.max(0, -s) * 0.6); set('canela-d', Math.max(0, s) * 0.6); set('braco-d', -0.25 + s * 0.2, 0, 0.05); set('braco-e', -s * 0.35, 0, 0.1); drop = 0.06; }
        else if (act === 'aim') { set('tronco', -0.1); set('cabeca', -0.05, 0, rock * 0.1); both('braco', -1.15, 0, 0.75); both('antebraco', -0.35); }
        else if (act === 'dash') { const t = Math.sin(time * 13); set('tronco', 0.18, 0, t * 0.05); set('cabeca', -0.2, 0, t * 0.06); both('braco', -1.3, 0, 0.6 + t * 0.05); both('antebraco', -0.3); set('coxa-e', -t * 0.5); set('coxa-d', t * 0.5); set('canela-e', Math.max(0, -t) * 0.7); set('canela-d', Math.max(0, t) * 0.7); drop = 0.08; rate = 18; }
        else if (act === 'strike') { set('tronco', 0.3); set('braco-d', -1.0); set('antebraco-d', -0.1); set('braco-e', -0.8, 0, 0.2); rate = 22; }
        else if (act === 'leap') { set('tronco', 0.05); both('braco', -2.2, 0, 0.5); both('coxa', -0.9, 0, 0.15); both('canela', 1.2); }
        else if (act === 'stun') { set('tronco', 0.02 + rock * 0.03, 0, rock * 0.05); set('cabeca', -0.05, Math.sin(time * 1.1) * 0.25, rock * 0.1); both('coxa', -1.5, 0, 0.12); both('canela', 0.08); set('braco-d', -0.95, 0, 0.1); set('antebraco-d', -0.35); set('braco-e', -0.55, 0, -0.05); set('antebraco-e', -0.7, 0, -0.3); drop = 0.6; rate = 10; } // sits, legs out, and pats the belt
        else if (act === 'down') { set('tronco', 0.02 + rock * 0.02); set('cabeca', -0.05, 0, rock * 0.1); set('braco-e', -2.7, 0, 0.25 + Math.sin(time * 6) * 0.15); set('antebraco-e', -0.35); both('coxa', 0, 0, 0.04); both('canela', 0.05); drop = 0.2; } // undefeated: she waves at the crowd
      }

      if (name === 'utgarda') { // every step is a scene
        const s = Math.sin(stride), wag = Math.sin(time * 1.4);
        set('quadril', 0); set('tronco', -0.04 + breath * 0.03, sway * 0.08); set('cabeca', -0.06, sway * 0.2, 0.05); set('juba', 0, 0, wag * 0.04); set('capa', 0.04 + breath * 0.03, 0, sway * 0.03); both('braco', -0.1, 0, 0.12); both('antebraco', -0.35); drop = 0.02;
        if (act === 'idle') { set('braco-d', -0.75, 0, 0.35); set('antebraco-d', -1.5, 0, 0.9); set('braco-e', 0.1, 0, 0.6); set('antebraco-e', -0.3, 0, -1.5); } // one hand on his heart, the other on his hip
        else if (act === 'walk') { set('quadril', 0, s * 0.12); set('tronco', 0.04, -s * 0.14); set('coxa-e', -s * 0.6); set('coxa-d', s * 0.6); set('canela-e', Math.max(0, -s) * 0.8); set('canela-d', Math.max(0, s) * 0.8); set('braco-e', s * 0.5, 0, 0.2); set('braco-d', -s * 0.5, 0, 0.2); set('capa', 0.3 + Math.sin(time * 5) * 0.05); drop = 0.12; }
        else if (act === 'aim') { set('tronco', -0.18); set('cabeca', -0.2); both('braco', -2.4, 0, 0.55); both('antebraco', -0.3); set('capa', 0.12); }
        else if (act === 'strike') { set('tronco', 0.35); set('cabeca', -0.15); both('braco', -1.3, 0, 0.45); both('antebraco', -0.05); set('capa', 0.45); rate = 22; }
        else if (act === 'leap') { both('braco', -2, 0, 0.8); set('capa', 0.8); both('coxa', -0.8, 0, 0.15); both('canela', 1); }
        else if (act === 'stun') { const shy = Math.sin(time * 8); set('tronco', 0.38, shy * 0.04); set('cabeca', 0.05, Math.sin(time * 2.7) * 0.5); set('juba', 0.1, 0, -0.25 + shy * 0.05); both('braco', -1.25, 0, -0.12); both('antebraco', -1.3, 0, -0.35); both('coxa', -0.75, 0, -0.03); both('canela', 1.15); drop = 0.4; rate = 14; } // hides behind his own hands
        else if (act === 'down') { set('tronco', 0.7 + wag * 0.04); set('cabeca', 0.25); set('braco-d', -0.7, 0, -0.25); set('antebraco-d', -1.4, 0, 0.6); set('braco-e', 0.5, 0, 0.7); set('coxa-e', -0.5); set('canela-e', 0.05); set('coxa-d', 0.0); set('canela-d', 0.35); drop = 0.12; } // takes a bow
      }

      if (name === 'cabra') { // struts like the owner of the house
        const s = Math.sin(stride), chew = Math.max(0, Math.sin(time * 7)) * 0.12, talk = Math.abs(Math.sin(time * 13)) * 0.3;
        set('quadril', 0); set('tronco', 0.05 + breath * 0.03); set('cabeca', -0.02, sway * 0.25, sway * 0.08); set('mandibula', chew); set('cauda', 0, Math.sin(time * 6) * 0.3); both('braco', -0.1, 0, 0.1); both('antebraco', -0.45); drop = 0.02;
        const speak = (mouth: number) => { set('mandibula', mouth); set('braco-d', -0.95, 0, 0.12); set('antebraco-d', -1.75, 0, -0.35); }; // into the radio
        if (act === 'walk') { set('quadril', 0, s * 0.1, s * 0.05); set('tronco', 0.12, -s * 0.12); set('coxa-e', -s * 0.6); set('coxa-d', s * 0.6); set('canela-e', Math.max(0, -s) * 0.8); set('canela-d', Math.max(0, s) * 0.8); set('braco-e', s * 0.45, 0, 0.12); set('braco-d', -s * 0.45, 0, 0.12); drop = 0.12; }
        else if (act === 'aim') { set('tronco', -0.2); set('cabeca', -0.35); both('braco', -0.6, 0, 0.4); set('mandibula', 0.25); }
        else if (act === 'strike') { set('tronco', 0.4); set('cabeca', 0.45); both('braco', 0.4, 0, 0.35); set('mandibula', 0.05); rate = 24; }
        else if (act === 'leap') { set('tronco', 0.2); both('braco', -1.6, 0, 0.3); both('coxa', -0.9, 0, 0.1); both('canela', 1.2); }
        else if (act === 'dash') { speak(talk); set('tronco', 0.42); set('cabeca', 0.5, 0, 0); set('braco-e', -0.3, 0, 0.55); set('antebraco-e', -1.6, 0, -0.9); set('coxa-e', -0.45); set('canela-e', 0.3); set('coxa-d', 0.2); set('canela-d', 0.15); drop = 0.15; } // forehead first
        else if (act === 'stun') { speak(talk); set('tronco', -0.08, Math.sin(time * 2.2) * 0.1); set('cabeca', -0.25, Math.sin(time * 1.7) * 0.25, 0.2); set('braco-e', -1.25, 0, -0.1); set('antebraco-e', -0.9); both('coxa', -0.55, 0, 0.02); both('canela', 0.95); drop = 0.25; rate = 9; } // on her knees, the picture of innocence
        else if (act === 'down') { set('mandibula', chew * 2); set('tronco', 0.1); set('cabeca', 0.2, sway * 0.2); set('braco-e', -0.9, 0, -0.1); set('antebraco-e', -1.3, 0, -0.3); both('coxa', 0, 0, 0.03); both('canela', 0.03); drop = 0.2; }
      }

      if (name === 'vaqueiro') { // two at once: the horse does the walking, the rider the work
        goals.clear();
        const run = Math.sin(stride * 0.9), lift = Math.cos(stride * 0.9), man = joints.get('peao'), off = act === 'stun';
        const leg = (side: 'e' | 'd', front: number, knee: number, hind: number, hock: number) => { set(`braco-${side}`, front); set(`antebraco-${side}`, knee); set(`coxa-${side}`, hind); set(`canela-${side}`, hock); };
        leg('e', 0, 0, 0, 0); leg('d', 0, 0, 0, 0);
        drop = 0; rate = 10;
        set('quadril', 0); set('tronco', breath * 0.012); set('cabeca', 0.12 + breath * 0.03, sway * 0.15); set('cauda', 0.08, Math.sin(time * 2.1) * 0.25);
        set('peao', 0.05 + breath * 0.02, sway * 0.1); set('pernas', 0); set('mao-e', 0); set('mao-d', 0);
        if (act === 'idle') leg('d', 0, 0, -0.18, 0.35);
        else if (act === 'walk') {
          leg('e', -run * 0.5, Math.max(0, lift) * 0.85, run * 0.45, Math.max(0, -lift) * 0.5); leg('d', run * 0.5, Math.max(0, -lift) * 0.85, -run * 0.45, Math.max(0, lift) * 0.5);
          set('cabeca', 0.05 + Math.abs(run) * 0.08); set('cauda', 0.4, run * 0.15); set('peao', 0.12 + Math.abs(run) * 0.05); rate = 18;
        } else if (act === 'aim') { set('quadril', -0.34); leg('e', -0.95 + Math.sin(time * 12) * 0.2, 1.3, 0.32, 0); leg('d', -0.85 - Math.sin(time * 12) * 0.2, 1.4, 0.32, 0); set('peao', 0.4); set('mao-d', -1.4, 0, -0.3); }
        else if (act === 'strike') { set('quadril', 0.1); leg('e', 0.12, 0, -0.55, 0.18); leg('d', 0.12, 0, -0.55, 0.18); set('peao', 0.2); set('mao-d', -0.9); rate = 24; }
        else if (act === 'leap') { const w = time * 11; set('peao', 0.02 + Math.cos(w) * 0.05, 0, Math.sin(w) * 0.05); set('mao-d', -2.2 + Math.cos(w) * 0.25, 0, -0.2 + Math.sin(w) * 0.25); rate = 22; }
        else if (act === 'dash') { const heave = Math.sin(time * 6); leg('e', -0.32, 0.06, 0.18, 0.1); leg('d', -0.26, 0.04, 0.12, 0.1); set('cabeca', -0.12); set('peao', -0.24 - heave * 0.1); both('mao', -0.55 + heave * 0.25); drop = 0.06; } // digs its hooves in
        else if (act === 'stun') { const laugh = Math.max(0, Math.sin(time * 9)) * 0.12; leg('d', 0, 0, -0.18, 0.35); set('cabeca', -0.1 - laugh, 0.55); set('peao', -0.12 + Math.sin(time * 2) * 0.05, 0.2, Math.sin(time * 1.6) * 0.06); set('pernas', -1.12); set('mao-e', 0.4, 0, 0.5); set('mao-d', -1.7, 0, 0.1); }
        else if (act === 'down') { set('cabeca', 0.35, sway * 0.2); set('peao', 0.16); set('mao-d', -1.9 + Math.sin(time * 3) * 0.2, 0, -0.25); }
        if (man) { seat.copy(rest.get('peao')!); if (off) seat.add(BESIDE); man.position.lerp(seat, off ? 0.2 : 0.1); }
      }

      if (name === 'mae') { // glides; the hair never stops burning
        const lick = Math.sin(time * 5.3), slow = Math.sin(time * 1.7), gown = joints.get('saia'), hair = joints.get('juba'), low = act === 'stun' || act === 'down', to = (is: number, want: number) => is + (want - is) * 0.14;
        if (gown) gown.scale.set(to(gown.scale.x, low ? 1.4 : 1 + slow * 0.02), to(gown.scale.y, low ? 0.5 : 1), to(gown.scale.z, low ? 1.4 : 1 - slow * 0.02));
        if (hair) hair.scale.set(1, to(hair.scale.y, (act === 'dash' ? 1.25 : low ? 0.8 : 1) + lick * 0.05), 1);
        set('quadril', 0); set('saia', 0, slow * 0.12); set('tronco', breath * 0.02, sway * 0.1, slow * 0.03); set('cabeca', -0.05 + breath * 0.02, sway * 0.2, slow * 0.05); set('juba', lick * 0.03, 0, Math.sin(time * 3.1) * 0.06);
        set('braco-e', 0.05, 0, 0.3); set('antebraco-e', -0.5); set('braco-d', -0.5, 0, 0.3); set('antebraco-d', -1.1); drop = low ? 0.5 : 0; rate = 9;
        if (act === 'walk') { set('quadril', 0.08); set('saia', 0.05, slow * 0.12); set('tronco', 0.04, Math.sin(time * 2.4) * 0.12); set('juba', 0.25 + lick * 0.05); set('braco-e', 0.3, 0, 0.45); }
        else if (act === 'aim') { set('tronco', -0.15); set('cabeca', -0.12); set('braco-d', -2.5, 0, 0.2); set('antebraco-d', -0.4); set('braco-e', -0.4, 0, 0.7); }
        else if (act === 'strike') { set('tronco', 0.25, 0.2); set('braco-d', -1.4, 0, 0); set('antebraco-d', -0.1); rate = 22; }
        else if (act === 'dash') { set('tronco', -0.1 + slow * 0.03); set('cabeca', -0.15, 0, slow * 0.1); both('braco', -0.9 + Math.sin(time * 2.6) * 0.12, 0, 0.95); both('antebraco', -0.35); } // help yourself
        else if (act === 'leap') { set('quadril', 0.15); both('braco', -2.6, 0, 0.35); both('antebraco', -0.2); }
        else if (act === 'stun') { set('tronco', 0.18, sway * 0.1); set('cabeca', -0.12, 0, 0.28 + slow * 0.08); set('braco-e', -0.95, 0, -0.15); set('antebraco-e', -1.95, 0, -0.35); set('braco-d', -0.2, 0, 0.5); set('antebraco-d', -0.6); rate = 6; } // a finger on her chin
        else if (act === 'down') { set('tronco', 0.08 + breath * 0.03); set('cabeca', 0.05, sway * 0.3); both('braco', -0.8, 0, 0.1); both('antebraco', -1.0, 0, -0.3); }
      }

      if (name === 'boi') { // he never quite stops dancing
        goals.clear();
        const run = Math.sin(stride * 0.9), lift = Math.cos(stride * 0.9), beat = time * 5.2, step = Math.sin(beat), skirt = joints.get('saia'), low = act === 'stun';
        const leg = (side: 'e' | 'd', front: number, knee: number, hind: number, hock: number) => { set(`braco-${side}`, front); set(`antebraco-${side}`, knee); set(`coxa-${side}`, hind); set(`canela-${side}`, hock); };
        leg('e', 0, 0, 0, 0); leg('d', 0, 0, 0, 0);
        if (skirt) { const to = (is: number, want: number) => is + (want - is) * 0.16; skirt.scale.set(to(skirt.scale.x, low ? 1.35 : 1 + Math.abs(step) * 0.04), to(skirt.scale.y, low ? 0.36 : 1), to(skirt.scale.z, low ? 1.2 : 1)); }
        drop = 0; rate = 12;
        set('quadril', 0, step * 0.07, step * 0.03); set('tronco', 0, -step * 0.05); set('saia', 0, -step * 0.05, 0); set('capa', 0, 0, step * 0.03); set('cabeca', 0.04 + Math.abs(step) * 0.06, -step * 0.16, step * 0.1); set('cauda', 0.15, step * 0.4);
        if (act === 'idle') { leg('e', -Math.max(0, step) * 0.35, Math.max(0, step) * 0.7, 0, 0); leg('d', 0, 0, -Math.max(0, -step) * 0.3, Math.max(0, -step) * 0.6); }
        else if (act === 'walk') { leg('e', -run * 0.45, Math.max(0, lift) * 0.8, run * 0.4, Math.max(0, -lift) * 0.5); leg('d', run * 0.45, Math.max(0, -lift) * 0.8, -run * 0.4, Math.max(0, lift) * 0.5); set('quadril', 0, run * 0.12, run * 0.05); set('cabeca', 0.08, -run * 0.2, run * 0.1); rate = 18; }
        else if (act === 'aim') { const paw = Math.sin(time * 11); set('quadril', 0); set('cabeca', 0.55, 0, 0); leg('d', -0.3 - paw * 0.35, 0.5 + paw * 0.4, 0, 0); set('cauda', 0.6); } // scrapes the ground, horns down
        else if (act === 'strike') { set('quadril', -0.05); set('cabeca', -0.35); rate = 24; }
        else if (act === 'dash' || act === 'leap') { const g = Math.sin(time * 15); set('quadril', g * 0.07); set('saia', 0.12); set('cabeca', 0.6 - g * 0.08); set('capa', 0.12); set('cauda', 0.9); leg('e', -0.2 - g * 0.6, Math.max(0, g) * 0.8, 0.15 + g * 0.6, Math.max(0, -g) * 0.7); leg('d', -0.15 - g * 0.5, Math.max(0, g) * 0.7, 0.1 + g * 0.55, Math.max(0, -g) * 0.7); rate = 22; }
        else if (act === 'stun') { set('quadril', 0, 0, 0.1); set('tronco', 0); set('saia', 0); leg('e', -1.45, 0.3, -1.3, 0.3); leg('d', -1.45, 0.3, -1.3, 0.3); set('cabeca', 0.3 + breath * 0.04, 0.2, 0.25); set('cauda', 0.8, Math.sin(time * 1.2) * 0.1); drop = 0.72; rate = 6; } // on his mark
        else if (act === 'down') { const hop = Math.abs(step); set('quadril', 0, step * 0.16, step * 0.08); set('cabeca', -0.15 + hop * 0.15, -step * 0.3, step * 0.18); set('capa', 0, 0, step * 0.12); leg('e', -Math.max(0, step) * 0.5, Math.max(0, step) * 0.9, 0, 0); leg('d', -Math.max(0, -step) * 0.5, Math.max(0, -step) * 0.9, 0, 0); set('cauda', 0.5, step * 0.7); } // he got up, and the party began
      }

      if (name === 'anoes') { // short legs and a very long spoon
        const s = Math.sin(stride);
        set('quadril', 0, 0, sway * 0.03); set('tronco', -0.03 + breath * 0.03, sway * 0.05); set('cabeca', breath * 0.03, sway * 0.18, sway * 0.05); set('juba', -breath * 0.05, 0, sway * 0.04); set('gorro', breath * 0.04); set('panela', 0, 0, sway * 0.05); set('aventalr', 0); set('aventalz', 0);
        both('braco', -0.12, 0, 0.12); both('antebraco', -0.35); set('braco-d', -0.18, 0, 0.16); set('antebraco-d', -0.05); drop = 0.01;
        if (act === 'idle') { set('braco-e', 0.15, 0, 0.55); set('antebraco-e', -0.4, 0, -1.35); set('cabeca', 0.03, sway * 0.3, Math.sin(time * 2.2) * 0.06); }
        else if (act === 'walk') { set('quadril', 0, s * 0.14, s * 0.1); set('tronco', 0.1, -s * 0.12, -s * 0.05); set('coxa-e', -s * 0.65); set('coxa-d', s * 0.65); set('canela-e', Math.max(0, -s) * 0.8); set('canela-d', Math.max(0, s) * 0.8); set('braco-e', s * 0.6, 0, 0.25); set('braco-d', -0.3 - s * 0.12, 0, 0.2); set('juba', 0.12 + Math.abs(s) * 0.08); drop = 0.07; rate = 16; }
        else if (act === 'aim') { set('tronco', -0.15, 0.25); set('braco-d', -2.3, 0, 0.35); set('antebraco-d', -0.2); set('braco-e', -0.9, 0, 0.2); }
        else if (act === 'strike') { set('tronco', 0.3, -0.25); set('braco-d', -1.1, 0, 0.1); set('antebraco-d', 0.15); set('braco-e', 0.3, 0, 0.4); set('juba', -0.25); rate = 24; }
        else if (act === 'dash') { const k = Math.sin(time * 19), run = t > 0.25; set('tronco', run ? 0.35 : -0.2); set('cabeca', run ? -0.25 : 0.05); both('braco', -2.1, 0, 0.1); both('antebraco', -0.3); if (run) { set('coxa-e', -k * 0.8); set('coxa-d', k * 0.8); set('canela-e', Math.max(0, -k)); set('canela-d', Math.max(0, k)); drop = 0.08; } set('juba', run ? -0.4 : 0); rate = 20; }
        else if (act === 'leap') { both('coxa', -0.8, 0, 0.2); both('canela', 1); both('braco', -1.7, 0, 0.4); set('juba', -0.5); }
        else if (act === 'stun') { const daze = Math.sin(time * 3.2); set('tronco', -0.12, daze * 0.06); set('cabeca', 0.1 + Math.cos(time * 3.2) * 0.12, 0, daze * 0.22); both('coxa', -1.4, 0, 0.3); both('canela', 0.1); set('braco-e', -0.7, 0, 0.3); set('antebraco-e', -2.2, 0, -0.35); set('braco-d', 0.2, 0, 1.15); set('antebraco-d', 0.1); set('gorro', 0.25, 0, 0.2); set('panela', 0.42); drop = 0.34; rate = 11; } // sits, a hand on the bump
        else if (act === 'down') { both('coxa', 0, 0, 0.04); both('canela', 0); drop = 0.01; set('tronco', 0.05, Math.sin(time * 5) * 0.06); set('cabeca', -0.1, 0.3); set('braco-e', -0.5, 0, 0.75 + Math.sin(time * 6) * 0.1); set('antebraco-e', -0.9, 0, -0.7); set('braco-d', -0.3, 0, 0.25); } // laughs it off, reaching for his brother
      }

      if (name === 'baugi') { // heavy hands, and everything he does he does with his whole back
        const s = Math.sin(stride);
        set('tronco', 0.04 + breath * 0.025, sway * 0.05); set('cabeca', breath * 0.03, sway * 0.16);
        both('braco', -0.08 + breath * 0.03, 0, 0.12); both('antebraco', -0.4); drop = 0.01;
        if (act === 'idle') { if (Math.sin(time * 0.6) > 0.1) { set('braco-d', -1.15, 0, -0.25); set('antebraco-d', -1.35, 0, 0.3); set('cabeca', 0.14, -0.25); } else { both('braco', 0.1, 0, 0.5); set('antebraco-e', -0.5, 0, -1.2); set('antebraco-d', -0.5, 0, -1.2); } } // reads his ruler, then looks proud of it
        else if (act === 'walk') { set('quadril', 0, s * 0.08, s * 0.06); set('tronco', 0.14, -s * 0.12); set('coxa-e', -s * 0.5); set('coxa-d', s * 0.5); set('canela-e', Math.max(0, -s) * 0.6); set('canela-d', Math.max(0, s) * 0.6); set('braco-e', s * 0.5, 0, 0.2); set('braco-d', -s * 0.5, 0, 0.2); drop = 0.06; rate = 14; }
        else if (act === 'aim') { set('tronco', -0.18, 0.15); both('braco', -2.7, 0, 0.12); both('antebraco', -0.35); set('cabeca', -0.1); }
        else if (act === 'strike') { set('tronco', 0.45); both('braco', -0.9, 0, 0.08); both('antebraco', -0.1); set('cabeca', -0.2); both('coxa', -0.2, 0, 0.08); both('canela', 0.35); drop = 0.05; rate = 22; }
        else if (act === 'dash') { set('quadril', 0); set('tronco', 0.05); both('braco', -0.1, 0, 1.45); both('antebraco', 0); set('cabeca', 0.05); both('coxa', 0, 0, -0.05); both('canela', 0); drop = 0.01; rate = 14; } // a spinning top
        else if (act === 'leap') { both('coxa', -0.8, 0, 0.15); both('canela', 1); both('braco', -1.6, 0, 0.4); }
        else if (act === 'stun') { const daze = Math.sin(time * 2.6); set('tronco', 0.08, daze * 0.08, daze * 0.04); set('cabeca', 0.05 + Math.cos(time * 2.6) * 0.1, 0, daze * 0.16); both('coxa', -1.45, 0, 0.32); both('canela', 0.12); set('braco-e', -2.2, 0, 0.3); set('antebraco-e', -1.45, 0, -0.45); set('braco-d', -0.35, 0, 0.5); set('antebraco-d', -0.3); drop = 0.42; rate = 11; } // sits, feeling for his hat
        else if (act === 'down') { both('coxa', 0, 0, 0.04); both('canela', 0); set('tronco', 0.16); set('cabeca', 0.16 + Math.sin(time * 5) * 0.08); set('braco-e', -1.0, 0, -0.35); set('antebraco-e', -1.1, 0, -0.5); set('braco-d', -0.2, 0, 0.2); drop = 0.01; } // hand on his chest, sorry
      }

      if (name === 'gunnlod') { // slow and tall, with a hand that conducts what she sings
        const s = Math.sin(stride);
        set('saia', -0.02 + breath * 0.01, sway * 0.04, sway * 0.02); set('tronco', breath * 0.02, sway * 0.05); set('cabeca', breath * 0.03, sway * 0.18, sway * 0.05); set('trancas', 0.02 + breath * 0.02, 0, sway * 0.03); set('capa', 0.03 + breath * 0.02);
        both('braco', -0.12 + breath * 0.02, 0, 0.18); both('antebraco', -0.45); drop = 0.01;
        if (act === 'idle') { both('braco', -0.55, 0, -0.08); both('antebraco', -1.0, 0, -0.45); set('cabeca', 0.06 + breath * 0.02, sway * 0.25, 0.06); } // hands folded, waiting
        else if (act === 'walk') { set('quadril', 0, s * 0.06, s * 0.03); set('tronco', 0.05, -s * 0.07); set('coxa-e', -s * 0.32); set('coxa-d', s * 0.32); set('canela-e', Math.max(0, -s) * 0.4); set('canela-d', Math.max(0, s) * 0.4); set('braco-e', s * 0.25, 0, 0.22); set('braco-d', -s * 0.25, 0, 0.22); set('saia', 0.03, -s * 0.05, s * 0.03); set('trancas', 0.05, 0, -s * 0.06); drop = 0.03; rate = 12; }
        else if (act === 'aim') { set('tronco', -0.1); both('braco', -1.9, 0, 0.5); both('antebraco', -0.5); set('cabeca', -0.12); }
        else if (act === 'strike') { set('tronco', 0.18); both('braco', -1.25, 0, 0.15); both('antebraco', -0.1); set('trancas', -0.12); rate = 20; }
        else if (act === 'dash') { const k = Math.sin(time * 5.6); set('quadril', 0); set('tronco', -0.08, k * 0.08); set('cabeca', -0.22, k * 0.12, k * 0.05); set('braco-e', -0.7, 0, 0.1); set('antebraco-e', -1.5, 0, -0.5); set('braco-d', -1.7 + k * 0.3, 0, 0.45); set('antebraco-d', -0.5 - k * 0.2); set('mandibula', 0.1); rate = 14; } // sings, a hand on her heart
        else if (act === 'leap') { both('coxa', -0.4, 0, 0.05); both('canela', 0.6); both('braco', -0.9, 0, 0.9); set('trancas', -0.4); set('saia', -0.08); }
        else if (act === 'stun') { const k = Math.sin(time * 1.7); set('quadril', 0, 0, k * 0.04); set('tronco', 0.03, k * 0.06, k * 0.04); set('cabeca', 0.1, 0.1, k * 0.12); both('braco', -0.75, 0, -0.12); both('antebraco', -1.7, 0, -0.5); set('trancas', 0.02, 0, -k * 0.07); drop = 0.02; rate = 6; } // both hands on her heart, rocking to it
        else if (act === 'down') { both('coxa', 0); both('canela', 0); set('tronco', 0.12); set('cabeca', 0.12); set('braco-e', -0.6, 0, 0.1); set('antebraco-e', -1.6, 0, -0.5); set('braco-d', -1.1, 0, 0.35); set('antebraco-d', -0.3); drop = 0.01; rate = 5; } // offers a hand
      }

      if (name === 'bragi') { // a careful old man, who apologises to the furniture
        const s = Math.sin(stride);
        set('saia', -0.02 + breath * 0.01, sway * 0.03); set('tronco', 0.06 + breath * 0.02, sway * 0.04); set('cabeca', 0.06 + breath * 0.03, sway * 0.16, 0.05); set('juba', -0.05 - breath * 0.02, 0, sway * 0.03); set('capa', 0.03 + breath * 0.02);
        set('braco-e', -0.1, 0, 0.16); set('antebraco-e', -0.12); set('braco-d', -0.2 + breath * 0.02, 0, 0.14); set('antebraco-d', -0.6); set('harpa-e', 0.22); drop = 0.01;
        if (act === 'idle') { if (Math.sin(time * 0.5) > 0) { set('braco-d', -1.1, 0, -0.2); set('antebraco-d', -1.75, 0, -0.25); set('cabeca', -0.1, 0.22, 0.1); } else { set('braco-d', -0.95 + Math.sin(time * 3) * 0.05, 0, -0.45); set('antebraco-d', -0.9, 0, -0.5); set('cabeca', 0.2, 0.25); } } // strokes his beard, or plucks the one string
        else if (act === 'walk') { set('quadril', 0, s * 0.06, s * 0.03); set('tronco', 0.12, -s * 0.07); set('coxa-e', -s * 0.32); set('coxa-d', s * 0.32); set('canela-e', Math.max(0, -s) * 0.4); set('canela-d', Math.max(0, s) * 0.4); set('braco-d', -s * 0.3 - 0.1, 0, 0.18); set('saia', 0.03, -s * 0.05, s * 0.03); set('capa', 0.16, 0, s * 0.03); drop = 0.03; rate = 12; }
        else if (act === 'aim') { set('tronco', -0.08, -0.15); set('braco-e', -1.35, 0, 0.1); set('antebraco-e', -0.35); set('harpa-e', 1.55); set('braco-d', -1.5, 0, -0.25); set('antebraco-d', -0.9, 0, -0.3); set('cabeca', 0.05, 0.2); }
        else if (act === 'strike') { set('tronco', 0.12, 0.25); set('braco-e', -1.35, 0, 0.1); set('antebraco-e', -0.25); set('harpa-e', 1.45); set('braco-d', -1.4, 0, 0.75); set('antebraco-d', -0.15); set('capa', 0.3); rate = 20; }
        else if (act === 'dash') { set('quadril', 0); set('tronco', 0.2); set('capa', 0.5); both('coxa', 0); both('canela', 0); }
        else if (act === 'leap') { both('coxa', -0.4, 0, 0.05); both('canela', 0.6); set('braco-d', -0.9, 0, 0.9); set('capa', 0.7); set('juba', -0.4); set('saia', -0.08); }
        else if (act === 'stun') { const k = Math.sin(time * 2.1); set('tronco', -0.06, k * 0.04); set('cabeca', -0.16, k * 0.08, k * 0.06); both('braco', -0.55, 0, 0.35 + k * 0.05); both('antebraco', -1.35, 0, -0.1); set('harpa-e', 1.8); set('juba', 0.06); drop = 0.01; rate = 6; } // empty hands, all ears
        else if (act === 'down') { both('coxa', 0); both('canela', 0); set('tronco', 0.26); set('cabeca', 0.3); set('braco-d', -0.75, 0, -0.15); set('antebraco-d', -1.7, 0, -0.45); set('braco-e', -0.1, 0, 0.12); set('antebraco-e', -0.3); set('harpa-e', 0.4); drop = 0.01; rate = 5; } // a hand on his heart, and a long bow
      }

      if (name === 'perna') { // the knee holds everything: `bend` leaves the foot where it was, flat on the ground
        const bend = (shin: number, thigh: number, toe = 0) => { set('quadril', thigh, 0, sway * 0.03); set('tronco', shin - thigh); set('cabeca', toe - shin); rate = 9; };
        const tap = Math.max(0, Math.sin(time * 6)) * 0.3, flop = Math.sin(time * 5);
        bend(0.1 + breath * 0.02, -0.1 - breath * 0.03); both('braco', breath * 0.1, 0, sway * 0.08); both('antebraco', breath * 0.08);
        if (act === 'idle') bend(0.12, -0.12 + breath * 0.03, -tap); // taps, waiting for the music
        else if (act === 'walk') { const s = skip = Math.abs(Math.sin(time * 5.5)); bend(0.75 - s * 0.6, -0.5 + s * 0.45); both('braco', 0, 0, s * 0.5); both('antebraco', -s * 0.6); rate = 20; }
        else if (act === 'aim') { bend(0.85 * Math.min(1, t * 1.6), -0.75 * Math.min(1, t * 1.6)); both('braco', 0, 0, 0.3); }
        else if (act === 'strike') { bend(-0.95, -0.55, -0.12); both('braco', -0.6, 0, 0.5); rate = 18; } // sweeps the ground with the heel
        else if (act === 'dash' || act === 'leap') { const top = Math.sin(Math.min(1, t) * Math.PI); set('quadril', -0.35 * top, 0, Math.sin(time * 7) * 0.12); set('tronco', 0.2 + top * 0.55); set('cabeca', 0.75); both('braco', -0.8, 0, 0.7 + Math.sin(time * 16) * 0.3); both('antebraco', -0.8); rate = 14; } // pointed toe, like a ballerina
        else if (act === 'stun') { set('quadril', 3.05, 0, flop * 0.07); set('tronco', -0.25 + flop * 0.2, 0, Math.sin(time * 3.4) * 0.1); set('cabeca', Math.sin(time * 9) * 0.35, Math.cos(time * 5) * 0.2); both('braco', 2.4, 0, 0.3); both('antebraco', 0.5 + flop * 0.2); rate = 10; } // upside down, and very cross
        else if (act === 'down') { bend(1.05, -0.95); both('braco', 0.3, 0, -0.2); both('antebraco', 0.2); rate = 5; } // a curtsy
      }

      if (name === 'fulo') { // her hands rest, and her hair works
        const s = Math.sin(stride), tied = act === 'stun' || act === 'down', wave = Math.sin(time * 1.9), other = Math.sin(time * 1.9 + 1.7);
        for (const [part, on] of [['coque', tied], ['trancas', !tied], ['asa-e', !tied], ['asa-d', !tied]] as const) { const joint = joints.get(part); if (joint) joint.visible = on; }
        set('saia', -0.02 + breath * 0.01, sway * 0.04, sway * 0.02); set('tronco', breath * 0.02, sway * 0.05); set('cabeca', breath * 0.03, sway * 0.2, sway * 0.04); set('trancas', 0.09 + breath * 0.02, 0, sway * 0.05);
        both('braco', -0.12 + breath * 0.02, 0, 0.16); both('antebraco', -0.35);
        set('asa-e', -0.35 + wave * 0.14, 0, 0.42 + other * 0.12); set('asa-d', -0.35 - wave * 0.14, 0, 0.42 - other * 0.12); set('ponta-e', -0.55 + other * 0.3, 0, 0.3 + wave * 0.25); set('ponta-d', -0.55 - other * 0.3, 0, 0.3 - wave * 0.25); drop = 0.01;
        if (act === 'idle') { set('braco-e', -0.2, 0, 0.75); set('antebraco-e', -0.45, 0, -1.5); set('braco-d', -0.2, 0, 0.75); set('antebraco-d', -0.45, 0, -1.5); set('cabeca', -0.03, sway * 0.3, 0.08); } // hands on her hips
        else if (act === 'walk') { set('quadril', 0, s * 0.08, s * 0.03); set('tronco', 0.05, -s * 0.08); set('coxa-e', -s * 0.38); set('coxa-d', s * 0.38); set('canela-e', Math.max(0, -s) * 0.5); set('canela-d', Math.max(0, s) * 0.5); set('braco-e', s * 0.35, 0, 0.18); set('braco-d', -s * 0.35, 0, 0.18); set('saia', 0.03, -s * 0.06, s * 0.03); set('trancas', 0.1, 0, -s * 0.06); drop = 0.03; rate = 12; }
        else if (act === 'aim') { set('tronco', -0.1); both('asa', 2.5, 0, 0.6); both('ponta', 0.9, 0, 0.2); both('braco', 0.15, 0, 0.35); set('cabeca', -0.05); } // the braids go up like two scorpions
        else if (act === 'strike') { set('tronco', 0.15); both('asa', -1.5, 0, 0.15); both('ponta', -0.1, 0, -0.1); both('braco', -0.9, 0, 0.2); set('trancas', 0.2); rate = 22; }
        else if (act === 'dash') { set('quadril', 0); set('tronco', 0.2); }
        else if (act === 'leap') { both('coxa', -0.4, 0, 0.05); both('canela', 0.6); both('asa', -0.3, 0, 1.6); both('ponta', 0, 0, 0.6); both('braco', -0.6, 0, 0.8); set('trancas', 0.7); set('saia', -0.08); }
        else if (act === 'stun') { const k = Math.sin(time * 3.4); set('quadril', 0, 0, k * 0.03); set('tronco', 0.08, k * 0.08); set('cabeca', 0.04, -k * 0.05, 0.04); set('braco-e', -1.0 + k * 0.12, 0, 0.15); set('antebraco-e', -1.35, 0, -0.35); set('braco-d', -0.85 - k * 0.12, 0, 0.12); set('antebraco-d', -1.55, 0, -0.3); set('coxa-e', -0.2, 0, 0.08); set('canela-e', 0.25); drop = 0.015; rate = 8; } // fists up, fair and square
        else if (act === 'down') { both('coxa', 0); both('canela', 0); set('tronco', 0.18); set('cabeca', 0.1); set('braco-d', -0.6, 0, 0.1); set('antebraco-d', -1.7, 0, -0.5); set('braco-e', -0.9, 0, 0.5); set('antebraco-e', -0.4); drop = 0.01; rate = 5; }
      }

      if (name === 'pisa') { // every step is a drum
        const s = Math.sin(stride), knock = Math.max(0, Math.sin(time * 9)); // one clog taps all the time
        set('tronco', 0.14 + breath * 0.02, sway * 0.05); set('cabeca', -0.05 + breath * 0.02, sway * 0.25, sway * 0.05); set('juba', breath * 0.02, 0, sway * 0.02); set('mandibula', 0.03 + breath * 0.03);
        both('braco', -0.15 + breath * 0.02, 0, 0.12); both('antebraco', -0.6); drop = 0.01;
        if (act === 'idle') { set('braco-e', -0.35, 0, 0.7); set('antebraco-e', -0.5, 0, -1.5); set('braco-d', -0.9, 0, 0.2); set('antebraco-d', -1.0); set('canela-e', -knock * 0.05); } // one hand on her hip, the other finger up
        else if (act === 'walk') { set('quadril', 0, s * 0.1, s * 0.05); set('coxa-e', -s * 0.6); set('coxa-d', s * 0.6); set('canela-e', Math.max(0, -s) * 1.0); set('canela-d', Math.max(0, s) * 1.0); set('braco-e', s * 0.4, 0, 0.25); set('braco-d', -s * 0.4, 0, 0.25); drop = 0.05; rate = 12; }
        else if (act === 'aim') { set('tronco', -0.12); set('cabeca', -0.1); set('coxa-e', -1.35); set('canela-e', 1.2); both('braco', -0.7, 0, 1.0); both('antebraco', -0.8); set('mandibula', 0.3); } // the knee goes up
        else if (act === 'strike') { set('tronco', 0.3); set('coxa-e', -0.35); set('canela-e', 0.3); both('braco', 0.4, 0, 0.6); set('mandibula', 0.35); drop = 0.05; rate = 24; }
        else if (act === 'dash') { set('quadril', 0); set('tronco', 0.05); set('cabeca', -0.15); both('coxa', -0.3, 0, 0.12); both('canela', 0.6); both('braco', -2.7, 0, 0.3); both('antebraco', -0.2); set('mandibula', 0.4); set('juba', -0.15); }
        else if (act === 'leap') { both('coxa', -0.9, 0, 0.1); both('canela', 1.3); both('braco', -0.8, 0, 1.0); both('antebraco', -0.6); set('mandibula', 0.3); }
        else if (act === 'stun') { set('tronco', 0.1, 0, s * 0.03); set('cabeca', 0.05, Math.sin(time * 2.2) * 0.35, Math.sin(time * 3) * 0.12); set('coxa-e', -1.45, 0, 0.3); set('coxa-d', -1.45, 0, 0.3); both('canela', 0.12); set('braco-e', 0.35, 0, 0.35); set('antebraco-e', -0.3); set('braco-d', -1.9, 0, 0.35); set('antebraco-d', -1.9, 0, -0.3); set('juba', 0.1, 0, 0.15); set('mandibula', 0.25); drop = 0.78; rate = 8; } // sitting in the street, a hand on her head
        else if (act === 'down') { both('coxa', 0); both('canela', 0); set('tronco', 0.4); set('cabeca', 0.25, 0, 0.1); set('braco-e', -0.5, 0, 0.1); set('antebraco-e', -1.2, 0, -0.5); set('braco-d', 0.6, 0, 0.2); set('antebraco-d', -1.0, 0, -0.6); drop = 0.01; rate = 5; } // a hand on her back
      }

      if (name === 'romao') { // he cannot stand still
        const s = Math.sin(stride), wriggle = Math.sin(time * 5.2);
        set('tronco', 0.03 + breath * 0.02, sway * 0.1, wriggle * 0.02); set('cabeca', breath * 0.04, sway * 0.35, sway * 0.12); set('gorro', wriggle * 0.03, 0, sway * 0.06);
        both('braco', -0.12, 0, 0.16); both('antebraco', -0.4); drop = 0.01;
        if (act === 'idle') { set('quadril', 0, 0, wriggle * 0.03); set('braco-e', 0.35, 0, 0.25); set('antebraco-e', -0.7, 0, -0.5); set('braco-d', -0.7 + wriggle * 0.1, 0, 0.1); set('antebraco-d', -1.0); set('coxa-e', -0.1 - Math.max(0, wriggle) * 0.35); set('canela-e', 0.15 + Math.max(0, wriggle) * 0.6); }
        else if (act === 'walk') { set('quadril', 0, s * 0.12); set('tronco', 0.1, -s * 0.12); set('coxa-e', -s * 0.6); set('coxa-d', s * 0.6); set('canela-e', Math.max(0, -s) * 0.9); set('canela-d', Math.max(0, s) * 0.9); set('braco-e', s * 0.6, 0, 0.3); set('braco-d', -s * 0.6, 0, 0.3); set('gorro', s * 0.1, 0, 0.1); drop = 0.05; rate = 14; }
        else if (act === 'aim') { set('tronco', -0.05, 0.5); set('cabeca', 0, -0.45); set('braco-d', -1.5, 0, 0.1); set('antebraco-d', -0.05); set('braco-e', -1.35, 0, 0.35); set('antebraco-e', -1.9); set('coxa-e', 0.2, 0, 0.1); set('coxa-d', -0.25, 0, 0.1); set('canela-d', 0.2); } // the slingshot, stretched to his ear
        else if (act === 'strike') { set('tronco', 0.12, 0.2); set('braco-d', -1.5, 0, 0.1); set('antebraco-d', -0.05); set('braco-e', -0.4, 0, 1.2); set('antebraco-e', -0.4); set('gorro', -0.2); rate = 24; }
        else if (act === 'dash') { set('quadril', 0); both('braco', -0.1, 0, 1.5); both('antebraco', -0.1); both('coxa', -0.15, 0, 0.1); both('canela', 0.3); set('cabeca', -0.2); set('gorro', -0.3); }
        else if (act === 'leap') { both('coxa', -0.8, 0, 0.1); both('canela', 1.2); both('braco', -2.6, 0, 0.4); set('gorro', -0.35); }
        else if (act === 'stun') { set('tronco', 0.05, 0, wriggle * 0.03); set('cabeca', 0.1, Math.sin(time * 2.1) * 0.5, 0.05); both('coxa', -1.45, 0, 0.35); both('canela', 0.1); set('braco-e', -2.3, 0, 0.25); set('antebraco-e', -1.6, 0, -0.3); set('braco-d', 0.5, 0, 0.35); set('antebraco-d', -0.2); drop = 0.6; rate = 8; } // sitting there, feeling for his cap
        else if (act === 'down') { both('coxa', 0); both('canela', 0); set('tronco', 0.02, sway * 0.06); set('cabeca', -0.08, -0.35, 0.06); set('braco-e', -0.2, 0, 0.2); set('antebraco-e', -0.3); set('braco-d', -2.7 + wriggle * 0.25, 0, 0.3); set('antebraco-d', -0.3); drop = 0.01; rate = 5; } // waving at the whole town
      }

      if (name === 'ran') { // she moves as the sea does, and never hurries
        const s = Math.sin(stride), tide = Math.sin(time * 1.4);
        set('saia', breath * 0.012, sway * 0.05, tide * 0.025); set('tronco', breath * 0.02, sway * 0.06, tide * 0.015); set('cabeca', -0.05 + breath * 0.03, sway * 0.2, sway * 0.05); set('trancas', 0.04 + breath * 0.03, 0, tide * 0.06); set('capa', 0.04 + breath * 0.03, 0, tide * 0.03); set('teia', 0);
        both('braco', -0.12 + breath * 0.02, 0, 0.2); both('antebraco', -0.45); drop = 0.01;
        if (act === 'idle') { set('braco-e', -0.35, 0, 0.1); set('antebraco-e', -1.35, 0, -0.35); set('braco-d', 0.1, 0, 0.55); set('antebraco-d', -0.25, 0, -0.95); } // a hand on her hip
        else if (act === 'walk') { set('quadril', 0, s * 0.08, s * 0.03); set('tronco', 0.04, -s * 0.09); set('coxa-e', -s * 0.32); set('coxa-d', s * 0.32); set('canela-e', Math.max(0, -s) * 0.4); set('canela-d', Math.max(0, s) * 0.4); set('braco-e', s * 0.25, 0, 0.3); set('braco-d', -s * 0.25, 0, 0.3); set('saia', 0.03, -s * 0.06, s * 0.03); set('capa', 0.14, 0, -s * 0.04); set('trancas', 0.12, 0, -s * 0.05); drop = 0.03; rate = 12; }
        else if (act === 'aim') { set('tronco', -0.1, 0.5); set('cabeca', 0.02, -0.4); set('braco-d', 0.5, 0, 1.1); set('antebraco-d', -0.7); set('braco-e', -0.9, 0, 0.3); set('antebraco-e', -0.5); }
        else if (act === 'strike') { set('tronco', 0.15, -0.3); set('cabeca', 0, 0.2); set('braco-d', -1.4, 0, 0.1); set('antebraco-d', -0.1); set('braco-e', 0.2, 0, 0.6); set('trancas', -0.1); rate = 20; }
        else if (act === 'dash') { const pull = Math.sin(time * 4) * 0.05; set('quadril', 0); set('tronco', -0.12 + pull); set('cabeca', 0.06); both('braco', -1.5 + pull, 0, 0.12); both('antebraco', -0.25); set('trancas', 0.2, 0, tide * 0.1); set('capa', 0.3); rate = 14; } // both hands on the rope
        else if (act === 'leap') { both('coxa', -0.4, 0, 0.05); both('canela', 0.6); both('braco', -0.9, 0, 0.9); set('trancas', -0.4); set('capa', 0.6); set('saia', -0.08); }
        else if (act === 'stun') { const k = Math.sin(time * 6.5), q = Math.sin(time * 1.9); set('quadril', 0, q * 0.2, k * 0.03); set('tronco', 0.12, k * 0.1, q * 0.06); set('cabeca', 0.1, -k * 0.2, q * 0.12); both('braco', 0.1, 0, 0.02); both('antebraco', -0.75 + k * 0.1, 0, -0.2); set('teia', 0, k * 0.06, q * 0.03); set('capa', 0); drop = 0.02; rate = 14; } // she wriggles
        else if (act === 'down') { both('coxa', 0); both('canela', 0); set('tronco', 0.1); set('cabeca', 0.12, 0.1, 0.06); both('braco', -0.95, 0, 0.5); both('antebraco', -0.35); drop = 0.01; rate = 5; } // her arms open, for a grandson
      }

      if (name === 'garm') { // four short legs under a great deal of dog
        goals.clear();
        const s = Math.sin(stride * 0.9), c = Math.cos(stride * 0.9), leg = (side: 'e' | 'd', front: number, knee: number, hind: number, hock: number) => { set(`braco-${side}`, front); set(`antebraco-${side}`, knee); set(`coxa-${side}`, hind); set(`canela-${side}`, hock); };
        const legs = (...turns: [number, number, number, number]) => { leg('e', ...turns); leg('d', ...turns); }, ears = (x: number, out: number) => both('orelha', x, 0, out);
        drop = 0; rate = 11;
        legs(0, 0, 0, 0); set('quadril', 0); set('tronco', breath * 0.012); set('cabeca', breath * 0.03, sway * 0.25, sway * 0.12); set('mandibula', 0.1 + breath * 0.05); set('cauda', 0, Math.sin(time * 5) * 0.4); ears(0, breath * 0.05);
        if (act === 'walk') { leg('e', -s * 0.55, Math.max(0, c) * 0.7, s * 0.5, Math.max(0, -c) * 0.5); leg('d', s * 0.55, Math.max(0, -c) * 0.7, -s * 0.5, Math.max(0, c) * 0.5); set('quadril', 0, s * 0.06, s * 0.06); set('tronco', 0.02, -s * 0.09, -s * 0.05); set('cabeca', 0.05, 0, s * 0.06); ears(0.1, 0.15 + Math.abs(s) * 0.2); rate = 18; drop = 0.08; }
        else if (act === 'aim') { set('tronco', -0.1); set('cabeca', -0.3); set('mandibula', 0.12); ears(-0.2, 0.3); leg('e', 0.1, 0, 0.1, 0); leg('d', 0.1, 0, 0.1, 0); }
        else if (act === 'strike') { set('tronco', 0.05); set('cabeca', 0.1); set('mandibula', 0.75); ears(-0.4, 0.8); leg('e', -0.25, 0.1, 0.15, 0); leg('d', -0.9, 0.5, 0.15, 0); rate = 26; } // AU
        else if (act === 'dash') { const g = Math.sin(time * 15), h = Math.cos(time * 15); set('quadril', 0); set('tronco', g * 0.07); set('cabeca', -0.12 - g * 0.05); set('mandibula', 0.7); set('cauda', 0.1, Math.sin(time * 22) * 0.8); ears(0.35, 0.7 + h * 0.35); leg('e', -g * 0.85, 0.15 + Math.max(0, h) * 0.6, g * 0.8, Math.max(0, -h) * 0.6); leg('d', -g * 0.85 + 0.2, 0.15 + Math.max(0, h) * 0.6, g * 0.8 - 0.2, Math.max(0, -h) * 0.6); rate = 24; }
        else if (act === 'leap') { if (t < 0.6) legs(-1, 0.3, 0.8, 0.3); else legs(-0.4, 0.4, -0.3, 0.4); set('cabeca', -0.1); set('mandibula', 0.4); ears(-0.3, 1.1); set('cauda', 0.4); }
        else if (act === 'stun') { // belly up, and all four paws paddle
          const k = Math.sin(time * 7), q = Math.sin(time * 3.1);
          set('quadril', 0, 0, Math.PI + q * 0.14); set('tronco', 0.05); set('cabeca', 0.2, q * 0.25, 0); set('mandibula', 0.5); set('cauda', 0, Math.sin(time * 14) * 0.6); ears(0, 0.9);
          leg('e', -0.5 + k * 0.25, 1.1, 0.5 - k * 0.2, 0.7); leg('d', -0.4 - k * 0.25, 1.2, 0.4 + k * 0.2, 0.8); drop = 1; rate = 9;
        } else if (act === 'down') { legs(-1.45, 0.1, -1.35, 1.7); set('cabeca', 0.02, sway * 0.2, sway * 0.1); set('mandibula', 0.3); set('cauda', 0.2, Math.sin(time * 13) * 0.6); ears(0, 0.2); drop = 0.7; rate = 6; }
      }

      if (name === 'nott') { // the night does not walk, it arrives
        const s = Math.sin(stride * 0.8), slow = Math.sin(time * 0.9);
        set('saia', breath * 0.01, sway * 0.04, slow * 0.02); set('tronco', breath * 0.02, sway * 0.05, slow * 0.012); set('cabeca', 0.02 + breath * 0.03, sway * 0.25, slow * 0.05); set('trancas', 0.05 + slow * 0.04, 0, slow * 0.06); set('aba-e', 0, 0.02 + breath * 0.02); set('aba-d', 0, -0.02 - breath * 0.02);
        both('braco', 0.05, 0, -0.02); both('antebraco', -0.12, 0, -0.1); drop = 0.01;
        if (act === 'walk') { set('quadril', 0, s * 0.05, s * 0.015); set('tronco', 0.03, -s * 0.05); set('coxa-e', -s * 0.28); set('coxa-d', s * 0.28); set('canela-e', Math.max(0, -s) * 0.35); set('canela-d', Math.max(0, s) * 0.35); set('saia', 0.02, -s * 0.04, s * 0.02); set('trancas', 0.16, 0, slow * 0.08); set('aba-e', 0.05, 0.05 + s * 0.03); set('aba-d', 0.05, -0.05 + s * 0.03); drop = 0.02; }
        else if (act === 'aim') { set('tronco', -0.06, 0.3); set('cabeca', -0.05, -0.2); set('braco-d', -1.1, 0, 0.5); set('antebraco-d', -0.8); set('aba-d', 0, -0.35); }
        else if (act === 'strike') { set('tronco', 0.1, -0.25); set('braco-d', -1.5, 0, 0.15); set('antebraco-d', -0.05); set('aba-d', 0, -0.5); rate = 18; }
        else if (act === 'dash') { set('quadril', 0); set('cabeca', 0.08, 0, 0.12); set('braco-d', -1.55, 0, 0.05); set('antebraco-d', -0.2 - Math.sin(Math.min(1, t * 1.2) * Math.PI) * 0.35); set('aba-d', 0, -0.4); rate = 9; } // two fingers, as for a candle
        else if (act === 'leap') { set('aba-e', 0, 0.45); set('aba-d', 0, -0.45); both('braco', -0.2, 0, 0.7); set('trancas', -0.4); set('saia', -0.05); both('coxa', -0.2); both('canela', 0.4); }
        else if (act === 'stun') { const k = Math.sin(time * 2.2); set('tronco', -0.08 + k * 0.02); set('cabeca', -0.15, k * 0.1); both('braco', -0.15, 0, 1.0 + k * 0.05); both('antebraco', -0.35, 0, 0.15); set('aba-e', 0, 1.25 + k * 0.06); set('aba-d', 0, -1.25 - k * 0.06); set('trancas', 0.2, 0, k * 0.08); rate = 7; }
        else if (act === 'down') { both('coxa', 0); both('canela', 0); set('tronco', 0.14); set('cabeca', 0.16, 0, 0.08); both('braco', -0.7, 0, 0.35); both('antebraco', -0.7, 0, -0.1); set('aba-e', 0, 0.95); set('aba-d', 0, -0.95); drop = 0.01; rate = 5; }
      }

      if (name === 'surt') { // he moves as little as he can: everything weighs
        const s = Math.sin(stride * 0.7), yawn = Math.max(0, Math.sin(time * 0.35)) ** 12;
        const hold = (x: number, y = 0, out = 0) => { set('espada', x, y, out); set('espadaf', x, y, out); };
        const lit = act === 'down', cold = joints.get('espada'), hot = joints.get('espadaf');
        if (cold && hot) { cold.visible = !lit; hot.visible = lit; }
        hold(-0.14); set('tronco', 0.12 + breath * 0.02, 0, 0); set('cabeca', 0.22 + breath * 0.03 - yawn * 0.5, sway * 0.1, sway * 0.05);
        set('braco-d', -0.4, 0.29, -0.33); set('braco-e', -0.4, -0.29, -0.33); both('antebraco', -0.96, 0, -0.68); both('coxa', 0, 0, 0.06); both('canela', 0); drop = 0.02; rate = 8;
        if (act === 'aim') { set('tronco', -0.12, 0.35); set('cabeca', 0.05, -0.2); hold(-3.7, 0, 0.2); both('braco', -2.5, 0, -0.1); both('antebraco', -0.55, 0, -0.45); }
        else if (act === 'strike') { set('tronco', 0.4, -0.15); set('cabeca', 0.05); hold(-1.5); both('braco', -1.05, 0, -0.35); both('antebraco', -0.3, 0, -0.55); rate = 20; }
        else if (act === 'dash') { set('quadril', 0); set('tronco', 0.08); set('cabeca', 0.1, Math.sin(time * 1.5) * 0.35); hold(-0.08); } // the hero, the post, the hero
        else if (act === 'leap') { hold(-0.9); both('braco', -1.2, 0, -0.2); both('coxa', -0.7, 0, 0.12); both('canela', 1); set('tronco', 0.2); }
        else if (act === 'stun') { set('quadril', -0.08); set('tronco', 0.22 + breath * 0.04); set('cabeca', 0.42 + breath * 0.05, 0, 0.12); both('coxa', -1.45, 0, 0.3); both('canela', 0.75); hold(0, 0, -1.45); both('braco', -0.6, 0, 0.12); both('antebraco', -0.75, 0, -0.25); drop = 0.8; rate = 4; }
        else if (act === 'down') { set('tronco', -0.02); set('cabeca', -0.05, sway * 0.1); hold(-Math.PI, 0, 0.12); set('braco-d', -2.5, 0, 0.35); set('antebraco-d', -0.3, 0, -0.2); set('braco-e', -0.5, 0, 0.2); set('antebraco-e', -0.8, 0, -0.4); drop = 0.01; rate = 5; }
        if (s && act === 'walk') set('cabeca', 0.2 + breath * 0.03 - yawn * 0.5, sway * 0.18);
      }

      if (name === 'alamoa') { // always on a stage
        const s = Math.sin(stride), wind = Math.sin(time * 1.3), show = (a: number, b: number, out = -0.1) => { set('braco-d', a, 0, out); set('antebraco-d', b); set('farol-d', -Math.PI - a - b, 0, -out); };
        set('saia', breath * 0.01, sway * 0.05, wind * 0.02); set('tronco', -0.03 + breath * 0.02, sway * 0.08, 0); set('cabeca', -0.06 + breath * 0.03, sway * 0.3, sway * 0.08); set('trancas', 0.04 + wind * 0.05, wind * 0.05, wind * 0.07);
        show(-0.55, -1.85); set('braco-e', 0.05, 0, 0.28 + breath * 0.02); set('antebraco-e', -0.5, 0, 0.1); drop = 0.01;
        if (act === 'walk') { set('quadril', 0, s * 0.1, s * 0.03); set('tronco', -0.02, -s * 0.1); set('coxa-e', -s * 0.32); set('coxa-d', s * 0.32); set('canela-e', Math.max(0, -s) * 0.4); set('canela-d', Math.max(0, s) * 0.4); set('braco-e', s * 0.25, 0, 0.4); set('saia', 0.03, -s * 0.06, s * 0.03); set('trancas', 0.16, 0, wind * 0.1); drop = 0.02; rate = 11; }
        else if (act === 'aim') { set('tronco', -0.1, -0.35); set('cabeca', -0.05, 0.3); set('braco-e', -0.9, 0, 1.0); set('antebraco-e', -0.9); }
        else if (act === 'strike') { set('tronco', 0.12, 0.3); set('braco-e', -1.45, 0, 0.35); set('antebraco-e', -0.05); rate = 20; }
        else if (act === 'dash') { set('quadril', 0); set('tronco', -0.06, 0.12); set('cabeca', -0.08, -0.1); show(-1.35, -0.95, 0); set('braco-e', -0.4, 0, 1.15); set('antebraco-e', -0.35); set('trancas', 0.3, 0, wind * 0.14); rate = 13; }
        else if (act === 'leap') { both('coxa', -0.35, 0, 0.05); both('canela', 0.6); set('braco-e', -0.3, 0, 1.1); set('trancas', -0.35); set('saia', -0.06); }
        else if (act === 'stun') { const k = Math.sin(time * 2.4), q = Math.sin(time * 1.1); set('quadril', 0, q * 0.22); set('tronco', -0.02, q * 0.1, k * 0.02); set('cabeca', 0.02, q * 0.3, 0.16); set('braco-e', -0.95, 0, 0.75); set('antebraco-e', -2.05 + k * 0.14, 0, -0.35); show(-0.2, -1.5); set('trancas', 0.1, 0, k * 0.05); rate = 7; } // one hand in her hair
        else if (act === 'down') { set('tronco', 0.42); set('cabeca', 0.2); set('braco-e', -0.2, 0, 1.1); set('antebraco-e', -0.3); show(-0.75, -1.4, 0); set('coxa-e', -0.35); set('canela-e', 0.5); set('coxa-d', 0.2); set('canela-d', 0.35); drop = 0.08; rate = 5; } // she takes a bow
      }

      if (name === 'barba') { // arms always half open
        const s = Math.sin(stride), wide = Math.sin(time * 1.4) * 0.05;
        set('tronco', 0.02 + breath * 0.03, sway * 0.05, 0); set('cabeca', -0.04 + breath * 0.02, sway * 0.22, sway * 0.07); for (const b of ['barba', 'barbab', 'pompom']) set(b, breath * 0.02, 0, sway * 0.04);
        both('braco', -0.35, 0, 0.5 + wide); both('antebraco', -0.6, 0, 0.05); both('coxa', 0, 0, 0.05); drop = 0.01;
        if (act === 'walk') { set('quadril', 0, s * 0.08, s * 0.05); set('coxa-e', -s * 0.5); set('coxa-d', s * 0.5); set('canela-e', Math.max(0, -s) * 0.6); set('canela-d', Math.max(0, s) * 0.6); both('braco', -0.95, 0, 0.72 + wide); both('antebraco', -0.4, 0, -0.1); for (const b of ['barba', 'barbab']) set(b, 0.06, 0, -s * 0.09); drop = 0.03; rate = 12; }
        else if (act === 'aim') { set('tronco', -0.14); set('cabeca', -0.1); both('braco', -1.25, 0, 0.95); both('antebraco', -0.15, 0, -0.1); }
        else if (act === 'strike') { set('tronco', 0.26); set('cabeca', 0.05, 0, 0.12); both('braco', -1.4, 0, -0.18); both('antebraco', -0.7, 0, -0.75); rate = 20; } // the hug
        else if (act === 'dash') { set('quadril', 0); set('tronco', 0.34); set('cabeca', -0.2); set('coxa-e', -s * 0.85); set('coxa-d', s * 0.85); set('canela-e', 0.4 + Math.max(0, -s) * 0.8); set('canela-d', 0.4 + Math.max(0, s) * 0.8); both('braco', -2.5, 0, 0.3); both('antebraco', -0.2); for (const b of ['barba', 'barbab']) set(b, 0.5); drop = 0.12; rate = 16; }
        else if (act === 'leap') { both('coxa', -0.7, 0, 0.15); both('canela', 0.9); both('braco', -2.3, 0, 0.6); }
        else if (act === 'stun') { const k = Math.sin(time * 5) * 0.03; set('tronco', 0.12, 0, k); set('cabeca', 0.16, Math.sin(time * 0.9) * 0.3, k); both('braco', -0.9, 0, 0.12); both('antebraco', -1.35, 0, -0.62); set('coxa-e', 0, 0, -0.03); set('coxa-d', 0, 0, -0.03); rate = 7; } // both hands on the pompom
        else if (act === 'down') { set('quadril', 0); set('tronco', -0.1); set('cabeca', -0.15, 0, 0.1); both('coxa', -1.5, 0, 0.35); both('canela', 0.1); both('braco', -0.4, 0, 0.65); both('antebraco', -0.35); drop = 0.62; rate = 5; } // sitting, laughing
      }

      if (name === 'caninana') { // no legs: the coil slides, and the rest never keeps still
        goals.clear();
        const wave = Math.sin(time * 2.4), slide = Math.sin(time * 6);
        drop = 0; rate = 9;
        set('quadril', 0); set('rolo', 0, wave * 0.08); set('cauda', 0, Math.sin(time * 3.1) * 0.3, Math.sin(time * 5) * 0.16); set('tronco', breath * 0.02, wave * 0.14, wave * 0.06); set('cabeca', 0.02, sway * 0.25, -wave * 0.1); set('trancas', 0, 0, wave * 0.08); set('chapeu', 0, 0, wave * 0.04);
        both('braco', 0.35, 0, 0.62); both('antebraco', -1.0, 0, -1.25); // hands on her hips
        if (act === 'walk') { set('quadril', 0.1, slide * 0.1, slide * 0.05); set('rolo', 0, slide * 0.3); set('tronco', 0.06, -slide * 0.16, -slide * 0.08); both('braco', -0.15, 0, 0.5); both('antebraco', -0.9); set('trancas', -0.35, 0, slide * 0.12); rate = 12; }
        else if (act === 'aim') { set('quadril', -0.16); set('tronco', -0.1, -0.3); set('braco-d', -2.5, 0, 0.35); set('antebraco-d', -0.7); set('braco-e', -0.8, 0, 0.7); set('antebraco-e', -0.5); }
        else if (act === 'strike') { set('quadril', 0.2); set('tronco', 0.18, 0.25); set('braco-d', -1.4, 0, 0.1); set('antebraco-d', -0.1); set('braco-e', 0.3, 0, 0.9); set('antebraco-e', -0.4); set('cauda', 0, 0.8); rate = 20; }
        else if (act === 'leap' || act === 'dash') { set('tronco', 0.2); both('braco', -2.9, 0, 0.05); both('antebraco', -0.15, 0, -0.15); set('trancas', -0.9); } // hands first
        else if (act === 'stun') { const pull = Math.sin(time * 4.5); set('tronco', -0.05, pull * 0.12, pull * 0.16); set('cabeca', -0.1, 0, -pull * 0.12); both('braco', -0.55 + pull * 0.15, 0, 0.75); both('antebraco', -0.5, 0, 0.25); set('trancas', 0.05, 0, pull * 0.2); set('chapeu', 0.1, 0, 0.2); rate = 12; } // both hands on the rim
        else if (act === 'down') { set('tronco', 0.1, 0, 0.12); set('cabeca', 0.18, 0.25, 0.1); set('braco-e', -0.75, 0, -0.2); set('braco-d', -0.75, 0, -0.2); both('antebraco', -1.45, 0, -0.85); set('chapeu', 0.12); rate = 5; } // sulks, arms crossed
      }

      if (name === 'cobra') { // she sways like something at anchor
        goals.clear();
        const swell = Math.sin(time * 1.1), roll = Math.sin(time * 0.8 + 1);
        const boats = (raise: number, swing = 0) => { set('braco-e', 0, swing, raise); set('braco-d', 0, swing, raise); set('antebraco-e', swell * 0.1, 0, -raise + swell * 0.05); set('antebraco-d', -swell * 0.1, 0, -raise - swell * 0.05); };
        drop = 0; rate = 5;
        set('quadril', 0); set('rolo', 0, swell * 0.05); set('cauda', 0, Math.sin(time * 1.7) * 0.25, 0); set('tronco', swell * 0.05, roll * 0.1, roll * 0.05); set('cabeca', 0.05 - swell * 0.05, -roll * 0.08 + sway * 0.12, -roll * 0.04); set('mandibula', 0); boats(0.05);
        if (act === 'walk') { set('rolo', 0, Math.sin(time * 3) * 0.16); set('cauda', 0, Math.sin(time * 5) * 0.5); set('tronco', 0.12, Math.sin(time * 3) * 0.1, roll * 0.07); set('cabeca', -0.1, -Math.sin(time * 3) * 0.08); }
        else if (act === 'aim') { set('tronco', -0.22); set('cabeca', -0.28); boats(0.4); rate = 7; }
        else if (act === 'strike') { set('tronco', 0.3); set('cabeca', 0.02); boats(-0.2); rate = 13; }
        else if (act === 'dash') { set('tronco', 1.12, 0, 0); set('cabeca', -1.0, 0, 0); set('mandibula', 0.5); boats(0.25, -0.2); rate = 5.5; } // come in
        else if (act === 'leap') { set('tronco', -0.1); set('cabeca', -0.2); boats(0.5); }
        else if (act === 'stun') { const waltz = Math.sin(time * 2.6); set('rolo', 0, waltz * 0.16); set('tronco', 0.1, waltz * 0.2, waltz * 0.16); set('cabeca', -0.12, 0, -waltz * 0.2); set('mandibula', 0.1 + Math.abs(waltz) * 0.06); boats(0.3 + waltz * 0.25); set('cauda', 0, waltz * 0.5); rate = 7; }
        else if (act === 'down') { set('tronco', 0.5, 0, 0); set('cabeca', -0.2, 0, 0.1); set('mandibula', 0.12); boats(0.35, -0.3); rate = 3; } // a bow, from the bow
      }

      if (name === 'treze') { // thirteen opinions about every step
        const s = Math.sin(stride), jelly = Math.sin(time * 2.1), late = Math.sin(time * 2.1 - 1);
        set('quadril', 0); set('saia', 0, 0, jelly * 0.03); set('tronco', 0.02, sway * 0.06, late * 0.05); set('cabeca', 0, sway * 0.3, -late * 0.08); set('monte', 0);
        set('braco-e', -0.35, 0, 0.12); set('antebraco-e', -1.1, 0, -0.25); set('braco-d', 0.05, 0, 0.18); set('antebraco-d', -0.3); both('coxa', 0); both('canela', 0); drop = 0;
        if (act === 'walk') { set('coxa-e', -s * 0.5); set('coxa-d', s * 0.5); set('canela-e', Math.max(0, -s) * 0.5); set('canela-d', Math.max(0, s) * 0.5); set('saia', 0, 0, s * 0.09); set('tronco', 0.05, 0, -s * 0.12); set('cabeca', 0, 0, s * 0.1); rate = 11; }
        else if (act === 'aim') { set('tronco', -0.12, -0.2); set('braco-d', -2.7, 0, 0.15); set('antebraco-d', -0.4); }
        else if (act === 'strike') { set('tronco', 0.22, 0.1); set('braco-d', -0.9, 0, 0.05); set('antebraco-d', -0.1); rate = 20; }
        else if (act === 'leap') { both('coxa', -0.4); both('canela', 0.7); both('braco', -1.2, 0, 0.9); set('saia', -0.1); }
        else if (act === 'stun') { set('monte', 0, 0, Math.sin(time * 9) * 0.02); rate = 12; }
        else if (act === 'down') { set('tronco', 0.3); set('cabeca', 0.2); set('braco-d', -0.5, 0, -0.3); set('antebraco-d', -1.2, 0, -0.5); set('braco-e', -0.2); set('antebraco-e', -0.3); rate = 5; } // a bow; somebody inside says "ouch"
      }

      if (name === 'leppa') { // sitting is what he does; the sofa does the rest
        const up = act === 'stun', breath = Math.sin(time * 1.6);
        set('quadril', 0); set('rolo', 0); set('tronco', -0.12 + breath * 0.02); set('cabeca', 0.1 + breath * 0.03, sway * 0.4, 0.1);
        both('coxa', -1.42, 0, 0.12); both('canela', 1.2); both('braco', -0.35, 0, 0.3); both('antebraco', -0.7, 0, -0.35); drop = 0; rate = 7;
        if (act === 'aim') { set('tronco', -0.25, -0.25); set('braco-d', -2.6, 0, 0.35); set('antebraco-d', -0.9); }
        else if (act === 'strike') { set('tronco', 0.12, 0.25); set('cabeca', -0.05); set('braco-d', -1.3, 0, -0.1); set('antebraco-d', -0.1); both('coxa', -1.75, 0, 0.3); both('canela', 0.6); rate = 18; }
        else if (act === 'leap') { both('coxa', -1.75, 0, 0.4); both('canela', 0.4); both('braco', -2.7, 0, 0.5); both('antebraco', -0.3); }
        else if (up) { const s = Math.sin(time * 3); set('tronco', 0.06, 0, s * 0.06); set('cabeca', 0.22, s * 0.35, -s * 0.05); both('coxa', 0, 0, 0.06); both('canela', 0); set('braco-e', 0.45, 0, 0.35); set('antebraco-e', -1.3, 0, -0.3); set('braco-d', -0.1, 0, 0.35); set('antebraco-d', -0.35); } // one hand on an aching back
        else if (act === 'down') { set('tronco', -0.3); set('cabeca', -0.25, 0, 0.35); both('braco', -0.1, 0, 0.35); both('antebraco', -1.1, 0, -0.9); rate = 3; } // asleep at once
        const sofa = joints.get('rolo'), back = rest.get('rolo');
        if (sofa && back) sofa.position.z += (back.z - (up ? 0.85 : 0.2) - sofa.position.z) * Math.min(1, dt * 6);
      }

      if (name === 'gato') { // on tiptoe, all of him
        goals.clear();
        const s = Math.sin(stride * 0.75), c = Math.cos(stride * 0.75), slow = Math.sin(time * 1.3), leg = (side: 'e' | 'd', front: number, knee: number, hind: number, hock: number) => { set(`braco-${side}`, front); set(`antebraco-${side}`, knee); set(`coxa-${side}`, hind); set(`canela-${side}`, hock); };
        const legs = (...turns: [number, number, number, number]) => { leg('e', ...turns); leg('d', ...turns); }, ears = (x: number, out: number) => both('orelha', x, 0, out);
        drop = 0; rate = 9;
        legs(0, 0, 0, 0); set('quadril', 0); set('tronco', breath * 0.015); set('cachecol', 0); set('cabeca', breath * 0.03, sway * 0.35, slow * 0.1); set('cauda', slow * 0.12, Math.sin(time * 1.7) * 0.35); ears(0, Math.sin(time * 0.9) > 0.93 ? 0.4 : 0);
        if (act === 'walk') { leg('e', -s * 0.5, Math.max(0, c) * 0.8, s * 0.42, Math.max(0, -c) * 0.5); leg('d', s * 0.5, Math.max(0, -c) * 0.8, -s * 0.42, Math.max(0, c) * 0.5); set('quadril', 0, s * 0.05, s * 0.05); set('tronco', 0.03, -s * 0.07); set('cabeca', 0.08); set('cauda', 0.1, s * 0.25); rate = 16; drop = 0.05; }
        else if (act === 'aim') { set('tronco', -0.06); set('cabeca', -0.12, 0, 0.2); leg('d', -1.35, 0.3, 0.05, 0); ears(-0.3, 0.35); set('cauda', 0, Math.sin(time * 9) * 0.5); }
        else if (act === 'strike') { set('tronco', 0.08); set('cabeca', 0.12); leg('d', -0.35, -0.1, 0.1, 0); ears(-0.2, 0.5); rate = 24; }
        else if (act === 'dash') { const g = Math.sin(time * 17), h = Math.cos(time * 17); set('tronco', g * 0.08); set('cabeca', 0.28); set('cauda', 0.5, Math.sin(time * 20) * 0.25); ears(0.25, -0.1); leg('e', -g * 0.95, 0.15 + Math.max(0, h) * 0.7, g * 0.85, Math.max(0, -h) * 0.6); leg('d', -g * 0.95 + 0.2, 0.15 + Math.max(0, h) * 0.7, g * 0.85 - 0.2, Math.max(0, -h) * 0.6); rate = 26; drop = 0.12; }
        else if (act === 'leap') { legs(-0.9, 0.3, 0.75, 0.2); set('cabeca', -0.05); ears(-0.3, 0.5); set('cauda', 0.7); }
        else if (act === 'stun') { const k = Math.sin(time * 6), q = Math.sin(time * 2.7); set('quadril', 0, 0, Math.PI + q * 0.12); set('tronco', 0.04); set('cabeca', 0.85, q * 0.3); set('cauda', -1.5, Math.sin(time * 5) * 0.4); ears(-0.2, 0.8); leg('e', -0.6 + k * 0.3, 1.2, 0.6 - k * 0.25, 0.8); leg('d', -0.4 - k * 0.3, 1.3, 0.45 + k * 0.25, 0.9); drop = 1; }
        else if (act === 'down') { legs(-1.45, 0.1, -1.35, 1.7); set('cabeca', 0.1, sway * 0.15, 0.18); set('cauda', 0.9, Math.sin(time * 2) * 0.3); ears(0.05, 0.15); drop = 0.7; rate = 5; } // a loaf, purring
      }

      if (name === 'gryla') { // one hand for the list, one for the spoon, and the sack behind
        const s = Math.sin(stride), bells = Math.sin(time * 2.4);
        set('quadril', 0); set('saco', 0, Math.sin(time * 0.8) * 0.03); set('saia', 0, sway * 0.04); set('tronco', 0.1 + breath * 0.02, sway * 0.08); set('cabeca', 0.04 + breath * 0.02, sway * 0.35, bells * 0.03);
        set('braco-e', -0.55, 0, 0.05); set('antebraco-e', -0.55, 0, -0.25); set('braco-d', -0.2, 0, 0.2); set('antebraco-d', -0.45); both('coxa', 0); both('canela', 0); drop = 0; rate = 9;
        if (act === 'walk') { set('coxa-e', -s * 0.45); set('coxa-d', s * 0.45); set('canela-e', Math.max(0, -s) * 0.5); set('canela-d', Math.max(0, s) * 0.5); set('saia', 0.03, s * 0.08, s * 0.03); set('tronco', 0.16, -s * 0.09); set('saco', 0, -s * 0.05, s * 0.03); rate = 13; }
        else if (act === 'aim') { set('tronco', -0.08, -0.15); set('cabeca', -0.05, 0.1); set('braco-d', -2.5, 0, 0.25); set('antebraco-d', -0.5); }
        else if (act === 'strike') { set('tronco', 0.28, 0.12); set('braco-d', -0.8, 0, 0.05); set('antebraco-d', -0.15); set('saco', 0, 0.1); rate = 20; }
        else if (act === 'dash') { const h = Math.sin(time * 3.4); set('tronco', 0.5 + h * 0.06, h * 0.06); set('cabeca', -0.3, 0, h * 0.05); both('braco', 0.55 + h * 0.1, 0, 0.15); both('antebraco', -0.35, 0, -0.1); set('coxa-e', -h * 0.35); set('coxa-d', h * 0.35); set('canela-e', 0.15 + Math.max(0, -h) * 0.3); set('canela-d', 0.15 + Math.max(0, h) * 0.3); set('saia', 0.05, h * 0.05); set('saco', 0, h * 0.05, h * 0.02); rate = 7; }
        else if (act === 'leap') { both('coxa', -0.5); both('canela', 0.8); both('braco', -1.5, 0, 0.7); set('saia', -0.1); set('saco', 0.15); }
        else if (act === 'stun') { const q = Math.sin(time * 4.2); set('tronco', 0.85 + q * 0.1, Math.sin(time * 1.4) * 0.45); set('cabeca', -0.35, q * 0.2); set('braco-d', -0.9 + q * 0.35, 0, 0.25); set('antebraco-d', -0.3); set('braco-e', -0.7 - q * 0.35, 0, 0.2); set('antebraco-e', -0.9); set('saco', 0, 0, q * 0.03); }
        else if (act === 'down') { set('tronco', -0.06); set('cabeca', -0.28, sway * 0.12, 0.08); set('braco-e', -0.25); set('antebraco-e', -0.4, 0, -0.1); set('braco-d', -0.95, 0, -0.1); set('antebraco-d', -1.75, 0, -0.75); rate = 4; } // looking up, a hand near her eyes: something got into them
      }

      if (name === 'velha') { // knits while she walks, and while she fights
        const s = Math.sin(stride * 1.1), knit = Math.sin(time * 9), tug = Math.sin(time * 24), shawl = joints.get('xale'), flower = joints.get('flor');
        if (shawl) shawl.visible = act !== 'stun' && act !== 'down';
        if (flower) flower.visible = act === 'down';
        set('quadril', 0); set('tronco', 0.1 + breath * 0.02, sway * 0.03); set('cabeca', -0.04 + breath * 0.02, sway * 0.12); set('xale', 0, 0, sway * 0.02); set('trancas', 0.02 + breath * 0.02, 0, sway * 0.04); set('vaso', 0); set('flor', 0); both('coxa', 0); both('canela', 0);
        set('braco-e', -0.35 + knit * 0.06, 0, -0.1); set('braco-d', -0.35 - knit * 0.06, 0, -0.1); set('antebraco-e', -0.75 - knit * 0.09, 0, -0.35); set('antebraco-d', -0.75 + knit * 0.09, 0, -0.35);
        if (act === 'walk') { set('quadril', 0, s * 0.05, s * 0.03); set('coxa-e', -s * 0.3); set('coxa-d', s * 0.3); set('canela-e', Math.max(0, -s) * 0.3); set('canela-d', Math.max(0, s) * 0.3); set('trancas', 0.08 + Math.abs(s) * 0.04, 0, -s * 0.05); }
        else if (act === 'aim') { set('tronco', -0.06); set('cabeca', -0.14); both('braco', -1.9, 0, 0.25); both('antebraco', -0.35 + tug * 0.02); }
        else if (act === 'strike') { set('tronco', 0.3); set('cabeca', -0.2); both('braco', -0.95, 0, 0.05); both('antebraco', -0.1); rate = 20; }
        else if (act === 'dash') { // both needles in the air, and everything made of iron on its way
          set('tronco', -0.14, 0, tug * 0.01); set('cabeca', -0.3, 0, tug * 0.015); both('braco', -2.75, 0, 0.42 + tug * 0.02); both('antebraco', 0.35 + tug * 0.03);
          set('xale', -0.08 + tug * 0.03, 0, tug * 0.02); set('trancas', 0.4 + knit * 0.06); rate = 12;
        } else if (act === 'leap') { set('tronco', 0.2); both('braco', -1.5, 0, 0.5); both('antebraco', -0.4); both('coxa', -0.35); both('canela', 0.5); set('trancas', 0.25); }
        else if (act === 'stun') { const turn = time * 3.2; set('quadril', 0, 0, Math.sin(turn) * 0.05); set('tronco', 0.12 + Math.cos(turn) * 0.09, 0, Math.sin(turn) * 0.12); set('cabeca', 0.12 + Math.cos(turn + 0.6) * 0.14, 0, Math.sin(turn + 0.6) * 0.2); both('braco', 0.1, 0, 0.2 + Math.sin(turn) * 0.08); both('antebraco', -0.35); }
        else if (act === 'down') { set('tronco', 0.16 + breath * 0.02); set('cabeca', 0.34 + breath * 0.02, 0.42, 0.06); set('braco-e', -0.25, 0, 0.12); set('antebraco-e', -0.35); set('braco-d', -0.62, 0, -0.35); set('antebraco-d', -0.9, 0, -0.5); }
      }

      if (name === 'alviss') { // short steps, and a finger always in the air
        const s = Math.sin(stride * 1.4), tug = Math.sin(time * 13), pile = joints.get('pilha');
        const hold = (x: number, y = 0) => { set('escudo', x, y); both('braco', -0.95 + (x + 0.2) * 0.75, 0, -0.2); both('antebraco', -0.85 + (x + 0.2) * 0.35, 0, -0.55); };
        if (pile) pile.rotation.z = Math.sin(time * (act === 'walk' ? 8 : 1.6)) * (act === 'walk' ? 0.05 : 0.015);
        set('quadril', 0); set('tronco', breath * 0.02, sway * 0.04); set('cabeca', breath * 0.03, sway * 0.16); both('coxa', 0); both('canela', 0);
        hold(-0.22);
        if (act === 'idle' || act === 'down') hold(-1.3); // over his head, against the sun
        if (act === 'idle' && Math.sin(time * 0.7) > 0) { set('braco-d', -2.5, 0, 0.15); set('antebraco-d', -0.3 + Math.sin(time * 5) * 0.12); set('cabeca', -0.08, 0.12); }
        else if (act === 'walk') { set('quadril', 0, 0, s * 0.07); set('tronco', 0.08, s * 0.06); set('coxa-e', -s * 0.65); set('coxa-d', s * 0.65); set('canela-e', Math.max(0, -s) * 0.6); set('canela-d', Math.max(0, s) * 0.6); }
        else if (act === 'aim') { set('tronco', -0.08); set('cabeca', -0.12, 0, tug * 0.03); set('braco-d', -2.7, 0, 0.3); set('antebraco-d', -0.4); } // one moment, it is in a footnote
        else if (act === 'strike') { set('tronco', 0.22); set('cabeca', -0.1); set('braco-d', -1.0, 0, 0.1); set('antebraco-d', -0.15); rate = 22; }
        else if (act === 'leap') { hold(-1.45); set('tronco', 0); both('coxa', -0.4 + tug * 0.1, 0, 0.1); both('canela', 0.7); } // carried by the wind, like a governess
        else if (act === 'dash') { set('quadril', 0.2); set('cabeca', -0.2); }
        else if (act === 'stun') { set('tronco', 0.08, tug * 0.05, tug * 0.04); set('cabeca', 0.25 + tug * 0.04, tug * 0.12); rate = 16; } // pulls at his feet, which are no longer feet
        else if (act === 'down') { set('tronco', 0.02 + breath * 0.02); set('cabeca', 0.16 + breath * 0.03, sway * 0.3); set('braco-d', -0.6, 0, 0.0); set('antebraco-d', -1.0, 0, -0.4); }
      }

      if (name === 'hrym') { // a ship on the swell, with her captain at the helm
        goals.clear();
        const swell = Math.sin(time * 1.3), quick = Math.sin(time * 11), point = (x: number, out = 0, bend = -0.1) => { set('braco-e', x, 0, out); set('antebraco-e', bend); };
        drop = -0.1 + Math.sin(time * 1.7) * 0.03;
        rate = 6;
        set('quadril', swell * 0.02, 0, sway * 0.04);
        set('tronco', breath * 0.02, sway * 0.15, -sway * 0.04);
        set('cabeca', breath * 0.03, sway * 0.3);
        point(-0.25 + breath * 0.05, 0.15, -0.6);
        set('braco-d', 0.45, 0, 0.1); set('antebraco-d', -0.2 + breath * 0.05); // on the tiller
        let pull = 2.4, wide = 0.3, lift = 0.08;
        if (act === 'idle') { pull = 0; if (Math.sin(time * 0.7) > 0.2) point(-2.5 + quick * 0.05, 0.35, -0.3 + quick * 0.3); } // waves everybody aboard
        else if (act === 'aim') { point(-2.7, 0.2); set('tronco', -0.18); set('quadril', -0.05); pull = 0; lift = 0.5; }
        else if (act === 'strike') { point(-1.5, 0); set('tronco', 0.2); set('quadril', 0.03); pull = 0; rate = 16; }
        else if (act === 'dash') { point(-1.6, 0); set('tronco', 0.25); set('quadril', 0.02); pull = 9; wide = 0.5; rate = 14; }
        else if (act === 'stun') { // round and round
          set('quadril', 0.02, 0, 0.09 * Math.sin(time * 5));
          set('tronco', 0.12 * Math.sin(time * 4), 0, 0.22 * Math.sin(time * 5));
          set('cabeca', 0.15, Math.sin(time * 6) * 0.5, 0.2 * Math.sin(time * 5));
          both('braco', -0.5 + quick * 0.25, 0, 1.5); both('antebraco', -0.4);
          pull = 8; wide = 0.5; rate = 10;
        } else if (act === 'down') { // aground: he sulks with his arms crossed
          drop = 0;
          set('quadril', 0, 0, 0.1);
          set('tronco', 0.1, 0, -0.1);
          set('cabeca', 0.22, sway * 0.2);
          both('braco', -0.75, 0, -0.1); both('antebraco', -1.35);
          set('antebraco-e', -1.35, 0, -0.8); set('antebraco-d', -1.35, 0, -0.8);
          pull = 0; lift = 0.55; rate = 4;
        }
        for (let i = 1; i <= 3; i++) for (const [side, s] of [['e', 1], ['d', -1]] as const) { const a = time * pull - i * 0.35; set(`remo${i}-${side}`, 0, pull ? Math.sin(a) * wide * s : 0, lift + (pull ? Math.max(0, Math.cos(a)) * 0.22 : 0)); }
      }

      const k = 1 - Math.exp(-rate * dt);
      for (const [part, [x, y, out]] of goals) {
        const joint = joints.get(part);
        if (!joint || part === 'harpa-e' && joint.parent === object) continue; // it lies where it fell
        const r = joint.rotation, z = part.endsWith('-d') ? -out : out;
        r.set(r.x + (x - r.x) * k, r.y + (y - r.y) * k, r.z + (z - r.z) * k);
      }
      sink += (drop - sink) * k;
      if (name === 'perna' && joints.has('cabeca')) { // whatever is lowest, the foot or the ribbon, is what she stands on
        const thigh = joints.get('quadril')!.rotation.x, shin = thigh + joints.get('tronco')!.rotation.x, foot = shin + joints.get('cabeca')!.rotation.x;
        const low = (angle: number, y: number, z: number) => y * Math.cos(angle) - z * Math.sin(angle);
        const ankle = low(shin, -0.84, -0.08);
        sink = 1.08 + Math.min(ankle + low(foot, -0.24, -0.15), ankle + low(foot, -0.25, 0.46), low(thigh, 1.07, -0.18), low(thigh, 1.07, 0.15), low(thigh, 0.78, -0.27), low(thigh, 0.78, 0.23));
      }
      if (name === 'surt') { // the sword goes wherever his right hand goes
        const upper = joints.get('braco-d'), lower = joints.get('antebraco-d');
        if (upper && lower) for (const part of ['espada', 'espadaf']) joints.get(part)?.position.set(-0.035, -0.44, 0.1).applyEuler(lower.rotation).add(lower.position).applyEuler(upper.rotation).add(upper.position);
      }
      const hips = joints.get('quadril');
      if (hips) {
        if (name === 'miragem') { // no legs to fold: the robe crumples under her
          crumple += ((act === 'down' ? 0.42 : 0) - crumple) * k;
          const tall = 1 - crumple, wide = 1 + crumple * 0.45;
          hips.scale.set(wide, tall, wide);
          joints.get('tronco')!.scale.set(1 / wide, 1 / tall, 1 / wide);
        }
        hips.position.y = rest.get('quadril')!.y - sink;
        hips.position.y += Math.max(0, -lowest()); // the ground holds the body up
      }
      // The present hangs from its strings, whatever the arm does.
      const gift = joints.get('presente-d');
      if (gift) {
        const turn = (axis: 'x' | 'z') => ['quadril', 'tronco', 'braco-d', 'antebraco-d'].reduce((sum, part) => sum + (joints.get(part)?.rotation[axis] ?? 0), 0);
        gift.rotation.set(THREE.MathUtils.clamp(-turn('x'), -1.2, 1.2) + Math.sin(time * 2.3) * 0.05, 0, -turn('z'));
      }
      // Wings and halo never stop.
      const flap = act === 'down' ? 0.1 : act === 'stun' ? 0.25 + Math.sin(time * 11) * 0.12 : Math.sin(time * (act === 'dash' ? 75 : 46)) * 0.42;
      for (const [part, lag] of [['asa', 0], ['asinha', 0.6]] as const) for (const [side, s] of [['e', 1], ['d', -1]] as const) {
        const wing = joints.get(`${part}-${side}`);
        if (wing) wing.rotation.set(0, s * (flap * (1 - lag * 0.4) + (act === 'dash' ? 0.7 : 0.15)), act === 'down' ? -s * 0.7 : 0);
      }
      if (name === 'thjazi') { // an eagle beats its wings slowly, and the tips follow
        const beat = act === 'down' ? 0 : Math.sin(time * (act === 'aim' ? 9 : act === 'stun' ? 13 : 4.2)), late = act === 'down' ? 0 : Math.sin(time * 4.2 - 0.9);
        const [lift, sweep, bend] = act === 'dash' ? [-0.2, 1.05, -0.35] : act === 'down' ? [-0.25, 0.75, -0.5] : act === 'stun' ? [0.1 + beat * 0.18, 0.35, -0.35] : [beat * 0.3, 0.12, -0.1 + late * 0.22];
        for (const [side, s] of [['e', 1], ['d', -1]] as const) {
          joints.get(`asa-${side}`)?.rotation.set(0, s * sweep, s * lift);
          joints.get(`ponta-${side}`)?.rotation.set(0, s * sweep * 0.4, s * bend);
        }
      }
      const halo = joints.get('halo');
      if (halo) halo.rotation.z += dt * (act === 'aim' ? 5 : 0.6);
    },
  };
}
export type Body = ReturnType<typeof createBody>;
