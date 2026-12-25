// Coins spread over the city in rows of eight: along the streets, on the roofs and in arcs through the air. New rows appear ahead of the hero.
import * as THREE from 'three';
import type { World } from '../contracts.ts';
import type { createCombat } from '../combat/combat.ts';
import { createShipMaterial, dressShip } from '../combat/ships.ts';
import { INNER } from '../city/layout.ts';
import { contains, inset } from '../city/polygon.ts';

const ROWS = 18, IN_ROW = 8, REACH = 2.2;
/** Metres from the hero: a new row appears between NEAR and FAR, and one left further than LOST moves. */
const NEAR = 70, FAR = 330, LOST = 420;
const REST = 15; // seconds before a finished row comes back elsewhere
const TRIES = 6; // places tested per frame, for one row
const LAND = inset(INNER, 6);
const rand = (n: number) => (Math.random() - 0.5) * 2 * n;

interface Row { coins: { at: THREE.Vector3; taken: boolean }[]; centre: THREE.Vector3; wait: number }

export function createCoins(scene: THREE.Scene, city: World, { blocked, particles }: Pick<ReturnType<typeof createCombat>, 'blocked' | 'particles'>) {
  const mesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.5, 0.11, 16).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffc23a, metalness: 0.7, roughness: 0.3, emissive: 0x553300 }), ROWS * IN_ROW);
  mesh.name = 'coins';
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(mesh);
  void dressShip('moeda', createShipMaterial(), mesh);

  const rows: Row[] = Array.from({ length: ROWS }, () => ({ coins: [], centre: new THREE.Vector3(Infinity, 0, 0), wait: 0 }));
  const probe = new THREE.Vector3(), before = new THREE.Vector3(Infinity), path = new THREE.Vector3(), matrix = new THREE.Matrix4();
  let time = 0;

  /** Walkable, dry and with room for the hero, at the height given. */
  const open = (x: number, y: number, z: number) => contains(LAND, x, z) && Math.abs(city.groundHeight(x, z, y + 2) - y) < 0.35 && !((city.water?.(x, z) ?? -Infinity) > y) && !blocked(probe.set(x, y + 2.5, z), 0.8);
  const spots = [
    function street(x: number, z: number) {
      const y = city.groundHeight(x, z, 500), along = Math.random() < 0.5;
      if (y > 1) return null;
      const line = Array.from({ length: IN_ROW }, (_, i) => new THREE.Vector3(x + (along ? i * 3 : 0), y, z + (along ? 0 : i * 3)));
      return line.every((p) => open(p.x, y, p.z)) ? line.map((p) => p.setY(p.y + 1.1)) : null;
    },
    function roof(x: number, z: number) {
      const y = city.groundHeight(x, z, 500);
      if (y < 7 || y > 90) return null;
      const circle = Array.from({ length: IN_ROW }, (_, i) => new THREE.Vector3(x + Math.cos((i / IN_ROW) * Math.PI * 2) * 3.5, y, z + Math.sin((i / IN_ROW) * Math.PI * 2) * 3.5));
      return circle.every((p) => open(p.x, y, p.z)) ? circle.map((p) => p.setY(p.y + 1.1)) : null;
    },
    function air(x: number, z: number) {
      const a = Math.random() * Math.PI * 2, y = 18 + Math.random() * 45, rise = rand(12);
      const arc = Array.from({ length: IN_ROW }, (_, i) => new THREE.Vector3(x + Math.cos(a) * i * 8, y + Math.sin((i / (IN_ROW - 1)) * Math.PI) * rise, z + Math.sin(a) * i * 8));
      return arc.every((p) => contains(LAND, p.x, p.z) && !blocked(p, 3)) ? arc : null;
    },
  ];
  function place(row: Row, index: number, hero: THREE.Vector3) {
    const a = Math.random() * Math.PI * 2, d = NEAR + Math.random() * (FAR - NEAR);
    const line = spots[index % spots.length](hero.x + Math.cos(a) * d, hero.z + Math.sin(a) * d);
    if (!line) return false;
    row.coins = line.map((at) => ({ at, taken: false }));
    row.centre.copy(line[IN_ROW / 2]);
    return true;
  }

  return {
    rows,
    /** hero: the middle of his body. Returns how many coins he took in this frame. */
    update(dt: number, hero: THREE.Vector3) {
      time += dt;
      let taken = 0, n = 0, searched = false;
      // At full speed he crosses several metres per frame, so the whole way counts; a jump across the map does not.
      const from = before.distanceTo(hero) < 30 ? before : hero, length = path.subVectors(hero, from).lengthSq();
      rows.forEach((row, index) => {
        const lost = Math.hypot(row.centre.x - hero.x, row.centre.z - hero.z) > LOST;
        if (!searched && (lost || (!row.coins.length && (row.wait -= dt) <= 0))) {
          searched = true;
          for (let i = 0; i < TRIES && !place(row, index, hero); i++);
        }
        row.coins.forEach((coin, i) => {
          if (coin.taken) return;
          const { at } = coin, t = length ? THREE.MathUtils.clamp(probe.subVectors(at, from).dot(path) / length, 0, 1) : 0;
          if (probe.copy(from).addScaledVector(path, t).distanceTo(at) < REACH) {
            coin.taken = true;
            taken++;
            for (let k = 0; k < 8; k++) particles.emit(at.x + rand(0.3), at.y + rand(0.3), at.z + rand(0.3), rand(4), 2 + rand(4), rand(4), 0.45, 0.22, 0xffd060, 0);
            return;
          }
          mesh.setMatrixAt(n++, matrix.makeRotationY(time * 2.6 + i * 0.35).setPosition(at.x, at.y + Math.sin(time * 2 + i * 0.5) * 0.1, at.z));
        });
        if (row.coins.length && row.coins.every((c) => c.taken)) { row.coins = []; row.wait = REST; }
      });
      before.copy(hero);
      mesh.count = n;
      mesh.instanceMatrix.needsUpdate = true;
      return taken;
    },
  };
}
