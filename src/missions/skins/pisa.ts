import type { Skin } from '../skin.ts';

/** Flannel in stripes, and wood with the marks of a hundred roofs. */
export const pisa: Skin = {
  parts: ['pele', 'cabelo', 'pijama', 'claro', 'mascara', 'madeira'],
  code: /* glsl */`
float broad = fbm(p * 5. + 7.), mid = fbm(p * 28. + 3.);
if (is(k_pijama)) {
  vec2 c = abs(p.x) > .19 && p.y > .87 ? vec2(sign(p.x) * mix(.385, .22, smoothstep(.9, 1.42, p.y)), .015) : vec2(0.); // the sleeves have their own
  float stripe = smoothstep(.46, .54, abs(fract(atan(p.x - c.x, p.z - c.y + .0001) * 2.55) - .5) * 2.);
  paint = mix(paint, vec3(.86, .93, .9) * shade, stripe * .85);
  paint *= mix(.78, 1.08, broad) * mix(1., mix(.9, 1.06, mid), fine);
} else if (is(k_madeira)) {
  float grain = noise(vec3(p.x * 60., p.y * 90., p.z * 7.));
  paint *= mix(.55, 1.2, grain);
  height = grain * .0015;
} else if (is(k_cabelo)) {
  paint *= mix(.6, 1.2, noise(vec3(p.x * 70., p.y * 14., p.z * 70.)));
} else if (is(k_pele)) {
  float wrinkle = 1. - smoothstep(.0, .06, abs(noise(vec3(p.x * 11., p.y * 50., p.z * 11.)) - .5));
  paint *= mix(.9, 1.06, broad) * (1. - wrinkle * .12 * fine);
} else {
  paint *= mix(.8, 1.1, mid);
}`,
};
