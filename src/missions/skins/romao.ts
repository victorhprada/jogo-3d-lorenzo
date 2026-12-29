import type { Skin } from '../skin.ts';

/** Two boys who live outdoors: dust on the feet and the knees, wool, cotton that has been washed too often. The Saci shares it. */
export const romao: Skin = {
  parts: ['pele', 'cabelo', 'gorro', 'dobra', 'camisa', 'calca', 'pau'],
  code: /* glsl */`
float broad = fbm(p * 5. + 4.), mid = fbm(p * 30. + 9.);
if (is(k_pele)) {
  paint *= mix(.9, 1.07, broad);
  paint = mix(paint, vec3(.42, .27, .16) * shade, smoothstep(.2, .02, p.y) * .45 * mid);
  paint += vec3(.05, .03, .02) * edge;
} else if (is(k_gorro) || is(k_dobra)) {
  float knit = .5 + .5 * sin(p.y * 210. + sin(atan(p.x, p.z + .001) * 34.) * 1.6);
  paint *= mix(.72, 1.14, mix(broad, knit, .55 * fine));
  height = knit * .0016 * fine;
} else if (is(k_camisa)) {
  paint *= mix(.84, 1.06, broad);
  float band = smoothstep(.42, .5, abs(fract(p.y * 9.) - .5));
  paint = mix(paint, paint * vec3(.86, .8, .72), band * .6);
  paint = mix(paint, vec3(.45, .33, .2) * shade, smoothstep(.62, .8, broad) * .3);
} else if (is(k_calca)) {
  paint *= mix(.72, 1.1, mid) * mix(1., .8, smoothstep(.55, .75, broad));
} else if (is(k_cabelo)) {
  paint *= mix(.65, 1.4, noise(p * 80.));
} else if (is(k_pau)) {
  paint *= mix(.6, 1.2, noise(vec3(p.x * 40., p.y * 12., p.z * 40.)));
} else {
  paint *= mix(.86, 1.06, mid);
}`,
};
