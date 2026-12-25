import { depth, picture, type Scene } from './scenes.ts';

/** Draws the cover outside the page's thread, so it keeps moving while the city is being built. */
export type CoverMessage =
  | { canvas: OffscreenCanvas; scenes: Scene[]; large: boolean }
  | { width: number; height: number }
  | { x: number; y: number };

const STAY = 9; // s each picture is on screen, counting the fade
const FADE = 1.6; // s
const SLOW = 1 / 40; // s a frame may take, on average, before fewer pixels are drawn

const VERTEX = `#version 300 es
in vec2 corner; out vec2 at;
void main() { at = corner * 0.5 + 0.5; gl_Position = vec4(corner, 0, 1); }`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 at; out vec4 color;
uniform sampler2D art[2], deep[2];
uniform float focus[2], age[2];
uniform float fade, time, aspect;
uniform vec2 pointer;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}

/** Sparks drifting up, a different speed and size in each layer. */
float sparks(vec2 p) {
  float sum = 0.0;
  for (float layer = 0.0; layer < 3.0; layer++) {
    vec2 q = p * (5.0 + layer * 4.0) + vec2(sin(time * 0.3 + layer * 2.0) * 0.4, -time * (0.9 - layer * 0.18));
    vec2 cell = floor(q);
    float r = hash(cell + layer * 17.0);
    vec2 spot = 0.5 + 0.3 * vec2(sin(time * (0.5 + r) + r * 40.0), cos(r * 90.0));
    float glow = smoothstep(0.085, 0.0, length(fract(q) - spot));
    sum += glow * glow * step(0.72, r) * (0.55 + 0.45 * sin(time * (1.0 + r * 2.0) + r * 60.0));
  }
  return sum;
}

vec3 scene(sampler2D picture, sampler2D depths, float middle, float seconds) {
  // Fills the screen, as object-fit: cover, but keeps the hero in sight and never leaves the picture.
  float ratio = aspect / (16.0 / 9.0);
  vec2 span = ratio > 1.0 ? vec2(1, 1.0 / ratio) : vec2(ratio, 1);
  span *= 0.95;
  vec2 centre = clamp(vec2(middle, 0.6), span * 0.5 + 0.02, 0.98 - span * 0.5);
  vec2 uv = centre + (at - 0.5) * span;

  // The camera moves in and sways: what is near moves more than what is far. Three steps settle the hero's outline.
  vec2 sway = pointer * vec2(0.012, 0.008) + vec2(sin(time * 0.45), cos(time * 0.36) * 0.5) * 0.006;
  float push = 0.012 + 0.05 * seconds / ${STAY.toFixed(1)};
  vec2 p = uv;
  for (int i = 0; i < 3; i++) {
    float near = texture(depths, p).r;
    p = uv - (uv - centre) * push * (0.25 + near) - sway * (near - 0.35);
  }
  float near = texture(depths, p).r;
  vec3 c = texture(picture, p).rgb;

  // Lightning, the reactor and the fire are found by their colour. Changes stay smooth: nothing strobes.
  float bright = smoothstep(0.35, 0.9, max(c.r, max(c.g, c.b)));
  float violet = bright * smoothstep(0.08, 0.35, min(c.r, c.b) - c.g);
  float blue = bright * smoothstep(0.12, 0.45, c.b - c.r);
  float warm = bright * smoothstep(0.15, 0.5, c.r - c.b);
  c *= 1.0 + violet * (noise(vec2(time * 2.2, p.x * 5.0 + p.y * 3.0)) * 1.3 - 0.5);
  c *= 1.0 + blue * (0.28 + 0.28 * sin(time * 2.0));
  c *= 1.0 + warm * (noise(p * 9.0 + vec2(time * 0.6, -time * 1.1)) * 0.4 - 0.2);

  // Light around, taken from the picture itself: it tints the sparks and the distant flash.
  vec3 light = textureLod(picture, p, log2(float(textureSize(picture, 0).x) / 12.0)).rgb;
  light /= max(0.25, max(light.r, max(light.g, light.b)));
  float beat = fract(time / 7.0) * 7.0;
  float flash = smoothstep(0.0, 0.18, beat) * exp(-beat * 1.7);
  c += c * light * flash * (1.0 - near) * 0.7;
  c += (light + 0.25) * sparks(vec2(at.x * aspect, at.y) - sway * 3.0) * 0.9;
  return c;
}

void main() {
  vec3 c = scene(art[0], deep[0], focus[0], age[0]);
  if (fade > 0.0) c = mix(c, scene(art[1], deep[1], focus[1], age[1]), fade);
  color = vec4(c, 1);
}`;

interface Shot { art: WebGLTexture; deep: WebGLTexture; focus: number; since: number }
let gl: WebGL2RenderingContext;
let uniforms: Record<string, WebGLUniformLocation | null>;
let scenes: Scene[] = [];
let large = false;
const pointer = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
let size = { width: 1, height: 1 };

async function load(url: string, unit: number) {
  const reply = await fetch(url);
  if (!reply.ok) throw new Error(`${url}: ${reply.status}`);
  const image = await createImageBitmap(await reply.blob(), { imageOrientation: 'flipY' });
  const texture = gl.createTexture()!;
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  image.close();
  return texture;
}
async function open(scene: Scene): Promise<Shot> {
  // Unit 4 is only for uploads.
  const [art, deep] = await Promise.all([load(picture(scene.name, large), 4), load(depth(scene.name), 4)]);
  return { art, deep, focus: scene.focus, since: 0 };
}

function prepare(canvas: OffscreenCanvas) {
  const context = canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (!context) throw new Error('no WebGL2');
  gl = context;
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'cover shader');
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'corner'), 2, gl.FLOAT, false, 0, 0);
  uniforms = Object.fromEntries(['art', 'deep', 'focus', 'age', 'fade', 'time', 'aspect', 'pointer'].map((name) => [name, gl.getUniformLocation(program, name)]));
  gl.uniform1iv(uniforms.art, [0, 1]);
  gl.uniform1iv(uniforms.deep, [2, 3]);
}

async function run(canvas: OffscreenCanvas) {
  prepare(canvas);
  let now = performance.now() / 1000, index = 0;
  let detail = 1, frames = 0, spent = 0;
  let shot = await open(scenes[0]), next: Shot | null = null, waiting = false;
  shot.since = now = performance.now() / 1000;

  function draw() {
    requestAnimationFrame(draw);
    if (!size.width || !size.height) return; // hidden
    const before = now;
    now = performance.now() / 1000;
    // The next picture is fetched while this one shows; if it is late or missing, this one stays.
    if (!next && !waiting && scenes.length > 1) {
      waiting = true;
      index = (index + 1) % scenes.length;
      open(scenes[index]).then((loaded) => { next = loaded; }, () => {}).finally(() => { waiting = false; });
    }
    if (next && !next.since && now - shot.since > STAY - FADE) next.since = now;
    let fade = next?.since ? (now - next.since) / FADE : 0;
    if (next && fade >= 1) {
      gl.deleteTexture(shot.art);
      gl.deleteTexture(shot.deep);
      shot = next;
      next = null;
      fade = 0;
    }
    const ease = 1 - Math.exp(-3 * (now - before));
    eased.x += (pointer.x - eased.x) * ease;
    eased.y += (pointer.y - eased.y) * ease;
    // A picture being uploaded, or a tab left behind, makes one long frame that says nothing about the machine.
    if (now - before < 0.25) { frames++; spent += now - before; }
    if (frames === 45) {
      if (spent / frames > SLOW) detail = Math.max(0.4, detail * 0.75);
      frames = spent = 0;
    }
    const width = Math.round(size.width * detail), height = Math.round(size.height * detail);
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
    gl.viewport(0, 0, canvas.width, canvas.height);
    const other = next?.since ? next : shot;
    [shot.art, other.art, shot.deep, other.deep].forEach((texture, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
    });
    gl.uniform1fv(uniforms.focus, [shot.focus, other.focus]);
    // Past its time a picture stops moving in, so it never shows its edge.
    gl.uniform1fv(uniforms.age, [shot, other].map((s) => Math.min(now - s.since, STAY)));
    gl.uniform1f(uniforms.fade, fade * fade * (3 - 2 * fade));
    gl.uniform1f(uniforms.time, now % 7000);
    gl.uniform1f(uniforms.aspect, canvas.width / canvas.height);
    gl.uniform2f(uniforms.pointer, eased.x, eased.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  draw();
  postMessage('ready');
}

addEventListener('message', ({ data }: MessageEvent<CoverMessage>) => {
  if ('canvas' in data) {
    scenes = data.scenes;
    large = data.large;
    run(data.canvas).catch((error) => { console.warn('cover:', error); postMessage('failed'); });
  } else if ('width' in data) size = data;
  else Object.assign(pointer, data);
});
