// The medal on its own small stage, for the profile and the shop: it turns by itself, and the player turns it any way and comes closer.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { badgeOf } from './badges.ts';
import type { ItemId } from './catalog.ts';
import { createMedal, createRibbon } from './medal.ts';

const CLOSE = 0.36, TILT = 1.25; // the closest it comes, against 1 for the whole thing in view; the most it leans, in radians
const TALL = 1.78, WIDE = 1.12, MIDDLE = 0.3; // medal and ribbon together, in medals, and how far above the middle of the medal their middle is
const FRONT = { turn: -0.28, lean: 0.08 }; // how it poses for a picture

/** It only lives while its panel is open: phones allow few of these at a time. Call close() when done; the canvas cannot be used again.
 *  small: for a little window, the medal without its ribbon, swaying with its face to the player instead of turning all the way.
 *  paged: on a page that scrolls, the wheel is left for the page. */
export function createStage(canvas: HTMLCanvasElement, small = false, paged = false) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
  // The lamps stay with the camera: the shine runs over the relief as the medal turns.
  const lamp = new THREE.DirectionalLight(0xfff0d8, 2.5), glint = new THREE.PointLight(0xcfe4ff, 0, 0, 2), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  lamp.position.set(-1.5, 2, 3);
  glint.position.set(1.1, -0.5, 1.2);
  const whole = new THREE.Group();
  scene.add(lamp, glint, whole);
  let turn = FRONT.turn, lean = FRONT.lean, far = 1, push = 0, idle = 9;
  const fingers = new Map<number, { x: number; y: number }>();
  const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  const zoom = (by: number) => { far = THREE.MathUtils.clamp(far * by, CLOSE, 1); idle = 0; };
  canvas.onpointerdown = (e) => { fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.setPointerCapture(e.pointerId); };
  canvas.onpointerup = canvas.onpointercancel = (e) => { fingers.delete(e.pointerId); };
  canvas.onpointermove = (e) => {
    const was = fingers.get(e.pointerId);
    if (!was) return;
    const apart = fingers.size > 1 ? spread() : 0, dx = e.clientX - was.x, dy = e.clientY - was.y;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    idle = 0;
    if (fingers.size > 1) { zoom(apart / Math.max(spread(), 1)); return; }
    turn += dx * 0.012;
    lean = THREE.MathUtils.clamp(lean + dy * 0.012, -TILT, TILT);
    push = dx * 0.5;
  };
  if (!paged) canvas.onwheel = (e) => { e.preventDefault(); zoom(Math.exp(e.deltaY * 0.0015)); };
  canvas.onkeydown = (e) => {
    const step = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] }[e.key];
    if (step) { turn += step[0]; lean = THREE.MathUtils.clamp(lean + step[1], -TILT, TILT); idle = 0; } else if (e.key === '+' || e.key === '=') zoom(0.85); else if (e.key === '-') zoom(1 / 0.85); else return;
    e.preventDefault();
    e.stopPropagation();
  };
  function draw(width: number, height: number, yaw: number, pitch: number, distance: number) {
    whole.rotation.set(pitch, yaw, 0);
    // From afar, medal and ribbon fit whatever the shape of the canvas; coming closer, the camera goes to the medal.
    const reach = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), tall = small ? WIDE : TALL;
    camera.position.set(0, small ? 0 : MIDDLE * (distance - CLOSE) / (1 - CLOSE), distance * Math.max(tall / reach, WIDE / reach / (width / height)));
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderer.render(scene, camera);
  }
  let last = performance.now();
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000), held = fingers.size > 0;
    last = now;
    idle += dt;
    push *= Math.exp(-3 * dt);
    // Left alone for a while, it goes back to turning by itself, upright.
    if (!held) {
      const alone = !still && idle > 2.5;
      if (small && alone) {
        const front = Math.round(turn / (Math.PI * 2)) * Math.PI * 2 + Math.sin(now / 1100) * 0.6;
        turn += (front - turn) * Math.min(1, dt * 2.5);
      } else turn += (push + (alone ? 0.7 : 0)) * dt;
      if (idle > 4) lean += (FRONT.lean - lean) * Math.min(1, dt * 1.5);
    }
    draw(canvas.clientWidth || 260, canvas.clientHeight || 260, turn, lean, far);
  };
  renderer.setAnimationLoop(frame);
  return {
    /** lit: one not earned yet is only a shape in the dark. */
    show(id: ItemId, lit: boolean) {
      const badge = badgeOf(id);
      whole.clear();
      whole.add(createMedal(badge));
      if (!small) whole.add(createRibbon(badge));
      scene.environmentIntensity = lit ? 1 : 0.06;
      lamp.intensity = lit ? 2.5 : 0.15;
      glint.intensity = lit ? 3 : 0;
      turn = -0.5;
      lean = FRONT.lean;
      far = 1;
      push = 0;
      idle = 9;
    },
    /** Stops drawing while nobody can see it, and starts again. */
    run(on: boolean) { last = performance.now(); renderer.setAnimationLoop(on ? frame : null); },
    /** Holds a pose: angles in radians and how close, 1 for the whole thing in view. It stays until the player touches it. */
    pose(yaw: number, pitch: number, close = 1) { turn = yaw; lean = pitch; far = THREE.MathUtils.clamp(close, CLOSE, 1); push = 0; idle = -Infinity; },
    /** Draws the front of the medal on a card. */
    print(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
      draw(size, size, FRONT.turn, FRONT.lean, 1);
      ctx.drawImage(canvas, x, y, size, size);
    },
    close() {
      renderer.setAnimationLoop(null);
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
