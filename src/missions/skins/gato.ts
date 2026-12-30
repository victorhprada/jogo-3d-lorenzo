import type { Skin } from '../skin.ts';

/** Fur so black that the light only finds its ends, with snow that has not melted yet. */
export const gato: Skin = {
  parts: ['preto', 'ponta', 'rosa', 'la', 'branco'],
  code: /* glsl */`
float broad = fbm(p * 5. + 2.), mid = fbm(p * 24.);
if (is(k_preto) || is(k_ponta)) {
  float hair = noise(vec3(p.x * 60., p.y * 11., p.z * 34.));
  paint *= mix(.7, 1.35, broad) * mix(.45, 1.7, hair);
  // Flakes, on what faces the sky.
  paint = mix(paint, vec3(.72, .78, .88) * shade, smoothstep(.86, .9, noise(p * 26.)) * .7);
  height = hair * .005;
} else if (is(k_rosa)) {
  paint *= mix(.85, 1.1, mid);
} else {
  float knit = sin(p.y * 190. + sin((p.x + p.z) * 150.) * 1.2) * .5 + .5;
  paint *= mix(.7, 1.05, knit) * mix(.85, 1.05, broad);
  height = knit * .003 * fine;
}`,
};
