import type { Skin } from '../skin.ts';

/** White paint over iron plates near the head; the further down, the more the plates are scales. */
export const cobra: Skin = {
  parts: ['casco', 'fundo', 'madeira', 'bote'],
  code: /* glsl */`
float broad = fbm(p * 3. + 2.), mid = fbm(p * 17.);
if (is(k_casco)) {
  vec2 cell = vec2(atan(p.x, p.z) * 9. + length(p.xz) * 16., p.y * 30.);
  cell.x += step(1., mod(cell.y, 2.)) * .5;
  float scale = smoothstep(.66, .36, length(fract(cell) - vec2(.5, .35)));
  paint *= mix(.62, .84, mix(.75, scale, fine)) * mix(.93, 1.05, broad);
  paint = mix(paint, vec3(.95, .74, .45) * shade, smoothstep(.62, .85, mid) * .16);
  // The coil sits in the water up to here: the ship's bottom paint, with a red line.
  paint = mix(paint, vec3(.30, .02, .015) * shade, step(p.y, -.062));
  paint = mix(paint, vec3(.016, .035, .1) * shade * mix(.8, 1.1, scale), step(p.y, -.085));
  height = scale * .004 * fine;
} else if (is(k_madeira)) {
  paint *= mix(.7, 1.15, noise(vec3(p.x * 70., p.y * 9., p.z * 9.)));
} else {
  paint *= mix(.88, 1.06, broad);
}`,
};
