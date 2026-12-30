import type { Skin } from '../skin.ts';

/** Wool mended for centuries, sackcloth, and the skin of somebody who lives where the wind does. */
export const gryla: Skin = {
  parts: ['pele', 'cabelo', 'chifre', 'xale', 'vestido', 'avental', 'pano', 'remendo', 'madeira', 'papel'],
  code: /* glsl */`
float broad = fbm(p * 5. + 9.), mid = fbm(p * 26.);
if (is(k_pele)) {
  paint *= mix(.72, 1.14, broad);
  paint = mix(paint, vec3(.36, .42, .2) * shade, smoothstep(.62, .75, mid) * .5);
  height = mid * .003;
} else if (is(k_cabelo) || is(k_madeira)) {
  paint *= mix(.55, 1.15, noise(vec3(p.x * 80., p.y * 14., p.z * 80.)));
} else if (is(k_chifre)) {
  paint *= mix(.5, 1.1, smoothstep(-.4, .7, sin(length(p) * 70.)));
} else if (is(k_papel)) {
  paint *= mix(.72, .9, broad);
} else {
  // Coarse cloth, thread by thread, worn on the way down.
  float across = sin(p.y * 210.), along = sin((p.x + p.z * .7) * 210.), weave = across * along;
  paint *= mix(.62, 1.1, broad) * mix(1., .84 + .26 * weave, fine);
  if (is(k_xale)) paint = mix(paint, vec3(.82, .6, .3) * shade, smoothstep(.43, .47, abs(fract(p.y * 5. + sin(p.x * 14.) * .12) - .5)) * .7);
  height = weave * .0014 * fine + mid * .003;
}`,
};
