import type { Skin } from '../skin.ts';

/** Short caramel fur, darker down the back, and jam that is still wet. */
export const garm: Skin = {
  parts: ['caramelo', 'creme', 'escuro', 'geleia', 'boca', 'coleira', 'chave'],
  code: /* glsl */`
float broad = fbm(p * 3.5), mid = fbm(p * 15. + 5.);
if (is(k_geleia)) { // lumps of fruit under the shine
  paint *= mix(.55, 1.35, noise(p * 24.));
  height = noise(p * 18.) * .008;
} else if (is(k_caramelo) || is(k_creme) || is(k_escuro)) {
  float hair = noise(vec3(p.x * 80., p.y * 34. + p.z * 14., p.z * 28.)), strands = mix(.5, noise(vec3(p.x * 190., p.y * 80., p.z * 44.)), fine);
  paint *= mix(.68, 1.3, hair) * mix(.86, 1.14, strands) * mix(.82, 1.18, broad);
  if (is(k_caramelo)) paint = mix(paint, vec3(.2, .09, .035) * shade, smoothstep(.5, .75, mid) * .4);
  rough = mix(.75, .95, hair);
  height = (hair * .7 + strands * .3) * .004;
} else {
  paint *= mix(.75, 1.2, mid);
}`,
};
