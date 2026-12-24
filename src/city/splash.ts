import * as THREE from 'three';
import { createParticles } from '../hero/effects.ts';
import { shared } from './materials.ts';
import { waterLevel } from './water.ts';

const SPRAY = 0xa9bcc0, MIST = 0xdde6e6;
/** Small splashes closer together than this are dropped, so a beam held on the water does not use up every particle. */
const GAP = 0.04;
const rand = (n: number) => (Math.random() - 0.5) * 2 * n;

/** Spray and mist where something breaks the water, and the rings that the water shader spreads from there. */
export function createSplashes(scene: THREE.Scene) {
  const particles = createParticles(scene, 700), rings = shared.uRipples.value;
  let next = 0, last = -1;
  return {
    update: particles.update,
    splash(x: number, z: number, power: number) {
      const y = waterLevel(x, z), now = shared.uTime.value;
      if (y === -Infinity || !(power > 0) || (power < 0.5 && now - last < GAP)) return;
      last = now;
      const p = Math.min(power, 1);
      rings[next].set(x, z, now, 0.08 + p * 0.92);
      next = (next + 1) % rings.length;
      const wide = 0.25 + p * 1.6;
      for (let i = 0, n = Math.round(1 + p * 46); i < n; i++) {
        const a = Math.random() * Math.PI * 2, out = (0.6 + Math.random()) * (0.8 + p * 6.5), up = (0.5 + Math.random()) * (1.6 + p * 13);
        particles.emit(x + Math.cos(a) * wide * Math.random(), y + 0.05, z + Math.sin(a) * wide * Math.random(), Math.cos(a) * out, up, Math.sin(a) * out,
          0.35 + Math.random() * (0.35 + p * 0.9), 0.07 + Math.random() * 0.09 + p * 0.1, SPRAY, 0);
      }
      for (let i = 0, n = Math.round(p * 14 - 0.6); i < n; i++) {
        particles.emit(x + rand(wide), y + 0.2 + Math.random() * p * 2, z + rand(wide), rand(1 + p * 4), 0.6 + Math.random() * (1 + p * 5), rand(1 + p * 4),
          0.5 + Math.random() * (0.4 + p), 0.5 + p * 1.6, MIST, 1);
      }
    },
  };
}
