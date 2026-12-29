import type { Skin } from '../skin.ts';

/** Soft, dusty fur, as of somebody who sleeps under beds, and terry slippers. */
export const papao: Skin = {
  parts: ['pelo', 'claro', 'chifre', 'azul', 'laranja', 'urso'],
  code: /* glsl */`
float broad = fbm(p * 5.), mid = fbm(p * 20. + 7.);
if (is(k_pelo) || is(k_claro)) {
  float hair = noise(vec3(p.x * 80., p.y * 26., p.z * 80.)), strands = mix(.5, noise(vec3(p.x * 200., p.y * 60., p.z * 200.)), fine);
  paint *= mix(.6, 1.45, hair) * mix(.8, 1.2, strands) * mix(.75, 1.25, broad);
  // Rounds of a warmer purple, and dust from under the bed.
  if (is(k_pelo)) paint = mix(paint, paint * vec3(1.9, 1.1, 1.5), smoothstep(.6, .68, noise(p * 6.5 + 2.)) * .7);
  paint = mix(paint, vec3(.34, .31, .34) * shade, smoothstep(.55, .9, mid) * .16);
  rough = mix(.75, .98, hair);
  height = (hair * .7 + strands * .3) * .004;
} else if (is(k_chifre)) {
  paint = mix(paint, paint * vec3(.62, .45, .35), smoothstep(.35, .5, abs(fract(p.y * 24.) - .5)) * .7);
} else {
  float loops = noise(p * 120.);
  paint *= mix(.65, 1.2, mix(.5, loops, fine)) * mix(.85, 1.1, broad);
  height = loops * .003 * fine;
}`,
};
