import type { Skin } from '../skin.ts';

/** Leaves with veins, skin with a bit of earth on it. */
export const curupira: Skin = {
  parts: ['pele', 'folha', 'broto', 'seca', 'galho', 'noz', 'urucum'],
  code: /* glsl */`
float broad = fbm(p * 5.), mid = fbm(p * 24. + 2.);
if (is(k_folha) || is(k_broto) || is(k_seca)) {
  float vein = smoothstep(.08, .0, abs(fract((p.y + abs(p.x)) * 22.) - .5));
  paint *= mix(.55, 1.35, broad) * mix(.85, 1.15, mid) * (1. + vein * .3 * fine);
  height = -vein * .0015 * fine;
} else if (is(k_pele)) {
  paint *= mix(.88, 1.08, broad);
  paint = mix(paint, vec3(.16, .09, .04), smoothstep(.6, .78, mid) * .35);
} else {
  paint *= mix(.65, 1.25, mid);
}`,
};
