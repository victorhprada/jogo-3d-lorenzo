import type { Skin } from '../skin.ts';

/** A coat with patches, horns with rings, and gingham on the apron. */
export const cabra: Skin = {
  parts: ['pelo', 'escuro', 'chifre', 'barba', 'avental', 'renda', 'sino', 'casco'],
  code: /* glsl */`
float broad = fbm(p * 3.5 + 2.), mid = fbm(p * 22. + 1.);
if (is(k_pelo)) {
  float hair = noise(vec3(p.x * 85., p.y * 15., p.z * 85.));
  paint = mix(paint, vec3(.16, .08, .045) * shade, smoothstep(.55, .62, broad) * .85);
  paint *= mix(.68, 1.18, hair);
  height = hair * .004;
} else if (is(k_barba)) {
  float hair = noise(vec3(p.x * 80., p.y * 9., p.z * 80.));
  paint *= mix(.72, 1.08, hair);
  height = hair * .003;
} else if (is(k_avental)) {
  vec2 cell = step(.5, fract(vec2(atan(p.x, p.z + .001) * 6., p.y * 16.)));
  paint = mix(paint, vec3(.92, .86, .78) * shade, (cell.x + cell.y) * .38);
  paint *= mix(.85, 1.08, broad);
} else if (is(k_chifre)) {
  paint *= mix(.55, 1.5, noise(vec3(p.x * 20., p.y * 60., p.z * 60.)));
} else {
  paint *= mix(.7, 1.2, mid);
}`,
};
