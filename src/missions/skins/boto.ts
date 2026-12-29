import type { Skin } from '../skin.ts';

/** Pressed linen with a pinstripe, damp up to the knees, and the wet, freckled hide of a river dolphin. */
export const boto: Skin = {
  parts: ['pele', 'terno', 'camisa', 'gravata', 'sapato', 'fita', 'cabelo', 'couro'],
  code: /* glsl */`
float broad = fbm(p * 5.), mid = fbm(p * 21. + 7.), grain = mix(.5, noise(p * 170.), fine);
if (is(k_terno)) {
  float weave = noise(vec3(p.x * 240., p.y * 50., p.z * 240.)) * fine, turn = atan(p.x, p.z + .0001) * 7.;
  float stripe = 1. - smoothstep(.03, .07, abs(fract(turn) - .5));
  paint *= mix(.9, 1.04, broad) * mix(.96, 1.03, weave);
  paint = mix(paint, vec3(.75, .42, .52) * shade, stripe * .22 * fine);
  height = weave * .0008 + (broad - .5) * .004;
} else if (is(k_camisa) || is(k_fita) || is(k_gravata)) {
  float sheen = noise(vec3(p.x * 30., p.y * 190., p.z * 30.));
  paint *= mix(.85, 1.15, sheen * .5 + broad * .5);
  // Small white waves on the bow tie.
  if (is(k_gravata)) paint = mix(paint, vec3(.75, .8, .9), smoothstep(.72, .8, noise(p * 75.)) * .7);
  rough = mix(.35, .6, sheen);
} else if (is(k_couro)) {
  float freckles = smoothstep(.64, .74, noise(p * 30.)), blotch = smoothstep(.5, .72, broad);
  paint = mix(paint, vec3(.42, .2, .3) * shade, blotch * .3);
  paint = mix(paint, vec3(.3, .13, .2) * shade, freckles * .3);
  float scratch = 1. - smoothstep(.0, .012, abs(noise(vec3(p.x * 9., p.y * 11., p.z * 3.) + 4.) - .5));
  paint = mix(paint, vec3(.9, .62, .66), scratch * .25);
  rough = mix(.12, .32, mid);
  height = (mid - .5) * .002;
} else if (is(k_cabelo)) {
  float hair = noise(vec3(p.x * 130., p.y * 20., p.z * 60.));
  paint *= mix(.6, 1.6, hair);
  rough = .3;
  height = hair * .0015;
} else if (is(k_pele)) {
  paint *= mix(.92, 1.06, mid);
  height = (grain - .5) * .0006;
} else {
  paint *= mix(.8, 1.2, mid);
}`,
};
