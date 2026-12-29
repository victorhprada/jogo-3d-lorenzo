import type { Skin } from '../skin.ts';

/** Fur singed by the sun: coal between the locks, embers that breathe in the mane, and light that seeps from the belly. */
export const skoll: Skin = {
  parts: ['brasa', 'carvao', 'creme', 'boca', 'garra', 'dente', 'sol'],
  code: /* glsl */`
float broad = fbm(p * 4.), mid = fbm(p * 19. + 7.);
if (is(k_sol)) {
  float cells = noise(p * 26.);
  paint *= mix(.7, 1.2, cells);
} else if (is(k_brasa) || is(k_carvao) || is(k_creme)) {
  float hair = noise(vec3(p.x * 85., p.y * 40. + p.z * 12., p.z * 26.)), strands = mix(.5, noise(vec3(p.x * 210., p.y * 90., p.z * 40.)), fine);
  paint *= mix(.55, 1.45, hair) * mix(.8, 1.2, strands) * mix(.75, 1.25, broad);
  if (is(k_brasa)) paint = mix(paint, vec3(.045, .02, .015) * shade, smoothstep(.52, .7, mid) * .6);
  rough = mix(.7, .95, hair);
  height = (hair * .7 + strands * .3) * .004;
} else {
  paint *= mix(.7, 1.25, mid);
}`,
};
