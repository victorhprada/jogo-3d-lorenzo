import type { Skin } from '../skin.ts';

/** Coarse fur, a shirt that was ironed once, and good old leather. */
export const lobisomem: Skin = {
  parts: ['pelo', 'claro', 'camisa', 'calca', 'gravata', 'maleta', 'latao', 'garra'],
  code: /* glsl */`
float broad = fbm(p * 4.), mid = fbm(p * 19. + 7.);
if (is(k_pelo) || is(k_claro)) {
  float hair = noise(vec3(p.x * 80., p.y * 16., p.z * 80.));
  paint *= mix(.45, 1.4, hair) * mix(.75, 1.2, broad);
  height = hair * .005;
} else if (is(k_camisa)) {
  float crease = 1. - smoothstep(.0, .06, abs(fbm(p * 8. + 3.) - .5));
  paint *= mix(.86, 1.05, mid) * (1. - crease * .22);
  paint = mix(paint, vec3(.34, .24, .13), smoothstep(.58, .75, broad) * .4);
  height = -crease * .003;
} else if (is(k_calca)) {
  // Pinstripes.
  float line = smoothstep(.12, .04, abs(fract(atan(p.x - sign(p.x) * .15, p.z) * 4.) - .5));
  paint *= mix(.7, 1.2, broad);
  paint = mix(paint, vec3(.5, .55, .62) * shade, line * .35 * fine);
} else if (is(k_gravata)) {
  float stripe = smoothstep(.4, .5, abs(fract((p.x + p.y) * 13.) - .5) * 2. * .9);
  paint = mix(paint, vec3(.95, .75, .2) * shade, stripe * .5 * fine);
} else if (is(k_maleta)) {
  float worn = smoothstep(.5, .72, mid);
  paint = mix(paint * mix(.7, 1.15, broad), vec3(.62, .4, .22) * shade, max(worn * .5, edge * .5));
  rough = mix(.45, .8, worn);
  height = noise(p * 160.) * .0012 * fine;
} else {
  paint *= mix(.65, 1.25, mid);
}`,
};
