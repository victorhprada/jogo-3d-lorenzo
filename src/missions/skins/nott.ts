import type { Skin } from '../skin.ts';

/** Cloth as deep as the sky, with a river of small stars across it, over a gown the colour of six in the morning. */
export const nott: Skin = {
  parts: ['pele', 'cabelo', 'manto', 'avesso', 'rosa', 'ouro', 'lilas'],
  code: /* glsl */`
float broad = fbm(p * 3. + 4.), mid = fbm(p * 20. + 1.);
if (is(k_manto) || is(k_avesso)) {
  float river = smoothstep(.3, .0, abs(p.x * .6 + p.y - 1. + (broad - .5) * .7));
  float grain = smoothstep(.8, .9, noise(p * 120.));
  paint *= mix(.7, 1.3, broad);
  paint = mix(paint, vec3(.24, .2, .62) * shade, river * .55);
  paint += vec3(.8, .85, 1.) * grain * (.12 + river * .6) * fine;
} else if (is(k_cabelo)) {
  float hair = noise(vec3(p.x * 70., p.y * 14., p.z * 60.));
  paint *= mix(.7, 1.9, hair);
  height = hair * .003;
} else if (is(k_pele)) {
  paint *= mix(.9, 1.08, broad);
} else {
  float thread = noise(vec3(atan(p.x, p.z + .001) * 60., p.y * 5., 1.));
  paint *= mix(.85, 1.1, thread) * mix(.88, 1.1, broad);
}`,
};
