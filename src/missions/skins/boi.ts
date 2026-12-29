import type { Skin } from '../skin.ts';

/** Velvet with sequins and little flowers of thread; tin under the gold paint of the horns. */
export const boi: Skin = {
  parts: ['veludo', 'chifre', 'lata', 'vermelho', 'azul', 'amarelo', 'verde', 'rosa', 'laranja'],
  code: /* glsl */`
float broad = fbm(p * 4. + 9.), mid = fbm(p * 26. + 4.);
if (is(k_veludo)) {
  vec3 q = p * 15., cell = floor(q), at = fract(q) - .5;
  float pick = noise(cell * 3.7 + 1.), r = length(at), petals = .3 + .1 * sin(atan(at.y, at.z + at.x) * 5.);
  paint = mix(paint * .7, paint * 1.7, broad) + vec3(.05, .035, .09) * edge;
  vec3 thread = pick > .62 ? vec3(.95, .2, .32) : pick > .5 ? vec3(.98, .74, .16) : vec3(.2, .52, .95);
  float sewn = smoothstep(petals, petals - .06, r) * step(.42, pick);
  paint = mix(paint, thread * shade, sewn * .85);
  float sequin = step(.9, noise(p * 120.));
  paint = mix(paint, vec3(.95, .85, .6), sequin * .55);
  rough = mix(.9, .18, sequin);
  height = sewn * .003;
} else if (is(k_chifre)) {
  float gone = smoothstep(.56, .64, mid * .6 + broad * .5);
  paint = mix(paint, vec3(.5, .53, .56) * shade, gone);
  rough = mix(.25, .5, gone);
} else if (is(k_lata)) {
  paint *= mix(.6, 1.15, mid);
} else {
  float satin = noise(vec3(p.x * 9., p.y * 110., p.z * 9.));
  paint *= mix(.78, 1.12, satin);
  rough = mix(.75, .45, satin);
}`,
};
