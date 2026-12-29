import type { Skin } from '../skin.ts';

/** Skin with gold dust on it, a gown of beaten gold with a woven pattern, and clean fire. */
export const mae: Skin = {
  parts: ['pele', 'vestido', 'dobra', 'ouro'],
  code: /* glsl */`
float broad = fbm(p * 4. + 5.), mid = fbm(p * 26. + 2.);
if (is(k_pele)) {
  float dust = step(.8, noise(p * 210.));
  paint *= mix(.84, 1.14, broad);
  paint = mix(paint, vec3(1., .74, .26) * shade, dust * .7);
  rough = mix(rough, .2, dust);
} else if (is(k_vestido) || is(k_dobra)) {
  vec2 q = vec2(atan(p.x, p.z + .0001) * 7.64, p.y * 15.);
  vec2 cell = abs(fract(q) - .5);
  float weave = smoothstep(.5, .42, cell.x + cell.y) * smoothstep(.2, .27, cell.x + cell.y);
  paint = mix(paint * .62, paint * 1.35, broad);
  paint = mix(paint, vec3(1., .88, .5) * shade, weave * .6);
  rough = mix(.45, .2, weave);
  height = weave * .003;
} else if (is(k_ouro)) {
  rough = mix(.1, .34, mid);
  paint *= mix(.74, 1.12, mid);
}`,
};
