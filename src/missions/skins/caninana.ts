import type { Skin } from '../skin.ts';

/** The caninana's own coat: warm yellow, with black bands that lean and break, over small shiny scales. */
export const caninana: Skin = {
  parts: ['pele', 'cabelo', 'escama', 'ventre', 'blusa', 'pano'],
  code: /* glsl */`
float broad = fbm(p * 4. + 7.), mid = fbm(p * 19.);
if (is(k_escama)) {
  float along = p.y > -.72 ? p.y * 6.5 + abs(p.x) * 3. : atan(p.x, p.z) * 3.3 + p.y * 2.;
  float wave = abs(fract(along + (broad - .5) * .5) - .5);
  float band = smoothstep(.21, .17, wave + (mid - .5) * .1);
  vec2 cell = vec2(atan(p.x, p.z) * 14. + p.x * 20., p.y * 46. + p.z * 24.);
  cell.x += step(1., mod(cell.y, 2.)) * .5;
  float scale = smoothstep(.62, .3, length(fract(cell) - .5));
  paint = mix(paint, vec3(.045, .035, .05), band);
  paint *= mix(.7, 1.12, mix(.6, scale, fine));
  height = scale * .003 * fine;
} else if (is(k_ventre)) {
  float plate = smoothstep(.0, .12, abs(fract(p.y * 20.) - .5));
  paint *= mix(.72, 1.04, plate);
  height = plate * .003;
} else if (is(k_cabelo)) {
  paint *= mix(.55, 1.6, noise(vec3(p.x * 70., p.y * 20., p.z * 70.)));
} else if (is(k_blusa)) {
  paint *= mix(.84, 1.08, noise(vec3(p.x * 80., p.y * 80., p.z * 20.))) * mix(.88, 1.08, broad);
} else {
  paint *= mix(.92, 1.06, broad);
}`,
};
