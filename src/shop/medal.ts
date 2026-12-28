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

const ART = 0.56; // of the medal, for the drawing
const gold = () => new THREE.MeshStandardMaterial({ color: 0xffbf45, metalness: 0.95, roughness: 0.26 });
const enamel = (color: number) => new THREE.MeshPhysicalMaterial({ color, metalness: 0.1, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.12 });

/** Faces +z. */
export function createMedal({ art, enamel: ground }: Badge) {
  const medal = new THREE.Group(), metal = gold();
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, z = 0) => { const mesh = new THREE.Mesh(geometry, material); mesh.position.z = z; medal.add(mesh); return mesh; };
  const relief = (path: string, material: THREE.Material, z: number, turned = false) => {
    const mesh = add(new THREE.ExtrudeGeometry(outlines(path), { depth: 0.012, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.009, bevelSegments: 2, curveSegments: 8 }), material, z);
    mesh.scale.set(ART, ART, 1);
    if (turned) mesh.rotation.y = Math.PI;
  };
  // A star of sixteen points behind the disc.
  const star = new THREE.Shape(Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * Math.PI * 2, r = i % 2 ? 0.41 : i % 4 ? 0.46 : 0.5; return new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r); }));
  add(new THREE.ExtrudeGeometry(star, { depth: 0.02, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1 }), metal, -0.01);
  for (const z of [0.03, -0.022]) {
    add(new THREE.CylinderGeometry(0.385, 0.385, 0.03, 48).rotateX(Math.PI / 2), z > 0 ? enamel(ground) : metal, z);
    add(new THREE.TorusGeometry(0.385, 0.03, 8, 48), metal, z);
  }
  // Four studs, one for each chapter.
  for (const a of [0.25, 0.75, 1.25, 1.75]) add(new THREE.SphereGeometry(0.032, 10, 8), metal, 0.055).position.set(Math.cos(a * Math.PI) * 0.385, Math.sin(a * Math.PI) * 0.385, 0.05);
  art.forEach(([path, color], i) => relief(path, enamel(color), 0.045 + i * 0.016));
  relief(CATALOG['emblema-carcara'].path, metal, -0.036, true);
  return medal;
}
