import type { Skin } from '../skin.ts';

/** A ship nobody has ever cleaned: nails with ridges and white moons, chipped varnish, salt on the planks and frost over everything that sees the wind. */
export const hrym: Skin = {
  parts: ['unha', 'esmalte', 'azul', 'casco', 'vela', 'casaco', 'pelo', 'pele', 'gelo', 'ouro', 'couro'],
  code: /* glsl */`
float broad = fbm(p * 3.6), mid = fbm(p * 16. + 5.), grain = mix(.5, noise(p * 140.), fine);
float frost = smoothstep(.5, .74, fbm(p * 9. + 31.) * .65 + broad * .35);
if (is(k_unha)) {
  float ridge = noise(vec3(p.x * 60., p.y * 4., p.z * 60.));
  paint = mix(paint, paint * vec3(.62, .5, .36), smoothstep(.4, .7, broad));
  paint *= mix(.78, 1.14, ridge) * mix(.8, 1.12, mid);
  paint = mix(paint, vec3(.8, .74, .6) * shade, edge * .5);
  rough = mix(.25, .6, mid);
  height = (ridge - .5) * .003;
} else if (is(k_esmalte) || is(k_azul)) {
  float chip = smoothstep(.6, .64, fbm(p * 24. + 8.));
  paint = mix(paint, vec3(.62, .44, .3) * shade, chip);
  rough = mix(.12, .6, chip);
  height = -chip * .003;
} else if (is(k_casco)) {
  float wood = noise(vec3(p.x * 40., p.y * 40., p.z * 3.));
  paint *= mix(.55, 1.5, wood) * mix(.7, 1.2, mid);
  paint = mix(paint, vec3(.5, .62, .68) * shade, frost * .35);
  height = wood * .004;
} else if (is(k_vela)) {
  // Broad stripes, washed out, with patches sewn on.
  paint = mix(paint, vec3(.12, .25, .36) * shade, step(.5, fract(p.x * 2.6 + .25)) * .75);
  paint *= mix(.6, 1.2, mid) * mix(.85, 1.1, noise(vec3(p.x * 130., p.y * 130., 0.)));
  float patch_ = step(.66, noise(floor(p * 5.) + 3.));
  paint = mix(paint, vec3(.44, .32, .2) * shade * mix(.7, 1.1, mid), patch_ * .6);
  paint = mix(paint, vec3(.7, .82, .88) * shade, frost * .4);
} else if (is(k_casaco)) {
  paint *= mix(.55, 1.35, mid) * mix(.85, 1.1, grain);
  paint = mix(paint, vec3(.62, .78, .88) * shade, max(frost * .55, edge * .3));
  height = (mid - .5) * .006;
} else if (is(k_pele)) {
  paint *= mix(vec3(.7, .84, 1.), vec3(1.12, 1.02, 1.), broad) * mix(.8, 1.12, mid);
  paint = mix(paint, vec3(.8, .92, .98) * shade, frost * .45);
  height = (mid - .5) * .006;
} else if (is(k_pelo)) {
  paint *= mix(.6, 1.15, noise(vec3(p.x * 80., p.y * 10., p.z * 80.)));
} else if (is(k_gelo)) {
  paint = mix(paint * vec3(.45, .72, .9), paint, smoothstep(.3, .7, broad));
  paint = mix(paint, vec3(.88, .97, 1.), edge * .5);
  rough = mix(.08, .4, mid);
} else if (is(k_ouro)) {
  paint = mix(paint, vec3(.16, .34, .28) * shade, smoothstep(.55, .72, mid) * .5);
  rough = mix(.2, .6, mid);
} else paint *= mix(.7, 1.2, mid);`,
};
