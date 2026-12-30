import type { Skin } from '../skin.ts';

/** Striped flannel worn thin, and velvet flattened where he has been sitting for three hundred winters. */
export const leppa: Skin = {
  parts: ['pijama', 'pele', 'pelo', 'gorro', 'pantufa', 'sofa', 'almofada', 'almofadb', 'saco', 'batata', 'madeira'],
  code: /* glsl */`
float broad = fbm(p * 4. + 7.), mid = fbm(p * 22.);
if (is(k_pijama)) {
  float line = abs(fract(p.x * 9.) - .5);
  paint = mix(paint, vec3(.86, .9, .95) * shade, smoothstep(.2, .25, line));
  paint = mix(paint, vec3(.12, .2, .5) * shade, smoothstep(.045, .02, line) * .8);
  paint *= mix(.8, 1.08, broad);
  height = mid * .003;
} else if (is(k_pele)) {
  paint *= mix(.86, 1.08, broad);
} else if (is(k_pelo)) {
  float hair = noise(vec3(p.x * 80., p.y * 12., p.z * 80.));
  paint *= mix(.55, 1.25, hair);
  height = hair * .004;
} else if (is(k_sofa) || is(k_almofada) || is(k_almofadb)) {
  // Velvet: light where it was brushed one way, dark the other; a few flowers left.
  paint *= mix(.62, 1.2, fbm(p * 7.)) * mix(.9, 1.08, noise(p * 160.) * fine);
  vec2 cell = fract(vec2(p.x + p.z * .6, p.y + p.z * .4) * 5.) - .5;
  paint = mix(paint, vec3(.8, .62, .3) * shade, smoothstep(.13, .1, length(cell) * (1. + .35 * sin(atan(cell.y, cell.x) * 5.))) * smoothstep(.35, .6, broad) * (is(k_sofa) ? .75 : .3));
  height = mid * .003;
} else if (is(k_madeira)) {
  paint *= mix(.65, 1.15, noise(vec3(p.x * 60., p.y * 60., p.z * 5.)));
} else {
  paint *= mix(.72, 1.12, noise(p * 55.));
}`,
};
