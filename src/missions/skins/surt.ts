import type { Skin } from '../skin.ts';

/** Coal that has been burning for ever and is nearly out: ash in the hollows, and a line of heat that still breathes in the cracks. */
export const surt: Skin = {
  parts: ['carvao', 'pedra', 'cinza', 'couro', 'ferro', 'cabo', 'palpebra'],
  code: /* glsl */`
float broad = fbm(p * 3.2 + 2.), mid = fbm(p * 13. + 6.), small = fbm(p * 42.);
if (is(k_carvao) || is(k_pedra) || is(k_palpebra)) {
  float split = smoothstep(.05, .0, abs(mid - .5));
  paint *= mix(.6, 1.45, broad) * mix(.8, 1.2, small);
  paint = mix(paint, vec3(.34, .31, .3) * shade, smoothstep(.55, .72, broad) * .45);
  paint = mix(paint, vec3(.02, .012, .012), split * .7);
  height = broad * .01;
  rough = mix(.95, .6, small);
} else if (is(k_cinza)) {
  paint *= mix(.7, 1.15, noise(vec3(p.x * 70., p.y * 12., p.z * 70.)));
} else {
  paint *= mix(.6, 1.2, mid);
}`,
};
