import type { Skin } from '../skin.ts';

/** Dots on the scarf, flowers on the skirt, barred feathers and a kind face with many years in it. */
export const matinta: Skin = {
  parts: ['pele', 'blusa', 'saia', 'avental', 'lenco', 'xale', 'clara', 'cabelo'],
  code: /* glsl */`
float broad = fbm(p * 5.), mid = fbm(p * 21. + 7.), grain = mix(.5, noise(p * 170.), fine);
if (is(k_xale) || is(k_clara)) {
  float barb = noise(vec3(p.x * 30., (p.y + abs(p.x) * .4) * 130., p.z * 30.));
  paint *= mix(.76, 1.2, mix(.5, barb, fine)) * mix(.8, 1.2, broad);
  float bar = smoothstep(.52, .64, noise(vec3(p.x * 4., p.y * 17., p.z * 4.)));
  paint = mix(paint, is(k_xale) ? paint * vec3(.42, .38, .36) : paint * vec3(.72, .55, .4), bar * .7);
  // Pale drops, as on a barn owl.
  if (is(k_xale)) paint = mix(paint, vec3(.8, .68, .48) * shade, smoothstep(.72, .78, noise(p * 44. + 3.)) * .55);
  rough = mix(.6, .9, barb);
  height = (barb - .5) * .003 * fine;
} else if (is(k_lenco)) {
  float around = atan(p.x, p.z + .0001) * 3.4;
  vec2 cell = vec2(around, p.y * 13.);
  cell.x += step(1., mod(cell.y, 2.)) * .5;
  float dot_ = 1. - smoothstep(.2, .27, length(fract(cell) - .5));
  paint *= mix(.85, 1.12, broad);
  paint = mix(paint, vec3(.95, .9, .78) * shade, dot_ * .85);
  height = (grain - .5) * .001;
} else if (is(k_saia)) {
  float turn = atan(p.x, p.z + .0001) * 3.2;
  vec2 cell = vec2(turn, p.y * 7.);
  cell.x += step(1., mod(cell.y, 2.)) * .5;
  vec2 q = fract(cell) - .5;
  float petal = length(q) - .2 - .07 * cos(atan(q.y, q.x) * 5.);
  paint *= mix(.75, 1.2, broad);
  paint = mix(paint, vec3(.95, .55, .25) * shade, (1. - smoothstep(-.02, .03, petal)) * .8);
  paint = mix(paint, vec3(1., .85, .4) * shade, (1. - smoothstep(.06, .09, length(q))) * .9);
  height = (mid - .5) * .003;
} else if (is(k_blusa) || is(k_avental)) {
  float weave = noise(vec3(p.x * 210., p.y * 210., p.z * 210.)) * fine;
  paint *= mix(.85, 1.06, broad) * mix(.95, 1.03, weave);
  // Coffee, on every apron that has seen a kitchen.
  if (is(k_avental)) paint = mix(paint, vec3(.36, .2, .1) * shade, smoothstep(.66, .74, broad + mid * .15) * .45);
  height = weave * .0008;
} else if (is(k_pele)) {
  float wrinkle = 1. - smoothstep(.0, .05, abs(noise(vec3(p.x * 14., p.y * 55., p.z * 14.)) - .5));
  paint *= mix(.88, 1.08, mid) * (1. - wrinkle * .07 * fine);
  height = -wrinkle * .0003 * fine;
} else if (is(k_cabelo)) {
  float hair = noise(vec3(p.x * 140., p.y * 24., p.z * 80.));
  paint *= mix(.65, 1.15, hair);
  height = hair * .0012;
}`,
};
