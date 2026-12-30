import type { Skin } from '../skin.ts';

/** Thick old wool, patched and never brushed, with snow on the hem. */
export const treze: Skin = {
  parts: ['casaco', 'gola', 'pele', 'pelo', 'vermelho', 'verde', 'azul', 'amarelo', 'chapeu'],
  code: /* glsl */`
float broad = fbm(p * 4. + 3.), mid = fbm(p * 23.);
if (is(k_casaco)) {
  float weave = sin(p.x * 170. + p.y * 170.) * sin(p.y * 170. - p.x * 170.);
  paint *= mix(.72, 1.18, broad) * mix(1., .82 + .3 * weave, fine * .6);
  // Two sets of threads crossing: the coat was a blanket once.
  vec2 check = abs(fract(vec2(atan(p.x, p.z) * 1.6, p.y * 4.5)) - .5);
  paint = mix(paint, vec3(.42, .17, .07) * shade, smoothstep(.43, .46, max(check.x, check.y)) * .55);
  height = weave * .0015 * fine + mid * .003;
} else if (is(k_pele)) {
  paint *= mix(.85, 1.1, broad);
  paint = mix(paint, vec3(.7, .22, .13) * shade, smoothstep(.6, .8, mid) * .25);
} else if (is(k_pelo)) {
  paint *= mix(.65, 1.1, noise(vec3(p.x * 90., p.y * 20., p.z * 90.)));
} else {
  float knit = sin(p.y * 260.) * .5 + .5;
  paint *= mix(.8, 1.1, broad) * mix(1., mix(.78, 1.08, knit), fine);
  height = knit * .0012 * fine;
}`,
};
