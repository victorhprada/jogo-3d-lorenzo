// A keepsake in 3D on the screen of the game, and on the player's table through the camera where the browser itself can do it (WebXR).
// Android uses it: the viewer of the Google app closes as soon as it opens since the end of 2026, whatever the model.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const $ = (id: string) => document.getElementById(id)!;
const TURN = 'Arraste para girar e afaste dois dedos para aproximar.';

/** Opens it over the shop. It rejects when the file cannot be fetched, as with no internet. */
export async function openKeepsake(file: string, name: string) {
  const { scene: model } = await new GLTFLoader().loadAsync(file);
  const dialog = $('keepsake') as HTMLDialogElement, box = $('keepsake-box'), put = $('keepsake-put') as HTMLButtonElement, back = $('keepsake-back') as HTMLButtonElement, hint = $('keepsake-hint');
  // A canvas whose context was given up cannot be used again.
  const old = $('keepsake-3d'), canvas = old.cloneNode() as HTMLCanvasElement;
  old.replaceWith(canvas);
  canvas.setAttribute('aria-label', `${name} em 3D: arraste para girar`);
  $('keepsake-name').textContent = name;
  hint.textContent = TURN;
  put.hidden = true;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.01, 20);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.xr.enabled = true;
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
  const lamp = new THREE.DirectionalLight(0xfff0d8, 2);
  lamp.position.set(-1, 2, 2);
  scene.add(lamp, model);

  const size = new THREE.Box3().setFromObject(model), middle = size.getCenter(new THREE.Vector3()), radius = size.getSize(new THREE.Vector3()).length() / 2;
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(middle);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  controls.minDistance = radius * 1.6;
  controls.addEventListener('start', () => { controls.autoRotate = false; });
  let width = 0, height = 0;
  function fit() {
    if (canvas.clientWidth === width && canvas.clientHeight === height) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    const far = radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.min(1, camera.aspect);
    controls.maxDistance = far * 1.2;
    camera.position.set(0.25, 0.3, 1).normalize().multiplyScalar(far).add(middle);
  }

  let session: XRSession | null = null, surface: XRHitTestSource | undefined, placed = false;
  const eye = new THREE.Vector3(), spot = new THREE.Vector3(), ahead = new THREE.Vector3();
  /** Until the player touches the screen, it follows the surface in the middle of the camera. */
  function follow(frame: XRFrame) {
    if (placed) return;
    const space = renderer.xr.getReferenceSpace(), hit = surface && space && frame.getHitTestResults(surface)[0]?.getPose(space), eyes = space && frame.getViewerPose(space)?.transform;
    if (!eyes) return;
    eye.copy(eyes.position as unknown as THREE.Vector3);
    if (hit) spot.copy(hit.transform.position as unknown as THREE.Vector3);
    else {
      // No surface found yet: in the air, within reach.
      ahead.set(0, 0, -1).applyQuaternion(new THREE.Quaternion().copy(eyes.orientation as unknown as THREE.Quaternion));
      spot.copy(eye).addScaledVector(ahead, 0.7);
      spot.y -= middle.y;
    }
    model.position.copy(spot);
    model.rotation.y = Math.atan2(eye.x - spot.x, eye.z - spot.z);
  }
  renderer.setAnimationLoop((_now, frame?: XRFrame) => {
    if (session && frame) follow(frame);
    else if (!session) { fit(); controls.update(); }
    renderer.render(scene, camera);
  });

  async function toTable() {
    put.disabled = true;
    let asked: XRSession | null = null;
    try {
      asked = await navigator.xr!.requestSession('immersive-ar', { optionalFeatures: ['hit-test', 'dom-overlay'], domOverlay: { root: box } });
      const now = asked;
      now.addEventListener('end', () => {
        session = null;
        surface = undefined;
        box.classList.remove('ar');
        model.position.set(0, 0, 0);
        model.rotation.y = 0;
        put.hidden = put.disabled = false;
        hint.textContent = TURN;
        width = 0; // the canvas goes back to its own size
      });
      now.addEventListener('select', () => {
        placed = !placed;
        hint.textContent = placed ? 'Ande em volta para ver de todos os lados. Toque para mudar de lugar.' : 'Aponte para a mesa ou o chão e toque para deixar ali.';
      });
      renderer.xr.setReferenceSpaceType('local');
      await renderer.xr.setSession(now);
      session = now;
      placed = false;
      box.classList.add('ar');
      put.hidden = true;
      hint.textContent = 'Aponte para a mesa ou o chão e toque para deixar ali.';
      // Without this the keepsake floats ahead, and a touch still leaves it in place.
      surface = await now.requestReferenceSpace('viewer').then((space) => now.requestHitTestSource?.({ space })).catch(() => undefined);
    } catch {
      await asked?.end().catch(() => {});
      put.hidden = put.disabled = false;
      hint.textContent = 'A câmera não abriu. Aqui você ainda pode girar e aproximar.';
    }
  }
  put.onclick = toTable;
  // In the camera, Back returns to the screen first, and only then to the shop. Its touch does not count as one on the table.
  back.onclick = () => { if (session) session.end(); else dialog.close(); };
  for (const button of [put, back]) button.addEventListener('beforexrselect', (e) => e.preventDefault());
  dialog.onclose = () => {
    session?.end().catch(() => {});
    renderer.setAnimationLoop(null);
    controls.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
  dialog.showModal();
  back.focus();
  navigator.xr?.isSessionSupported('immersive-ar').then((can) => { if (can) put.hidden = false; }, () => {});
}
