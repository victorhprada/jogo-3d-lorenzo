import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/** One model for each of the game's shapes, in its order: sedan (also the taxi), SUV, hatchback, van. */
const MODELS = ['generic_sedan_1998', 'generic_sedan_2003', 'generic_hatchback_2011', 'generic_van_1992'];
/** What the shader needs to know of a surface; the game's own parts end at 4. */
const PAINT = 10, GLASS = 11, PLAIN = 12, METAL = 13, TAIL = 14, LAMP = 15;
const kind = (name: string) => name === 'Body' ? PAINT : name === 'Body_Glass' || name === 'Mirror_Glass' ? GLASS : /Chrome|Steel/.test(name) ? METAL
  : name === 'Lamp_Red' || name === 'Lens_Red' ? TAIL : name === 'Lamp_White' ? LAMP : PLAIN;

/** All pieces of a model in one geometry, nose towards -Z. The windows are dark, so the interior is left out. */
function join(root: THREE.Object3D) {
  const position: number[] = [], normal: number[] = [], part: number[] = [], info: number[] = [], hub: number[] = [], index: number[] = [];
  root.rotation.y = Math.PI / 2;
  root.updateMatrixWorld(true);
  const p = new THREE.Vector3(), turn = new THREE.Matrix3(), inside = (o: THREE.Object3D | null, name: RegExp): THREE.Object3D | null => !o || name.test(o.name) ? o : inside(o.parent, name);
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || inside(o, /^Grp_Interior$/)) return;
    const material = o.material as THREE.MeshStandardMaterial, g = o.geometry as THREE.BufferGeometry;
    // The lettering on the plates names the models' maker, so they stay blank.
    if (material.name === 'Lens_Clear' || material.name === 'License_Plate_Black') return;
    const wheel = inside(o, /^Grp_Wheel_\d_\d$/), centre = wheel ? wheel.getWorldPosition(new THREE.Vector3()) : null, base = position.length / 3, k = kind(material.name);
    turn.getNormalMatrix(o.matrixWorld);
    for (let i = 0; i < g.attributes.position.count; i++) {
      p.fromBufferAttribute(g.attributes.position, i).applyMatrix4(o.matrixWorld); position.push(p.x, p.y, p.z);
      p.fromBufferAttribute(g.attributes.normal, i).applyMatrix3(turn).normalize(); normal.push(p.x, p.y, p.z);
      part.push(k); info.push(material.color.r, material.color.g, material.color.b, material.roughness);
      hub.push(centre?.y ?? 0, centre?.z ?? 0);
    }
    for (let i = 0; i < g.index!.count; i++) index.push(base + g.index!.getX(i));
  });
  return { position, normal, part, info, hub, index };
}

/** Puts the models in place of the game's near cars; traffic, collisions, colours and wrecks stay the game's. */
export async function drive(scene: THREE.Scene, swap: (text: string, from: string, to: string) => string) {
  const loader = new GLTFLoader(), models = await Promise.all(MODELS.map((name) => loader.loadAsync(`./carros/${name}.glb`)));
  const near: THREE.InstancedMesh[] = [];
  scene.traverse((o) => { if (o instanceof THREE.InstancedMesh && o.castShadow && o.material.customProgramCacheKey().includes('flat varying float vSpin')) near.push(o); });
  // One set of shapes for each level of detail that casts shadows: the game has had one (4 meshes) and now two (8).
  if (!near.length || near.length % MODELS.length) throw new Error('Os carros do jogo mudaram.');
  const cars = models.map((m) => join(m.scene)).map((car, i) => {
    const old = near[i].geometry.attributes;
    // The sedan keeps the game's roof sign, which its shader shows on taxis only.
    for (let k = 0; k < old.aPart.count; k++) if (old.aPart.getX(k) === 4) {
      if (near[i].geometry.index) throw new Error('Os carros do jogo mudaram.');
      car.index.push(car.position.length / 3);
      car.position.push(old.position.getX(k), old.position.getY(k) - 0.05, old.position.getZ(k)); car.normal.push(old.normal.getX(k), old.normal.getY(k), old.normal.getZ(k));
      car.part.push(4); car.info.push(0, 0, 0, 0); car.hub.push(0, 0);
    }
    const g = new THREE.BufferGeometry().setIndex(car.index);
    for (const [name, list, size] of [['position', car.position, 3], ['normal', car.normal, 3], ['aPart', car.part, 1], ['aInfo', car.info, 4], ['aHub', car.hub, 2]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
    return g;
  });
  near.forEach((mesh, i) => {
    // Levels share the model's data; each keeps its own colours.
    const model = cars[i % MODELS.length], g = new THREE.BufferGeometry().setIndex(model.index);
    for (const name in model.attributes) g.setAttribute(name, model.attributes[name]);
    mesh.geometry = g.setAttribute('aTint', mesh.geometry.attributes.aTint);
  });

  const drawn = near[0].material as THREE.MeshStandardMaterial, material = drawn.clone(), key = drawn.customProgramCacheKey();
  material.onBeforeCompile = (shader, r) => {
    drawn.onBeforeCompile.call(material, shader, r);
    shader.vertexShader = swap(shader.vertexShader, 'attribute float aPart;', 'attribute float aPart;\nattribute vec2 aHub;');
    shader.vertexShader = swap(shader.vertexShader, 'if (aPart > 3.5 &&', `if (aHub.x > 0.) {
    float roll = mod(vSpin * .35 / aHub.x, 6.2831853), c = cos(roll), s = sin(roll);
    mat2 m = mat2(c, s, -s, c);
    transformed.yz = m * (position.yz - aHub) + aHub;
    vL.yz = m * vL.yz; vN = mat3(instanceMatrix) * vL;
  }
  if (aPart > 3.5 && aPart < 4.5) vP.y += .05; // lettering follows the lowered roof sign
  if (aPart > 3.5 && aPart < 4.5 &&`);
    // The game's own rolling wheels, where it has them, are parts 8 and 9.
    shader.vertexShader = shader.vertexShader.replace('if (aPart > 7.5) {', 'if (aPart > 7.5 && aPart < 9.5) {');
    shader.fragmentShader = swap(shader.fragmentShader, 'rust * step(vPart, 1.5)', 'rust * step(abs(vPart - 10.), .1)');
    shader.fragmentShader = swap(shader.fragmentShader, 'if (vPart > 3.5) {', `if (vPart > 9.5) {
    float part = floor(vPart + .5);
    col = vInfo.rgb; gRough = max(vInfo.a, .08);
    if (part == 10.) { paint(col, r); gRough = max(gRough, .16); }
    else if (part == 11.) { col = vec3(.1); gMetal = 1.; gRough = .05; gGlow = vec3(.02, .022, .023) * (.35 + .65 * gOpen); }
    else if (part == 13.) { col *= .8; gMetal = 1.; gRough = max(gRough, .2); }
    else if (part == 14.) { col = vec3(.3, .008, .008); gRough = .08; gGlow = vec3(.42, .016, .012); }
    else if (part == 15.) { col = vec3(.75, .8, .85); gRough = .08; gGlow = vec3(.9, .85, .75); }
    if (part < 11.5) { gMirror = cityMirror(vW + gN * .2, r); gMirror.a *= step(0., r.y) * (1. - gRough); }
    return;
  }
  if (vPart > 3.5) {`);
  };
  material.customProgramCacheKey = () => `${key} models`;
  for (const mesh of near) mesh.material = material;
  return cars.map((g) => g.index!.count / 3);
}
