import type { Skin } from '../skin.ts';

/** Light in the shape of a boy: streaks that run back, brighter on the edges. The kit is plain cloth. */
export const hugi: Skin = {
  parts: ['luz', 'cabelo', 'clarao', 'camisa', 'calcao', 'faixa', 'tenis'],
  code: /* glsl */`
float broad = fbm(p * 6.), mid = fbm(p * 30. + 1.);
if (is(k_luz)) {
  float streak = noise(vec3(p.x * 34., p.y * 5., p.z * 34.));
  float hot = smoothstep(.58, .8, streak);
  paint = mix(paint * mix(.6, 1.1, streak), vec3(.55, .9, 1.), hot * .55);
  skinGlow += vec3(.05, .28, .55) * hot * fine;
} else if (is(k_camisa) || is(k_calcao) || is(k_faixa)) {
  float crease = 1. - smoothstep(.0, .07, abs(fbm(p * 11. + 5.) - .5));
  paint *= mix(.9, 1.04, broad) * (1. - crease * .14) * mix(.96, 1.03, noise(p * 160.));
  height = -crease * .0025;
} else {
  paint *= mix(.85, 1.1, mid);
}`,
};
