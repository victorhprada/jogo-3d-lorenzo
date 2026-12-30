// The star the thirteen brothers make out of a thousand spoons, over Valhalla: two more points in every chapter, and in the middle, at the end, one candle.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const ORDER = [0, 4, 2, 6, 1, 5, 3, 7], POINTS = ORDER.length, ROWS = 9, SPOONS = 5; // spoons side by side at the foot of a point, getting fewer; opposite points one after the other
const HEIGHT = 128, RADIUS = 25;

export function createSpoonStar(scene: THREE.Object3D) {
  const bowl = new THREE.SphereGeometry(0.62, 8, 5).scale(1, 1.4, 0.35).translate(0, 1.5, 0), handle = new THREE.CylinderGeometry(0.1, 0.17, 2.4, 5).translate(0, -0.3, 0);
  // Under a low sun the back of every spoon has to shine on its own.
  const silver = new THREE.MeshStandardMaterial({ color: 0xe6edf5, roughness: 0.16, metalness: 0.75, emissive: 0xaebfd8, emissiveIntensity: 0.25 }), place = new THREE.Object3D(), per: number[] = [];
  const spots: THREE.Matrix4[] = [];
  for (let i = 0; i < POINTS; i++) {
    const a = (ORDER[i] * Math.PI * 2) / POINTS, long = ORDER[i] % 2 ? 0.68 : 1;
    for (let row = 0; row < ROWS; row++) {
      const k = row / (ROWS - 1), wide = Math.max(1, Math.round(SPOONS * (1 - k))), r = (4.5 + k * (RADIUS - 4.5)) * long;
      for (let s = 0; s < wide; s++) {
        const off = (s - (wide - 1) / 2) * 1.25;
        for (const side of [1, -1]) {
          place.position.set(Math.sin(a) * r + Math.cos(a) * off, Math.cos(a) * r - Math.sin(a) * off, side * (1.7 * (1 - k) + 0.25));
          place.rotation.set(0, 0, -a - off * 0.05);
          place.rotateX(side * -0.12);
          place.updateMatrix();
          spots.push(place.matrix.clone());
        }
      }
    }
    per.push(spots.length);
  }
  const group = new THREE.Group(), spoons = new THREE.InstancedMesh(mergeGeometries([bowl, handle])!, silver, spots.length);
  spots.forEach((m, i) => spoons.setMatrixAt(i, m));
  const light = new THREE.Mesh(new THREE.SphereGeometry(2.7, 16, 12).scale(1, 1.35, 1), new THREE.MeshBasicMaterial({ color: 0xffd27a })), halo = new THREE.Mesh(new THREE.RingGeometry(0.01, 34, 40, 8), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexColors: true, fog: false }));
  // Bright in the middle, nothing at the edge.
  const { position } = halo.geometry.attributes;
  halo.geometry.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: position.count }, (_, i) => { const k = Math.max(0, 1 - Math.hypot(position.getX(i), position.getY(i)) / 34) ** 2.6; return [0.8 * k, 0.55 * k, 0.24 * k]; }).flat(), 3));
  group.add(spoons, light, halo);
  group.position.set(0, HEIGHT, 0);
  group.visible = false;
  scene.add(group);
  return {
    group, spoons,
    /** 0 for no star, 1 to 3 while they work on it, 4 finished and lit. */
    grow(stage: number) {
      group.visible = stage > 0;
      if (!stage) return;
      spoons.count = per[Math.min(POINTS, stage * 2) - 1];
      light.visible = halo.visible = stage >= 4;
      silver.emissive.setHex(stage >= 4 ? 0xffc774 : 0xaebfd8);
      silver.emissiveIntensity = stage >= 4 ? 0.55 : 0.25;
    },
  };
}
