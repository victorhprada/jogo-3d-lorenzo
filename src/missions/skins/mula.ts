import type { Skin } from '../skin.ts';

/** A short dusty coat, singed near the fire, and iron that has been red hot more than once. */
export const mula: Skin = {
  parts: ['pelo', 'claro', 'crina', 'casco', 'ferro', 'brasa'],
  code: /* glsl */`
float broad = fbm(p * 3.5), mid = fbm(p * 17. + 4.);
if (is(k_pelo) || is(k_claro)) {
  float hair = noise(vec3(p.x * 120., p.y * 28., p.z * 60.));
  paint *= mix(.72, 1.18, hair) * mix(.7, 1.22, broad);
  // Old soot in the coat.
  paint = mix(paint, vec3(.05, .032, .024), smoothstep(.55, .75, broad) * .6);
  height = hair * .002;
} else if (is(k_ferro)) {
  float rust = smoothstep(.48, .66, mid);
  paint = mix(paint * mix(.6, 1.2, broad), vec3(.38, .16, .07) * shade, rust * .75);
  metal = mix(.9, .3, rust);
  rough = mix(.35, .85, rust);
} else if (is(k_brasa)) {
  paint *= mix(.3, 1.4, mid);
} else {
  paint *= mix(.6, 1.3, mid);
}`,
};
