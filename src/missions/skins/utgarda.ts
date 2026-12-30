import type { Skin } from '../skin.ts';

/** Velvet that has seen many seasons, and the stripes of a tabby: his beard and the cat's fur are the same. */
export const utgarda: Skin = {
  parts: ['pele', 'cortina', 'tunica', 'gola', 'barba', 'ouro', 'franja', 'bota'],
  code: /* glsl */`
float broad = fbm(p * 4.), mid = fbm(p * 24. + 2.);
if (is(k_barba)) {
  float stripe = smoothstep(.52, .62, .5 + .5 * sin(p.y * 46. + fbm(p * 9.) * 7. + abs(p.x) * 14.));
  float hair = noise(vec3(p.x * 90., p.y * 22., p.z * 90.));
  paint *= mix(1.12, .55, stripe) * mix(.8, 1.15, hair);
  height = hair * .003;
} else if (is(k_cortina) || is(k_tunica)) {
  float nap = noise(p * 130.);
  paint *= mix(.7, 1.18, broad) * mix(.88, 1.08, nap);
  if (is(k_tunica)) {
    vec2 cell = vec2(atan(p.x, p.z + .001) * 5., p.y * 9.);
    float star = smoothstep(.16, .1, length(fract(cell) - .5));
    paint = mix(paint, vec3(.95, .66, .16), star * .85);
  }
  rough = mix(rough, 1., nap * .3);
} else if (is(k_ouro) || is(k_franja)) {
  paint *= mix(.62, 1.15, mid);
  rough += (1. - mid) * .3;
} else if (is(k_gola)) {
  float hair = noise(vec3(p.x * 80., p.y * 14., p.z * 80.));
  paint *= mix(.65, 1.15, hair);
  height = hair * .003;
} else {
  paint *= mix(.82, 1.1, mid);
}`,
};
