// The Cobra Grande, made in code until her sculpted model is ready: a white steamer that is a snake, or the other way round. Her head is the bow, with the bridge and the funnel on top; her neck has windows; the coil has portholes, two by two, and the tail a propeller.
// `mandibula` is the door: it comes down like a gangway, with a red carpet and the table laid, and there is not a tooth in it. The arms are two davits, each with its lifeboat.
import * as THREE from 'three';
import { assemble, bare, facets, strand, type Look, type Point } from './sculpt.ts';

const LOOKS = {
  casco: [0xf6f1e6, 0.4, 0.05], fundo: [0x24365c, 0.4, 0.1], ouro: [0xeab84c, 0.3, 0.75], janela: [0xffb63a, 0.3, 0, 2.4], madeira: [0xa87246, 0.75, 0], chamine: [0xe0452e, 0.5, 0], tapete: [0xd22a34, 0.85, 0, 0.15], brilho: [0xffdf94, 0.5, 0, 1.6], toalha: [0xffffff, 0.8, 0, 0.35],
  olho: [0xffc52e, 0.15, 0.1, 1.7], pupila: [0x1a1220, 0.1, 0], bote: [0xfffaf0, 0.5, 0], corda: [0xd9c08a, 0.9, 0],
} satisfies Record<string, Look>;
type Piece = [stuff: keyof typeof LOOKS, geometry: THREE.BufferGeometry];

const JOINTS: Record<string, Point> = {
  quadril: [0, 0.4, 0], rolo: [0, 0.2, 0], cauda: [-0.5, 0.16, -0.3], tronco: [0, 0.42, -0.1], cabeca: [0, 1.44, -0.02], mandibula: [0, 1.4, -0.16],
  'braco-e': [0.17, 1.22, -0.08], 'antebraco-e': [0.46, 1.3, -0.02],
};

export function buildCobra() {
  const { model, part, other } = assemble('Cobra', LOOKS, JOINTS);
  const gem = (r: Point, at: Point, wide = 10, tall = 7) => bare(new THREE.SphereGeometry(1, wide, tall)).scale(...r).translate(...at);
  const box = (r: Point, at: Point) => bare(new THREE.BoxGeometry(...r)).translate(...at);
  /** A hull seen from above, pointed towards +Z, between two heights. */
  const hull = (wide: number, back: number, front: number, low: number, high: number, flare = 0) => {
    const half: [number, number][] = [[0.62, 0], [0.9, 0.08], [1, 0.25], [1, 0.45], [0.86, 0.66], [0.52, 0.86], [0.2, 0.96]], ring = [...half.map(([x, t]) => [x, t]), [0, 1], ...half.map(([x, t]) => [-x, t]).reverse()];
    const points: number[] = [], index: number[] = [], n = ring.length, levels = 3;
    for (let j = 0; j <= levels; j++) { const h = j / levels, k = 1 - flare * (1 - h) ** 1.6; for (const [x, t] of ring) points.push(x * wide * k, low + (high - low) * h, back + (front - back) * (t > 0.4 ? 0.4 + (t - 0.4) * (0.55 + 0.45 * k) : t)); }
    for (let j = 0; j < levels; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; index.push(a, a + n, b, b, a + n, b + n); }
    const top = levels * n; for (let i = 1; i < n - 1; i++) index.push(top, top + i + 1, top + i, 0, i, i + 1);
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(points, 3)).setIndex(index);
    // Sides turned outwards whichever way the ring goes.
    g.computeVertexNormals();
    return facets(g);
  };

  // --- The body on the ground. ---
  const at = (i: number): Point => { const a = 0.35 + i * 0.5, r = 0.34 + i * 0.022; return [Math.sin(a) * r, 0.2 - Math.min(1, i / 9) * 0.02, Math.cos(a) * r - 0.05]; };
  const coil: Point[] = [[0, 0.62, -0.18], [0, 0.42, -0.08], [0.02, 0.26, 0.1], ...Array.from({ length: 12 }, (_, i) => at(i))];
  part('quadril', [['casco', strand([[0, 0.66, -0.2], [0, 0.44, -0.12], [0, 0.26, 0.02]], [0.2, 0.21, 0.2], 14, 6)]]);
  const holes: Piece[] = [];
  for (let i = 0.6; i < 10.6; i += 0.72) for (const d of [0, 0.2]) { const p = at(i + d), a = 0.35 + (i + d) * 0.5, r = 0.186 - i * 0.0055; holes.push(['ouro', bare(new THREE.CylinderGeometry(0.041, 0.041, 0.03, 10).rotateX(Math.PI / 2).rotateY(a)).translate(p[0] + Math.sin(a) * (r - 0.012), 0.23, p[2] + Math.cos(a) * (r - 0.012))], ['janela', bare(new THREE.CylinderGeometry(0.029, 0.029, 0.03, 9).rotateX(Math.PI / 2).rotateY(a)).translate(p[0] + Math.sin(a) * (r - 0.004), 0.23, p[2] + Math.cos(a) * (r - 0.004))]); }
  part('rolo', [['casco', strand(coil, [0.17, 0.19, 0.195, 0.19, 0.185, 0.18, 0.172, 0.165, 0.155, 0.142, 0.125], 14, 50)], ...holes]);
  const end = at(11), [x, , z] = end;
  JOINTS.cauda.splice(0, 3, x, 0.18, z);
  part('cauda', [
    ['casco', strand([[x, 0.18, z], [x - 0.12, 0.17, z + 0.1], [x - 0.2, 0.26, z + 0.24], [x - 0.2, 0.48, z + 0.3], [x - 0.16, 0.66, z + 0.28]], [0.125, 0.11, 0.09, 0.065, 0.045], 10, 14)], ['ouro', gem([0.05, 0.06, 0.05], [x - 0.15, 0.7, z + 0.28], 8, 6)],
    ...[0, 1, 2, 3].map((i): Piece => { const a = i * Math.PI / 2; return ['ouro', facets(new THREE.SphereGeometry(1, 7, 5)).scale(0.095, 0.018, 0.045).rotateX(0.5).translate(0.11, 0, 0).rotateY(a).translate(x - 0.15, 0.72, z + 0.28)]; }),
  ]);

  // --- The neck: three storeys of windows. ---
  const spine = (t: number): Point => [0, 0.44 + t * 1.0, -0.14 - Math.sin(t * Math.PI) * 0.12 + t * 0.1], storeys: Piece[] = [];
  for (const [i, t] of [0.24, 0.5, 0.76].entries()) {
    const c = spine(t), r = 0.186 - i * 0.012;
    storeys.push(['madeira', bare(new THREE.CylinderGeometry(r + 0.034, r + 0.034, 0.016, 20)).translate(c[0], c[1] - 0.075, c[2])], ['ouro', bare(new THREE.TorusGeometry(r + 0.034, 0.007, 4, 22).rotateX(Math.PI / 2)).translate(c[0], c[1] - 0.03, c[2])]);
    for (let k = 0; k < 11; k++) { const a = (k / 11) * Math.PI * 2; storeys.push(['janela', bare(new THREE.BoxGeometry(0.062, 0.075, 0.02).rotateY(a)).translate(c[0] + Math.sin(a) * (r - 0.002), c[1] + 0.03, c[2] + Math.cos(a) * (r - 0.002))]); }
  }
  part('tronco', [['casco', strand([spine(-0.06), spine(0.2), spine(0.5), spine(0.8), spine(1.06)], [0.2, 0.19, 0.178, 0.165, 0.17], 16, 14)], ...storeys]);

  // --- The head: the bow, the bridge and the funnel. ---
  const eye = (s: number): Piece[] => [
    ['ouro', gem([0.03, 0.082, 0.092], [s * 0.232, 1.575, 0.3], 12, 8)], ['olho', gem([0.034, 0.066, 0.076], [s * 0.242, 1.572, 0.305], 12, 8)], ['pupila', gem([0.012, 0.05, 0.02], [s * 0.272, 1.572, 0.315], 8, 7)], ['olho', gem([0.006, 0.012, 0.012], [s * 0.283, 1.592, 0.33], 5, 4)],
    ['casco', strand([[s * 0.236, 1.62, 0.21], [s * 0.268, 1.655, 0.3], [s * 0.225, 1.64, 0.395]], [0.012, 0.03, 0.01], 6, 6)], ['chamine', gem([0.012, 0.024, 0.04], [s * 0.222, 1.49, 0.4], 8, 5)],
  ];
  const cabin = (w: number, h: number, d: number, y: number, z0: number): Piece[] => [
    ['casco', box([w, h, d], [0, y + h / 2, z0])], ['madeira', box([w + 0.06, 0.016, d + 0.07], [0, y + h, z0])],
    ...Array.from({ length: Math.floor(w / 0.075) }, (_, i, ): Piece => ['janela', box([0.045, h * 0.48, 0.012], [(i - (Math.floor(w / 0.075) - 1) / 2) * 0.072, y + h * 0.54, z0 + d / 2 + 0.002])]),
    ...[1, -1].flatMap((s) => Array.from({ length: Math.floor(d / 0.08) }, (_, i): Piece => ['janela', box([0.012, h * 0.48, 0.046], [s * (w / 2 + 0.002), y + h * 0.54, z0 + (i - (Math.floor(d / 0.08) - 1) / 2) * 0.077])])),
  ];
  const lamp = (a: Point, b: Point, n: number, sag: number): Piece[] => Array.from({ length: n }, (_, i): Piece => { const t = (i + 0.5) / n; return ['janela', gem([0.012, 0.014, 0.012], [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t], 5, 4)]; });
  part('cabeca', [
    ['casco', hull(0.25, -0.26, 0.86, 1.425, 1.66, 0.16)], ['ouro', hull(0.262, -0.27, 0.89, 1.655, 1.675)], ['madeira', hull(0.24, -0.25, 0.83, 1.672, 1.682)], ['brilho', box([0.3, 0.012, 0.62], [0, 1.418, 0.12])],
    ...eye(1), ...eye(-1), ...[1, -1].map((s): Piece => ['pupila', gem([0.012, 0.012, 0.018], [s * 0.052, 1.57, 0.775], 6, 5)]),
    ...cabin(0.36, 0.125, 0.4, 1.68, -0.03), ...cabin(0.28, 0.115, 0.29, 1.81, -0.05), ...cabin(0.19, 0.1, 0.18, 1.93, -0.02),
    ['chamine', bare(new THREE.CylinderGeometry(0.062, 0.07, 0.26, 14).rotateX(-0.16)).translate(0, 2.06, -0.17)], ['fundo', bare(new THREE.CylinderGeometry(0.067, 0.067, 0.055, 14).rotateX(-0.16)).translate(0, 2.17, -0.188)], ['ouro', bare(new THREE.TorusGeometry(0.066, 0.008, 4, 14).rotateX(Math.PI / 2 - 0.16)).translate(0, 2.125, -0.18)],
    ['madeira', bare(new THREE.CylinderGeometry(0.009, 0.013, 0.4, 6)).translate(0, 1.87, 0.48)], ...lamp([0, 2.05, 0.48], [0, 1.7, 0.84], 6, 0.03), ...lamp([0, 2.05, 0.48], [0, 2.17, -0.12], 7, 0.05),
    ['ouro', strand([[0, 1.69, 0.8], [0, 1.74, 0.87], [0, 1.72, 0.93]], [0.014, 0.012, 0.004], 5, 5)],
  ]);
  const bowl = (px: number, pz: number): Piece[] => [['ouro', bare(new THREE.CylinderGeometry(0.02, 0.012, 0.014, 8)).translate(px, 1.516, pz)]];
  part('mandibula', [
    ['fundo', hull(0.24, -0.24, 0.8, 1.27, 1.385, 0.42)], ['chamine', hull(0.2, -0.22, 0.68, 1.235, 1.275, 0.3)], ['ouro', hull(0.249, -0.25, 0.83, 1.383, 1.402)],
    ['brilho', hull(0.215, -0.2, 0.74, 1.4, 1.406)], ['tapete', box([0.13, 0.008, 0.84], [0, 1.41, 0.28])],
    ['toalha', bare(new THREE.CylinderGeometry(0.07, 0.085, 0.095, 12)).translate(0, 1.46, 0.0)], ...bowl(0.034, 0.02), ...bowl(-0.034, 0.02), ...bowl(0, -0.035),
  ]);

  // --- Two davits, two lifeboats. ---
  part('braco-e', [['ouro', strand([[0.15, 1.2, -0.08], [0.27, 1.24, -0.07], [0.37, 1.35, -0.05], [0.46, 1.36, -0.03], [0.47, 1.3, -0.02]], [0.026, 0.022, 0.018, 0.014, 0.012], 6, 14)], ['ouro', gem([0.045, 0.045, 0.045], [0.165, 1.205, -0.08], 8, 6)]]);
  part('braco-d', other([['ouro', strand([[0.15, 1.2, -0.08], [0.27, 1.24, -0.07], [0.37, 1.35, -0.05], [0.46, 1.36, -0.03], [0.47, 1.3, -0.02]], [0.026, 0.022, 0.018, 0.014, 0.012], 6, 14)], ['ouro', gem([0.045, 0.045, 0.045], [0.165, 1.205, -0.08], 8, 6)]] satisfies Piece[]));
  const boat = (): Piece[] => {
    const shell = hull(0.062, -0.16, 0.16, 1.03, 1.115, 0.45).translate(0.466, 0, -0.02);
    return [['bote', shell], ['chamine', hull(0.067, -0.168, 0.168, 1.108, 1.122).translate(0.466, 0, -0.02)], ['madeira', box([0.1, 0.008, 0.03], [0.466, 1.124, 0.02])], ['madeira', box([0.1, 0.008, 0.03], [0.466, 1.124, -0.08])], ...[0.08, -0.12].map((q): Piece => ['corda', strand([[0.468, 1.31, -0.02], [0.466, 1.12, q]], [0.006, 0.006], 4, 2)])];
  };
  part('antebraco-e', boat()); part('antebraco-d', other(boat()));
  return model;
}
