import type { Skin } from '../skin.ts';

/** Striped flannel, knitted wool and a beard that has not seen a comb this century. */
export const skrymir: Skin = {
  parts: ['pele', 'barba', 'pijama', 'punho', 'gorro', 'luva', 'la', 'madeira', 'pantufa', 'pompom'],
  code: /* glsl */`
float broad = fbm(p * 4.), mid = fbm(p * 21. + 3.);
if (is(k_pijama)) {
  float stripe = smoothstep(.2, .24, abs(fract(atan(p.x, p.z + .001) * 2.86) - .5));
  paint = mix(paint, vec3(.93, .93, .88) * shade, stripe * .85);
  float crease = 1. - smoothstep(.0, .06, abs(fbm(p * 7. + 1.) - .5));
  paint *= mix(.84, 1.06, broad) * (1. - crease * .18);
  height = -crease * .004;
} else if (is(k_luva) || is(k_gorro) || is(k_la)) {
  // Knitted: rows of little v's.
  vec2 stitch = vec2(atan(p.x, p.z + .001) * 9., p.y * 34. + abs(fract(atan(p.x, p.z + .001) * 9.) - .5) * 1.2);
  float knot = smoothstep(.5, .1, abs(fract(stitch.y) - .5));
  paint *= mix(.62, 1.15, knot * mix(.5, 1., fine)) * mix(.8, 1.15, broad);
  height = knot * .005 * fine;
} else if (is(k_barba)) {
  float hair = noise(vec3(p.x * 90., p.y * 12., p.z * 90.));
  paint *= mix(.5, 1.4, hair) * mix(.8, 1.2, broad);
  height = hair * .004;
} else if (is(k_madeira)) {
  paint *= mix(.55, 1.3, noise(vec3(p.x * 50., p.y * 6., p.z * 50.)));
} else if (is(k_pele)) {
  paint *= mix(.9, 1.07, broad);
  paint = mix(paint, vec3(.7, .22, .16) * shade, smoothstep(.6, .8, broad) * .2);
} else {
  float fluff = noise(p * 90.);
  paint *= mix(.7, 1.15, fluff);
  height = fluff * .003;
}`,
};
