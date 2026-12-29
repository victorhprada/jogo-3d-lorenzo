import type { Skin } from '../skin.ts';

/** Velvet, old leather and paper, and an umbrella of granite with moss in its seams. `ember` is 1 while he is flesh and cloth: createCold, in skin.ts, turns him into stone. */
export const alviss: Skin = {
  parts: ['pele', 'barba', 'roupa', 'forro', 'couro', 'papel', 'rubro', 'anil', 'verde', 'pedra', 'veio', 'chumbo', 'latao'],
  code: /* glsl */`
float broad = fbm(p * 4.), mid = fbm(p * 19. + 7.);
if (ember < .5) {
  float grain = noise(p * 90.), crack = 1. - smoothstep(.0, .035, abs(fbm(p * 7. + 2.) - .5));
  paint = mix(vec3(.17, .18, .2), vec3(.36, .37, .39), broad) * mix(.75, 1.2, grain);
  paint *= 1. - crack * .7;
  rough = .95; metal = 0.;
  height = grain * .002 - crack * .006;
} else if (is(k_pedra) || is(k_veio)) {
  float grain = noise(p * 80.), speck = step(.72, noise(p * 46. + 3.));
  paint *= mix(.7, 1.25, broad) * mix(.8, 1.15, grain) * (1. + speck * .5);
  paint = mix(paint, vec3(.12, .2, .05) * shade, smoothstep(.55, .72, broad) * smoothstep(.4, .6, mid) * .7);
  rough = .95;
  height = grain * .003 + mid * .006;
} else if (is(k_barba)) {
  float hair = noise(vec3(p.x * 70., p.y * 14., p.z * 70.));
  paint *= mix(.55, 1.3, hair) * mix(.85, 1.15, broad);
  height = hair * .005;
} else if (is(k_papel)) {
  paint *= mix(.55, 1.1, smoothstep(.2, .6, abs(sin(p.y * 420.)))) * mix(.8, 1.1, mid);
} else if (is(k_roupa)) {
  float nap = noise(p * 130.) * fine;
  paint *= mix(.7, 1.35, broad) * (1. + nap * .25);
  height = nap * .001;
} else if (is(k_pele)) {
  paint = mix(paint, vec3(.75, .2, .13), smoothstep(.55, .75, broad) * .3);
  paint *= mix(.88, 1.1, mid);
} else {
  paint *= mix(.65, 1.25, mid);
  height = mid * .002;
}`,
};
