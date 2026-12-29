import type { Skin } from '../skin.ts';

/** A gown made of water: currents that cross, and foam that never quite settles. */
export const ran: Skin = {
  parts: ['pele', 'cabelo', 'mecha', 'mar', 'onda', 'espuma', 'corda', 'boia'],
  code: /* glsl */`
float broad = fbm(p * 5. + 2.), mid = fbm(p * 24. + 1.);
if (is(k_mar) || is(k_onda)) {
  float a = atan(p.x, p.z + .001);
  float wave = noise(vec3(a * 3., p.y * 16. + sin(a * 5.) * .8, 2.));
  float crest = smoothstep(.08, .0, abs(wave - .5));
  paint *= mix(.62, 1.25, broad);
  paint = mix(paint, vec3(.72, .95, .95) * shade, crest * .5 * fine);
  height = crest * .002 * fine;
} else if (is(k_espuma)) {
  float bubble = noise(p * 60.);
  paint *= mix(.86, 1.04, bubble) * mix(.92, 1.03, broad);
  height = bubble * .003 * fine;
} else if (is(k_cabelo) || is(k_mecha)) {
  float hair = noise(vec3(p.x * 70., p.y * 14., p.z * 70.));
  paint *= mix(.6, 1.25, hair);
  height = hair * .003;
} else if (is(k_corda)) {
  float twist = .5 + .5 * sin((p.x + p.y + p.z) * 330.);
  paint *= mix(.72, 1.08, mix(.5, twist, fine)) * mix(.85, 1.08, mid);
} else if (is(k_pele)) {
  float scale = smoothstep(.55, .1, length(fract(vec2(atan(p.x, p.z + .001) * 9., p.y * 34.)) - .5));
  paint *= mix(.92, 1.05, broad) * mix(1., mix(.93, 1.04, scale), fine);
} else {
  paint *= mix(.78, 1.1, mid);
}`,
};
