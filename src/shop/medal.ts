// The insignia of a season: a medal in relief, made from the same drawing the shop shows. One metre across; whoever uses it scales it.
import * as THREE from 'three';
import { CATALOG, type Badge } from './catalog.ts';

/** The outlines of an SVG path of absolute M, L, H, V, C and Z, from a box of 100 to -0.5..0.5 with y up. Each one is a solid piece. */
export function outlines(path: string) {
  const parts = path.match(/[MLHVCZ]|-?[\d.]+/g) ?? [], shapes: THREE.Shape[] = [], X = (x: number) => x / 100 - 0.5, Y = (y: number) => 0.5 - y / 100;
  let i = 0, command = '', x = 0, y = 0;
  const next = () => Number(parts[i++]);
  while (i < parts.length) {
    if (/[A-Z]/.test(parts[i])) command = parts[i++];
    if (command === 'Z') continue;
    const shape = shapes.at(-1)!;
    if (command === 'C') { const [a, b, c, d] = [next(), next(), next(), next()]; x = next(); y = next(); shape.bezierCurveTo(X(a), Y(b), X(c), Y(d), X(x), Y(y)); continue; }
    if (command !== 'V') x = next();
    if (command !== 'H') y = next();
    if (command === 'M') { shapes.push(new THREE.Shape().moveTo(X(x), Y(y)) as THREE.Shape); command = 'L'; } else shape.lineTo(X(x), Y(y));
  }
  return shapes;
}

/** A grey picture worked out here, with no file: value(u, v) is 0..1. It also works where there is no canvas, as in the tests. */
function picture(width: number, height: number, value: (u: number, v: number) => number) {
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.fill(Math.round(THREE.MathUtils.clamp(value(x / width, y / height), 0, 1) * 255), (y * width + x) * 4, (y * width + x) * 4 + 4);
  const texture = new THREE.DataTexture(data, width, height);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}
const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Soft blotches, `cells` across, that repeat at the edges of the picture. */
function cloud(u: number, v: number, cells: number) {
  const x = u * cells, y = v * cells, i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const at = (a: number, b: number) => hash(a % cells, b % cells);
  return THREE.MathUtils.lerp(THREE.MathUtils.lerp(at(i, j), at(i + 1, j), sx), THREE.MathUtils.lerp(at(i, j + 1), at(i + 1, j + 1), sx), sy);
}
// Made once, when the first medal is: every medal shares them.
let shared: { wear: THREE.Texture; rays: THREE.Texture } | undefined;
const pictures = () => shared ??= {
  // Fine scratches and a few duller patches, for the metal not to look like plastic.
  wear: picture(256, 256, (u, v) => 0.42 + hash(Math.floor(u * 256), Math.floor(v * 256)) * 0.1 + cloud(u, v, 6) * 0.22 + cloud(u, v, 23) * 0.12),
  // Around the disc, u is the angle and v the radius: rays that wave as they go out, like the ground of an engraved watch.
  rays: picture(512, 64, (u, v) => 0.5 + 0.5 * Math.sin((u * 64 + Math.sin(v * Math.PI * 6) * 0.35) * Math.PI * 2)),
};

const ART = 0.56; // of the medal, for the drawing
const RIM = 0.4; // radius of the raised edge around the enamel

/** Faces +z. */
export function createMedal({ art, enamel: ground }: Badge) {
  const medal = new THREE.Group(), { wear, rays } = pictures();
  const polished = new THREE.MeshStandardMaterial({ color: 0xffc552, metalness: 1, roughness: 0.3, roughnessMap: wear });
  const aged = new THREE.MeshStandardMaterial({ color: 0xb9802a, metalness: 1, roughness: 0.62, roughnessMap: wear });
  const glass = (color: number, bump?: THREE.Texture) => new THREE.MeshPhysicalMaterial({ color, metalness: 0.15, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06, bumpMap: bump ?? null, bumpScale: 1.3 });
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, z = 0) => { const mesh = new THREE.Mesh(geometry, material); mesh.position.z = z; medal.add(mesh); return mesh; };
  /** A shape turned around the middle of the medal, from [radius, z] pairs. */
  const turned = (profile: [number, number][], material: THREE.Material) => add(new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(r, z)), 64).rotateX(Math.PI / 2), material);
  const relief = (path: string, material: THREE.Material, z: number, depth: number, back = false) => {
    const mesh = add(new THREE.ExtrudeGeometry(outlines(path), { depth, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.009, bevelSegments: 2, curveSegments: 6 }), material, z);
    mesh.scale.set(ART, ART, 1);
    if (back) mesh.rotation.y = Math.PI;
  };
  // A star of sixteen points behind the disc, duller than the rest, so that the disc stands out.
  const star = new THREE.Shape(Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * Math.PI * 2, r = i % 2 ? 0.41 : i % 4 ? 0.46 : 0.5; return new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r); }));
  add(new THREE.ExtrudeGeometry(star, { depth: 0.02, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1 }), aged, -0.01);
  // The disc: a stepped edge that holds the enamel in front, and a flat back with a groove.
  turned([[0, -0.05], [0.3, -0.05], [0.31, -0.042], [0.33, -0.042], [0.34, -0.05], [RIM, -0.05], [RIM + 0.022, -0.03], [RIM + 0.022, 0.04], [RIM + 0.012, 0.058], [RIM - 0.012, 0.058], [RIM - 0.024, 0.046], [RIM - 0.03, 0.03]], polished);
  // The enamel bulges a little, like glass poured over the engraved ground.
  turned([[RIM - 0.028, 0.03], [0.32, 0.036], [0.2, 0.043], [0, 0.046]], glass(ground, rays));
  // A string of beads inside the edge, and four studs on the star, one for each chapter.
  const bead = new THREE.SphereGeometry(1, 6, 4), dots = Array.from({ length: 44 }, (_, i) => [(i / 44) * Math.PI * 2, RIM - 0.047, 0.036, 0.011]).concat([0.25, 0.75, 1.25, 1.75].map((a) => [a * Math.PI, 0.445, 0.012, 0.024]));
  const beads = new THREE.InstancedMesh(bead, polished, dots.length), place = new THREE.Matrix4();
  dots.forEach(([a, r, z, size], i) => beads.setMatrixAt(i, place.makeScale(size, size, size).setPosition(Math.cos(a) * r, Math.sin(a) * r, z)));
  beads.computeBoundingBox();
  medal.add(beads);
  // The drawing, each layer standing higher than the one before.
  art.forEach(([path, color], i) => relief(path, glass(color), 0.05 + i * 0.017, 0.014 + i * 0.004));
  relief(CATALOG['emblema-carcara'].path, aged, -0.045, 0.008, true);
  return medal;
}

/** The ribbon the medal hangs from when it is shown by itself, in the colour of its enamel; on the armour it is pinned without one. Same axes as the medal, above it. */
export function createRibbon({ enamel }: Badge) {
  const ribbon = new THREE.Group(), gold = new THREE.MeshStandardMaterial({ color: 0xffc552, metalness: 1, roughness: 0.32, roughnessMap: pictures().wear });
  // Three stripes across, and the weave along.
  const tone = new THREE.Color(enamel), stripes = new Uint8Array(16 * 4);
  for (let x = 0; x < 16; x++) stripes.set((x === 3 || x === 12 ? new THREE.Color(0xf6ead4) : x > 5 && x < 10 ? new THREE.Color(0xffb547) : tone).clone().convertLinearToSRGB().toArray().map((c) => Math.round(c * 255)).concat(255), x * 4);
  const map = new THREE.DataTexture(stripes, 16, 1);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.NearestFilter;
  map.needsUpdate = true;
  const weave = pictures().wear.clone();
  weave.repeat.set(1, 6);
  weave.needsUpdate = true;
  const cloth = new THREE.MeshPhysicalMaterial({ map, roughness: 0.75, bumpMap: weave, bumpScale: 1.5, sheen: 0.35, sheenRoughness: 0.5, sheenColor: 0xfff2dc, side: THREE.DoubleSide });
  // A band that narrows to a point at the bottom, with soft folds.
  const WIDE = 0.4, TOP = 1.1, BOTTOM = 0.6, band = new THREE.PlaneGeometry(WIDE, TOP - BOTTOM, 10, 8), at = band.getAttribute('position');
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i) / (WIDE / 2), up = at.getY(i) / (TOP - BOTTOM) + 0.5;
    at.setXYZ(i, at.getX(i) * (0.16 + 0.84 * Math.min(1, up * 2.2)), BOTTOM + up * (TOP - BOTTOM) - (1 - Math.abs(x)) * Math.max(0, 0.25 - up) * 0.12, -0.02 + Math.cos(x * Math.PI * 1.5) * 0.012 * up);
  }
  band.computeVertexNormals();
  ribbon.add(new THREE.Mesh(band, cloth));
  // The bar it is sewn to, the ring at its point and the loop on top of the medal.
  const bar = new THREE.Mesh(new THREE.BoxGeometry(WIDE + 0.06, 0.05, 0.03), gold), ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.011, 8, 24), gold), loop = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 20).rotateY(Math.PI / 2), gold);
  bar.position.set(0, TOP, -0.02);
  ring.position.set(0, BOTTOM - 0.035, -0.012);
  loop.position.set(0, 0.5, -0.005);
  ribbon.add(bar, ring, loop);
  return ribbon;
}
