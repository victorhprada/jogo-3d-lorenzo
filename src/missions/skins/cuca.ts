import type { Skin } from '../skin.ts';

/** Old scales with a little moss, flannel washed a thousand times, and a quilt sewn by hand. */
export const cuca: Skin = {
  parts: ['pele', 'barriga', 'camisola', 'touca', 'colcha', 'retalho', 'retalho2', 'lencol', 'madeira', 'nuvem', 'pantufa'],
  code: /* glsl */`
float broad = fbm(p * 5.), mid = fbm(p * 22. + 3.);
if (is(k_pele) || is(k_barriga)) {
  float cells = noise(p * 46.), seams = smoothstep(.0, .09, abs(noise(p * 34. + 9.) - .5));
  paint *= mix(.7, 1.25, cells) * mix(.55, 1., seams) * mix(.8, 1.2, broad);
  if (is(k_pele)) paint = mix(paint, vec3(.24, .2, .34) * shade, smoothstep(.5, .72, broad) * .55);
  height = (cells * .5 + seams) * .003;
} else if (is(k_nuvem)) {
  paint *= mix(.85, 1.12, broad);
} else if (is(k_madeira)) {
  float grain = noise(vec3(p.x * 9., p.y * 70., p.z * 60.));
  paint *= mix(.65, 1.25, grain);
  height = grain * .002;
} else {
  float weave = noise(p * vec3(130., 130., 130.)), folds = noise(vec3(p.x * 16., p.y * 3., p.z * 16.));
  paint *= mix(.85, 1.1, mix(.5, weave, fine)) * mix(.82, 1.12, folds);
  if (is(k_camisola)) paint = mix(paint, vec3(.9, .85, 1.) * shade, smoothstep(.62, .66, noise(p * 15. + 4.)) * .55); // little faded dots
  height = (folds * .8 + weave * .2 * fine) * .004;
}`,
};
