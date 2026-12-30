import type { Skin } from '../skin.ts';

/** Everything on her is knitted by hand, and her face has seen every winter. */
export const elli: Skin = {
  parts: ['pele', 'cabelo', 'lilas', 'xale', 'saia', 'couro', 'bota', 'madeira', 'ouro'],
  code: /* glsl */`
float broad = fbm(p * 5.), mid = fbm(p * 24. + 2.);
if (is(k_lilas) || is(k_xale)) {
  float a = atan(p.x, p.z + .001) * 11.;
  float knot = smoothstep(.5, .1, abs(fract(p.y * 42. + abs(fract(a) - .5) * 1.2) - .5));
  paint *= mix(.65, 1.15, knot * mix(.5, 1., fine)) * mix(.85, 1.12, broad);
  height = knot * .004 * fine;
} else if (is(k_pele)) {
  float wrinkle = 1. - smoothstep(.0, .05, abs(noise(vec3(p.x * 14., p.y * 60., p.z * 14.)) - .5));
  paint *= mix(.9, 1.06, broad) * (1. - wrinkle * .1 * fine);
  height = -wrinkle * .0012 * fine;
} else if (is(k_cabelo)) {
  float hair = noise(vec3(p.x * 70., p.y * 16., p.z * 70.));
  paint *= mix(.72, 1.1, hair);
  height = hair * .003;
} else if (is(k_ouro)) {
  paint *= mix(.7, 1.15, mid);
  rough += (1. - mid) * .25;
} else {
  paint *= mix(.72, 1.2, mid);
}`,
};
