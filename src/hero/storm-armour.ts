import * as THREE from 'three';
import { createKit, inset, type Finish, type Form, type PlateOptions, type V3 } from './kit.ts';
import { seeded, type P2 } from './surface.ts';

// Estrondo, as approved on the concept sheet. Same axes as armour.ts: built facing +Z, limbs with +X outward.
const TEAL: Finish = { color: 0x24444c, rough: 0.48, metal: 0.55 };
const COPPER: Finish = { color: 0xb0683c, rough: 0.38, metal: 0.8 };
const IRON: Finish = { color: 0x3d4045, rough: 0.5, metal: 0.6 };
const EDGE: Finish = { color: 0x9aa3a8, rough: 0.3, metal: 0.85 };
const LEATHER: Finish = { color: 0x26221f, rough: 0.85, metal: 0.04 };
const VIOLET = new THREE.Color(1.5, 0.45, 3.6);

export function createStormArmour(textureSize = 2048) {
  const { plate, pair, turned, can, between, tube, skin, column, above, cut, finish } = createKit(textureSize, 2.8);
  const turn = (form: Form, scale: number, share = 1): Form => (u, v) => form(u + scale * Math.PI * share, v);
  const even = (outline: P2[], by: number) => inset(outline, outline.map(() => by));
  type Lay = (form: Form, finish: Finish, outline: P2[], o?: PlateOptions) => void;
  /** Teal plate with a hammered copper border. */
  const rimmed = (lay: Lay, form: Form, outline: P2[], off = 0.014, rim = 0.009) => {
    lay(form, COPPER, outline, { off, thick: 0.016, bevel: 0.003 });
    lay(form, TEAL, even(outline, rim), { off: off + 0.006, thick: 0.01, bevel: 0.003, lift: 0.004, facet: outline.map(() => 0.014) });
  };
  const bothFaces = (form: Form, back: Form, look: Finish, outline: P2[], o: PlateOptions = {}) => {
    plate(form, look, outline, o);
    plate(back, look, outline.map(([u, v]): P2 => [-u, v]).reverse(), o);
  };
  const crack = (points: V3[], r = 0.003) => tube(points, r, VIOLET, true);

  // ---- Chest -------------------------------------------------------------------------------------------
  const CS = 0.21, torso = column(CS, 0.14, [-0.12, 0.178, 0.112, 0], [0, 0.176, 0.114, 0], [0.12, 0.198, 0.13, 0], [0.26, 0.232, 0.15, 0], [0.36, 0.228, 0.138, 0], [0.44, 0.165, 0.108, 0], [0.48, 0.07, 0.07, -0.006]);
  skin('under', torso, -CS * Math.PI, CS * Math.PI, -0.12, 0.48, 30, 24);
  rimmed(pair, torso, [[0.003, 0.17], [0.1, 0.135], [0.225, 0.17], [0.25, 0.3], [0.2, 0.395], [0.07, 0.415], [0.003, 0.385]], 0.018);
  for (let i = 0; i < 4; i++) {
    const v = 0.1 - i * 0.062, a = 0.2 - i * 0.008;
    plate(torso, i % 2 ? IRON : TEAL, [[-a, v], [0, v - 0.026], [a, v], [a, v + 0.07], [-a, v + 0.07]], { off: 0.02 - i * 0.002, thick: 0.014, bevel: 0.003, bolts: [[-a + 0.016, v + 0.02], [a - 0.016, v + 0.02]] });
  }
  // Split diamond in the middle of the chest.
  const face: Form = (x, y) => [x, y, 0.186 - 0.4 * x * x];
  plate(face, COPPER, [[0, 0.165], [0.062, 0.275], [0, 0.385], [-0.062, 0.275]], { off: 0.014, thick: 0.04, bevel: 0.004, lift: 0.01, facet: [0.014, 0.014, 0.014, 0.014] });
  plate(face, IRON, [[0, 0.2], [0.043, 0.275], [0, 0.35], [-0.043, 0.275]], { off: 0.026, thick: 0.01 });
  crack([[0.004, 0.342], [-0.014, 0.305], [0.012, 0.285], [-0.01, 0.25], [0.008, 0.236], [-0.002, 0.208]].map(([x, y]): V3 => [x, y, 0.215]), 0.0045);
  const back = turn(torso, CS);
  rimmed(pair, back, [[0.003, 0.1], [0.12, 0.08], [0.24, 0.15], [0.25, 0.31], [0.2, 0.4], [0.003, 0.41]], 0.016);
  for (let i = 0; i < 3; i++) plate(back, IRON, [[-0.2, 0.03 - i * 0.055], [0.2, 0.03 - i * 0.055], [0.2, 0.09 - i * 0.055], [-0.2, 0.09 - i * 0.055]], { off: 0.016 - i * 0.002, bolts: 'corners' });
  const collar = column(0.14, 0.06, [0.38, 0.15, 0.135, 0.006], [0.44, 0.14, 0.122, 0.004], [0.51, 0.118, 0.108, 0]);
  rimmed(pair, collar, [[0.004, 0.385], [0.22, 0.4], [0.43, 0.4], [0.43, 0.5], [0.2, 0.49], [0.004, 0.45]], 0.006, 0.007);
  const neck = column(0.075, 0, [0.36, 0.085, 0.08, 0], [0.492, 0.06, 0.064, -0.01]);
  skin('rubber', neck, -0.075 * Math.PI, 0.075 * Math.PI, 0.38, 0.492, 18, 6);
  for (const s of [-1, 1]) between([s * 0.13, 0.352, 0], [s * 0.29, 0.352, 0], 0.088, 'rubber', 16);
  const chest = cut([0, 0, 0]);

  // ---- Helmet and braided beard ------------------------------------------------------------------------
  const HY = 0.468, HU = 0.11, AROUND = HU * Math.PI;
  const shell = column(HU, 0.14, [0, 0.07, 0.092, 0.006], [0.05, 0.088, 0.112, 0.006], [0.11, 0.1, 0.122, 0.004], [0.18, 0.102, 0.122, 0], [0.235, 0.086, 0.104, -0.002], [0.272, 0.05, 0.062, -0.004], [0.288, 0.004, 0.005, -0.004]);
  const head: Form = (u, h) => { const [x, y, z] = shell(u, h); return [x, y + HY, z]; };
  skin('under', head, -AROUND, AROUND, 0, 0.288, 28, 14);
  // Cheek guards and brow leave a T-shaped opening.
  rimmed(pair, head, [[0.02, 0.0], [0.09, 0.012], [0.172, 0.03], [0.172, 0.152], [0.1, 0.128], [0.02, 0.114]], 0.012, 0.006);
  rimmed(plate, head, [[0, 0.146], [0.1, 0.162], [0.172, 0.164], [0.172, 0.214], [0, 0.236], [-0.172, 0.214], [-0.172, 0.164], [-0.1, 0.162]], 0.015, 0.006);
  const nape = turn(head, HU);
  rimmed(plate, nape, [[-0.168, 0.02], [0.168, 0.02], [0.168, 0.216], [-0.168, 0.216]], 0.012, 0.006);
  for (const s of [-1, 1]) {
    skin('glass', (u, v) => above(head, u, v, 0.004), ...(s > 0 ? [0.0, 0.14] : [-0.14, 0.0]) as [number, number], 0.1, 0.168, 10, 4);
    crack([[0.022, 0.131], [0.058, 0.142], [0.096, 0.147]].map(([u, v]) => above(head, s * u, v, 0.008)), 0.0048);
  }
  crack([[0, 0.12], [0.004, 0.08], [-0.004, 0.05], [0, 0.02]].map(([u, v]) => above(head, u, v, 0.006)), 0.0026);
  const crown: Form = (x, s) => {
    const k = Math.sqrt(Math.max(0.05, 1 - (x / 0.112) ** 2)), a = -s / 0.12;
    return [x, HY + 0.17 + 0.116 * k * Math.cos(a), 0.12 * k * Math.sin(a)];
  };
  pair(crown, TEAL, [[0.02, -0.13], [0.07, -0.1], [0.094, 0], [0.07, 0.11], [0.02, 0.14]], { off: 0.01, thick: 0.014, bevel: 0.003, lift: 0.003, facet: [0.01, 0.01, 0.01, 0.01, 0.006] });
  // Low crest in steps, like the top of a thundercloud.
  for (const [a, b, rise] of [[-0.15, -0.075, 0.024], [-0.078, 0.03, 0.044], [0.027, 0.1, 0.031], [0.097, 0.16, 0.018]]) {
    plate(crown, COPPER, [[-0.016, a], [0.016, a], [0.016, b], [-0.016, b]], { off: rise, thick: rise, bevel: 0.004 });
  }
  const knot = (x: number, y: number, z: number, r: number) => turned([[0, -r], [r * 0.8, -r * 0.6], [r, 0], [r * 0.8, r * 0.6], [0, r]], [x, y, z], [0.3 * Math.sign(x || 1), 1, 0.2], 'rubber', 7);
  for (let i = 0; i < 9; i++) {
    const r = 0.024 - i * 0.0013, y = HY + 0.004 - i * 0.021;
    for (const s of [-1, 1]) {
      knot(s * r * 0.55, y - (s > 0 ? 0.01 : 0), 0.118 + i * 0.006, r);
      if (i < 5) knot(s * (0.052 - i * 0.004), y + 0.004, 0.1 + i * 0.006, r * 0.85);
    }
  }
  turned(can(0.017, 0.022), [0, HY - 0.2, 0.17], [0, 1, -0.2], COPPER, 10);
  const headPiece = cut([0, 0.45, 0]);

  // ---- Pelvis: belt, leather apron and the two cloth tails ---------------------------------------------------
  const PS = 0.17, pelvis = column(PS, 0.1, [-0.13, 0.05, 0.07, 0], [-0.08, 0.1, 0.098, 0], [-0.02, 0.158, 0.114, 0], [0.05, 0.178, 0.116, 0]);
  skin('rubber', pelvis, -PS * Math.PI, PS * Math.PI, -0.13, 0.05, 24, 12);
  for (let i = 0; i < 4; i++) plate(turn(pelvis, PS, i / 2), LEATHER, [[-0.128, -0.008], [0.128, -0.008], [0.128, 0.044], [-0.128, 0.044]], { off: 0.014, bolts: 'corners', seams: [[[-0.128, 0.004], [0.128, 0.004]], [[-0.128, 0.033], [0.128, 0.033]]] });
  turned([[0.044, 0], [0.044, 0.014], [0.036, 0.02], [0.03, 0.014], [0, 0.014]], [0, 0.016, 0.126], [0, 0, 1], COPPER, 6);
  crack([[-0.014, 0.034, 0.144], [0.006, 0.02, 0.144], [-0.006, 0.012, 0.144], [0.012, -0.004, 0.144]]);
  bothFaces((u, v) => [u, v, 0.128], (u, v) => [-u, v, 0.128], LEATHER, [[-0.03, -0.3], [0, -0.33], [0.03, -0.3], [0.05, 0], [-0.05, 0]], { off: 0.003, thick: 0.004, bevel: 0.0012, seams: [[[-0.034, -0.27], [0, -0.3], [0.034, -0.27]]] });
  for (const s of [-1, 1]) {
    const hang = (z: number) => -0.142 - 0.09 * z * z * 4;
    bothFaces((u, v) => [s * 0.085 - u, v, hang(v)], (u, v) => [s * 0.085 + u, v, hang(v)], LEATHER, [[-0.036, -0.5], [0.0, -0.56], [0.036, -0.5], [0.058, 0], [-0.058, 0]], { off: 0.003, thick: 0.004, bevel: 0.0012 });
  }
  const body = cut([0, 0, 0]);

  // ---- Shoulders: three stacked plates on the right, fur on the left ---------------------------------------
  const limb = (girth: number, scale: number, ...keys: number[][]) => column(scale, 0.05, ...keys.map(([y, w, d, z]) => [y, w * girth, d * girth, z * girth]));
  const arm = limb(1.2, 0.062, [-0.31, 0.05, 0.053, 0], [-0.22, 0.057, 0.061, 0], [-0.1, 0.064, 0.07, 0], [0, 0.066, 0.072, 0], [0.06, 0.04, 0.05, 0]);
  const R = 0.142, BEND = R * Math.PI / 2;
  const dome: Form = (u, v) => {
    const a = Math.min(v, BEND) / R, b = u / 0.12, fall = Math.max(0, v - BEND);
    return [0.004 + (Math.sin(a) * R - fall * 0.1) * Math.cos(b), Math.cos(a) * R * (0.2 + 0.8 * Math.cos(b)) - fall - (1 - Math.cos(b)) * 0.045, Math.sin(b) * 0.136];
  };
  const upperArm = () => {
    skin('under', arm, -0.062 * Math.PI, 0.062 * Math.PI, -0.31, 0.06, 18, 24);
    rimmed(plate, turn(arm, 0.062, 0.5), [[-0.075, -0.235], [0.075, -0.235], [0.085, -0.13], [-0.085, -0.13]], 0.01, 0.007);
  };
  upperArm();
  for (const [i, [v0, v1, a]] of [[-0.07, 0.09, 0.135], [0.06, 0.2, 0.158], [0.17, 0.32, 0.15]].entries()) {
    rimmed(plate, dome, [[-a * 0.85, v0], [a * 0.85, v0], [a, v1 - 0.03], [0, v1], [-a, v1 - 0.03]], 0.036 - i * 0.011);
  }
  const shoulder = cut([0, 0, 0], true);
  upperArm();
  const random = seeded(11);
  skin('rubber', (u, v) => above(dome, u, v, 0.012), -0.15, 0.15, -0.07, 0.3, 14, 14);
  for (let row = 0; row < 12; row++) for (let i = 0; i < 17; i++) {
    const u = -0.16 + (i + random()) * 0.019, v = -0.07 + row * 0.031 + random() * 0.012;
    const root = above(dome, u, v, 0.008), out = above(dome, u, v + 0.05, 0.036 + random() * 0.014), l = 0.055 + random() * 0.03;
    turned([[0.0105, 0], [0.008, l * 0.5], [0, l]], root, [out[0] - root[0] + (random() - 0.5) * 0.02, out[1] - root[1], out[2] - root[2] + (random() - 0.5) * 0.03], 'rubber', 4);
  }
  const shoulderLeft = cut([0, 0, 0], true);

  // ---- Forearm and glove -------------------------------------------------------------------------------
  const lower = limb(1.12, 0.055, [-0.29, 0.034, 0.04, 0], [-0.2, 0.046, 0.05, 0], [0, 0.051, 0.055, 0], [0.04, 0.045, 0.05, 0]);
  skin('rubber', lower, -0.055 * Math.PI, 0.055 * Math.PI, -0.29, 0.04, 16, 12);
  const sleeve = limb(1.1, 0.07, [-0.27, 0.044, 0.05, 0], [-0.2, 0.053, 0.06, 0], [-0.09, 0.07, 0.077, 0], [0.04, 0.068, 0.073, 0]);
  const cuff = turn(sleeve, 0.07, 0.5);
  plate(cuff, COPPER, [[-0.105, -0.26], [0.105, -0.26], [0.112, -0.05], [0.05, 0.03], [0, 0.055], [-0.05, 0.03], [-0.112, -0.05]], { off: 0.015, thick: 0.016, bevel: 0.0036, lift: 0.005, facet: [0.012, 0.016, 0.018, 0.012, 0.012, 0.018, 0.016], bolts: [[-0.085, -0.235], [0.085, -0.235]] });
  for (const x of [-0.045, 0.045]) crack([[0, 0], [-0.018, -0.05], [0.016, -0.085], [-0.014, -0.14], [0.01, -0.175], [0, -0.23]].map(([u, v]) => above(cuff, u + x, v, 0.022)), 0.003);
  plate(turn(sleeve, 0.07, -0.5), IRON, [[-0.1, -0.26], [0.1, -0.26], [0.098, -0.06], [-0.098, -0.06]], { off: 0.011, bolts: 'corners', seams: [[[-0.1, -0.12], [0.1, -0.12]], [[-0.1, -0.2], [0.1, -0.2]]] });
  // Closed fist around the shaft, which runs along Z.
  const palm = limb(1.16, 0.04, [-0.42, 0.024, 0.044, 0], [-0.34, 0.028, 0.044, 0], [-0.28, 0.032, 0.036, 0]);
  skin('rubber', palm, -0.04 * Math.PI, 0.04 * Math.PI, -0.41, -0.28, 14, 6);
  for (let i = 0; i < 4; i++) {
    const z = 0.036 - i * 0.024, joints: V3[] = [[0.026, -0.375, z], [0.024, -0.418, z], [-0.006, -0.432, z], [-0.03, -0.412, z]];
    for (let k = 0; k < 3; k++) between(joints[k], joints[k + 1], 0.0125, 'rubber', 7);
  }
  between([-0.01, -0.33, 0.034], [-0.036, -0.39, 0.03], 0.0125, 'rubber', 7);
  const elbow = cut([0, 0, 0], true);

  // ---- Legs ----------------------------------------------------------------------------------------------
  const TS = 0.09, thigh = limb(1.16, TS, [-0.42, 0.055, 0.06, 0], [-0.3, 0.068, 0.074, 0], [-0.15, 0.081, 0.09, 0], [0, 0.088, 0.1, 0], [0.07, 0.07, 0.085, 0]);
  skin('under', thigh, -TS * Math.PI, TS * Math.PI, -0.42, 0.07, 22, 24);
  plate(thigh, IRON, [[-0.07, -0.35], [0.12, -0.35], [0.14, -0.18], [-0.07, -0.18]], { off: 0.012, bolts: 'corners' });
  // Tassets move with the leg, so running never pushes the thigh through them.
  for (const [i, v] of [-0.225, -0.13, -0.035].entries()) {
    rimmed(plate, thigh, [[-0.045 + i * 0.01, v], [0.1, v - 0.025], [0.235, v + 0.01], [0.235, v + 0.115], [-0.045 + i * 0.01, v + 0.1]], 0.016 + i * 0.009, 0.007);
  }
  plate(turn(thigh, TS), LEATHER, [[-0.08, -0.33], [0.08, -0.33], [0.1, -0.04], [-0.06, -0.04]], { off: 0.01, bolts: 'corners', seams: [[[-0.08, -0.2], [0.1, -0.2]]] });
  const hip = cut([0, 0, 0], true);

  const SS = 0.075, calf = limb(1.17, SS, [-0.44, 0.042, 0.048, 0], [-0.3, 0.05, 0.057, -0.004], [-0.14, 0.064, 0.074, -0.012], [-0.04, 0.057, 0.064, -0.002], [0.05, 0.056, 0.061, 0]);
  skin('rubber', calf, -SS * Math.PI, SS * Math.PI, -0.44, 0.05, 20, 20);
  rimmed(plate, (x, y) => [x, y, 0.08 - 5 * x * x - 1.2 * y * y], [[0, -0.1], [0.055, -0.04], [0.06, 0.05], [0, 0.105], [-0.06, 0.05], [-0.055, -0.04]], 0.026);
  rimmed(plate, calf, [[-0.07, -0.385], [0.07, -0.385], [0.105, -0.13], [0.08, -0.06], [0, -0.1], [-0.08, -0.06], [-0.105, -0.13]], 0.016);
  crack([[0, -0.15], [-0.014, -0.2], [0.012, -0.23], [-0.01, -0.29], [0, -0.34]].map(([u, v]) => above(calf, u, v, 0.028)), 0.0026);
  plate(turn(calf, SS), IRON, [[-0.08, -0.37], [0.08, -0.37], [0.11, -0.12], [0.07, -0.04], [-0.07, -0.04], [-0.11, -0.12]], { off: 0.012, thick: 0.014, bolts: 'corners', seams: [[[-0.1, -0.16], [0.1, -0.16]], [[-0.09, -0.27], [0.09, -0.27]]] });
  const knee = cut([0, 0, 0], true);

  const BS = 0.06, last = column(BS, 0.12, [-0.122, 0.004, 0.004, -0.09], [-0.105, 0.046, 0.04, -0.085], [-0.06, 0.062, 0.085, -0.07], [0.01, 0.065, 0.09, -0.062], [0.07, 0.07, 0.066, -0.076], [0.13, 0.074, 0.056, -0.085], [0.18, 0.064, 0.048, -0.09], [0.21, 0.04, 0.03, -0.096], [0.222, 0.004, 0.004, -0.1]);
  const boot: Form = (u, v) => { const [x, z, y] = last(u, v); return [-x, y, z]; };
  skin('rubber', boot, -BS * 2.2, BS * 2.2, -0.122, 0.222, 18, 22);
  skin('rubber', limb(1.12, 0.055, [-0.07, 0.054, 0.062, -0.004], [0, 0.048, 0.054, 0], [0.05, 0.045, 0.05, 0]), -0.055 * Math.PI, 0.055 * Math.PI, -0.07, 0.05, 18, 8);
  plate(boot, COPPER, [[-0.088, 0.128], [0, 0.112], [0.088, 0.128], [0.088, 0.168], [0.05, 0.2], [-0.05, 0.2], [-0.088, 0.168]], { off: 0.01, thick: 0.014, bevel: 0.004 });
  for (const v of [0.0, 0.05]) plate(boot, IRON, [[-0.1, v], [0.1, v], [0.094, v + 0.056], [-0.094, v + 0.056]], { off: 0.013, thick: 0.012, bolts: 'corners' });
  const tread: P2[] = [[-0.057, -0.118], [0.057, -0.118], [0.071, -0.08], [0.064, -0.01], [0.084, 0.09], [0.08, 0.17], [0.048, 0.218], [-0.048, 0.218], [-0.08, 0.17], [-0.084, 0.09], [-0.064, -0.01], [-0.071, -0.08]];
  plate((u, v) => [-u, -0.112, v], LEATHER, tread, { off: 0, thick: 0.02, bevel: 0.004 });
  plate((u, v) => [u, -0.126, v], LEATHER, tread, { off: 0.014, thick: 0.014, bevel: 0.005 });
  const ankle = cut([0, 0, 0], true);

  // ---- Racha-Céu: shaft along Z, blade towards -Y, hammer face towards +Y -----------------------------------
  const right: Form = (u, v) => [0, u, v], left: Form = (u, v) => [0, -u, v];
  const HZ = 0.66;
  between([0, 0, -0.36], [0, 0, 0.8], 0.0155, IRON, 8);
  between([0, 0, -0.26], [0, 0, 0.14], 0.0185, 'rubber', 8);
  for (const z of [-0.275, 0.14, 0.42, 0.55]) turned(can(0.0235, 0.018, 0.004), [0, 0, z], [0, 0, 1], COPPER, 8);
  turned([[0, 0], [0.024, 0.01], [0.027, 0.03], [0.012, 0.075], [0, 0.1]], [0, 0, -0.35], [0, 0, -1], COPPER, 8);
  turned([[0, 0], [0.022, 0.006], [0.022, 0.02], [0, 0.05]], [0, 0, 0.79], [0, 0, 1], COPPER, 8);
  const blade: P2[] = [[-0.03, 0.735], [-0.13, 0.765], [-0.262, 0.885], [-0.258, 0.79], [-0.312, 0.77], [-0.29, 0.67], [-0.33, 0.64], [-0.285, 0.55], [-0.27, 0.45], [-0.14, 0.565], [-0.03, 0.585]];
  bothFaces(right, left, EDGE, blade, { off: 0.007, thick: 0.009, bevel: 0.005 });
  bothFaces(right, left, TEAL, [[-0.03, 0.725], [-0.125, 0.75], [-0.215, 0.825], [-0.222, 0.76], [-0.26, 0.745], [-0.245, 0.668], [-0.27, 0.64], [-0.238, 0.565], [-0.222, 0.52], [-0.135, 0.58], [-0.03, 0.597]], { off: 0.016, thick: 0.012, bevel: 0.004 });
  turned([[0, -0.052], [0.062, -0.052], [0.07, -0.044], [0.07, 0.044], [0.062, 0.052], [0, 0.052]], [0, 0, HZ], [0, 1, 0], IRON, 6);
  turned([[0.052, 0.04], [0.052, 0.06], [0.074, 0.085], [0.074, 0.165], [0.066, 0.176], [0, 0.176]], [0, 0, HZ], [0, 1, 0], TEAL, 6);
  for (const y of [0.05, 0.118]) turned([[0.05, 0], [y > 0.1 ? 0.079 : 0.062, 0.002], [y > 0.1 ? 0.079 : 0.062, 0.014], [0.05, 0.016]], [0, y, HZ], [0, 1, 0], COPPER, 6);
  const diamond: P2[] = [[0, HZ - 0.085], [0.045, HZ], [0, HZ + 0.085], [-0.045, HZ]];
  bothFaces((u, v) => [0.062, u, v], (u, v) => [-0.062, -u, v], COPPER, diamond, { off: 0.014, thick: 0.02, bevel: 0.003 });
  for (const s of [-1, 1]) crack([[0.004, 0.07], [-0.012, 0.035], [0.012, 0.012], [-0.012, -0.018], [0.008, -0.036], [0, -0.066]].map(([y, z]): V3 => [s * 0.078, y, HZ + z]), 0.0042);
  const axe = cut([0, 0, 0], true);

  // ---- Trovoada, the smaller hammer that only joins the last attack -------------------------------------------
  tube([[0, 0.014, -0.17], [0, 0, -0.06], [0, 0, 0.08], [0, 0.012, 0.22], [0, 0, 0.36]], 0.018, 'rubber');
  turned([[0.022, -0.007], [0.038, -0.007], [0.038, 0.007], [0.022, 0.007], [0.022, -0.007]], [0, 0.02, -0.2], [1, 0, 0], COPPER, 16);
  turned([[0.058, -0.1], [0.074, -0.05], [0.074, 0.05], [0.058, 0.1]], [0, 0, 0.4], [0, 1, 0], COPPER, 6);
  for (const s of [-1, 1]) turned([[0.058, 0], [0.076, 0.006], [0.076, 0.05], [0.066, 0.06], [0, 0.06]], [0, s * 0.092, 0.4], [0, s, 0], TEAL, 6);
  crack(Array.from({ length: 13 }, (_, i): V3 => { const a = (i / 12) * Math.PI * 2; return [Math.sin(a) * 0.076, i % 2 ? 0.026 : -0.026, 0.4 + Math.cos(a) * 0.076]; }), 0.004);
  const hammer = cut([0, 0, 0], true);

  const { materials, used } = finish();
  const pieces = { body, chest, head: headPiece, shoulder, shoulderLeft, elbow, hip, knee, ankle, wing: () => [], held: [axe, hammer] };
  return { pieces, materials, used };
}
