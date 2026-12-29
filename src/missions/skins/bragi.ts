import type { Skin } from '../skin.ts';

/** Paper that has waited for a hundred years, wool with gold thread, and ink that never got to the page. */
export const bragi: Skin = {
  parts: ['pele', 'barba', 'fio', 'tunica', 'faixa', 'papel', 'papelao', 'madeira', 'ouro'],
  code: /* glsl */`
float broad = fbm(p * 5. + 4.), mid = fbm(p * 24. + 6.);
if (is(k_papel) || is(k_papelao)) {
  float old = smoothstep(.45, .75, broad);
  paint = mix(paint * mix(.9, 1.04, mid), vec3(.62, .45, .24) * shade, old * .28);
  height = mid * .002 * fine;
} else if (is(k_tunica) || is(k_faixa)) {
  float weave = .5 + .5 * sin(p.y * 230.) * sin(atan(p.x, p.z + .001) * 80.);
  paint *= mix(.7, 1.2, broad) * mix(1., mix(.86, 1.08, weave), fine);
  float star = smoothstep(.84, .88, noise(p * 26. + 9.));
  paint = mix(paint, vec3(.85, .65, .25) * shade, star * .7);
} else if (is(k_barba) || is(k_fio)) {
  float hair = noise(vec3(p.x * 72., p.y * 12., p.z * 72.));
  paint *= mix(.62, 1.15, hair);
  height = hair * .003;
} else if (is(k_madeira)) {
  float grain = noise(vec3(p.x * 40., p.y * 6., p.z * 40.));
  paint *= mix(.6, 1.2, grain);
} else if (is(k_pele)) {
  float wrinkle = 1. - smoothstep(.0, .05, abs(noise(vec3(p.x * 12., p.y * 55., p.z * 12.)) - .5));
  paint *= mix(.92, 1.05, broad) * (1. - wrinkle * .09 * fine);
} else {
  paint *= mix(.75, 1.15, mid);
}`,
};
