import type { Skin } from '../skin.ts';

/** Leaves with their veins, hair that shines like water at night, and clay that keeps the marks of the fingers. */
export const fulo: Skin = {
  parts: ['pele', 'cabelo', 'mecha', 'folha', 'broto', 'escura', 'corda'],
  code: /* glsl */`
float broad = fbm(p * 5. + 2.), mid = fbm(p * 26. + 7.);
if (is(k_cabelo) || is(k_mecha)) {
  float hair = noise(vec3(p.x * 90., p.y * 7., p.z * 90.));
  paint = paint * mix(.7, 1.5, hair) + vec3(.05, .06, .09) * edge * hair;
  rough = mix(.28, .6, hair);
  height = hair * .002;
} else if (is(k_folha) || is(k_broto) || is(k_escura)) {
  float vein = 1. - smoothstep(.0, .09, abs(fract(p.y * 24. + abs(p.x + p.z) * 9.) - .5));
  paint *= mix(.62, 1.25, broad);
  paint = mix(paint, paint * 1.5 + vec3(.05, .06, .0), vein * .35 * fine);
  paint = mix(paint, vec3(.62, .5, .16) * shade, smoothstep(.62, .78, mid) * .35);
} else if (is(k_pele)) {
  paint *= mix(.88, 1.08, broad);
} else {
  float twist = .5 + .5 * sin(p.y * 160. + atan(p.x, p.z + .001) * 9.);
  paint *= mix(.7, 1.15, mix(mid, twist, .5));
}`,
};
