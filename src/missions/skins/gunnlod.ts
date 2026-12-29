import type { Skin } from '../skin.ts';

/** A dress kept clean for a visit that never came: heavy weave, small embroidered crosses, and hair like poured honey. */
export const gunnlod: Skin = {
  parts: ['pele', 'cabelo', 'mecha', 'mel', 'claro', 'bordado', 'xale', 'ouro'],
  code: /* glsl */`
float broad = fbm(p * 5. + 2.), mid = fbm(p * 24. + 1.);
if (is(k_mel) || is(k_claro)) {
  float weave = .5 + .5 * sin(p.y * 240.) * sin(atan(p.x, p.z + .001) * 90.);
  paint *= mix(.72, 1.15, broad) * mix(1., mix(.88, 1.07, weave), fine);
  height = weave * .0015 * fine;
} else if (is(k_bordado)) {
  float a = atan(p.x, p.z + .001) * 14.;
  float cross_ = smoothstep(.36, .2, abs(fract(a) - .5) + abs(fract(p.y * 15.) - .5));
  paint = mix(paint, vec3(.9, .68, .28) * shade, cross_ * .8);
} else if (is(k_cabelo) || is(k_mecha)) {
  float hair = noise(vec3(p.x * 70., p.y * 14., p.z * 70.));
  paint *= mix(.62, 1.18, hair);
  height = hair * .003;
} else if (is(k_xale)) {
  float knot = smoothstep(.5, .1, abs(fract(p.y * 40. + p.x * 12.) - .5));
  paint *= mix(.65, 1.15, knot) * mix(.85, 1.1, broad);
  height = knot * .003 * fine;
} else if (is(k_pele)) {
  paint *= mix(.93, 1.05, broad);
} else {
  paint *= mix(.75, 1.15, mid);
}`,
};
