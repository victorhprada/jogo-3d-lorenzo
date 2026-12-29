import type { Skin } from '../skin.ts';

/** Two people in one: velvet, warm skin and old gold on the left; on the right frost that never melts, with flakes in it. */
export const hel: Skin = {
  parts: ['pele', 'neve', 'cabelo', 'geada', 'vestido', 'manto', 'ouro', 'gelo', 'madeira'],
  code: /* glsl */`
float broad = fbm(p * 4.), mid = fbm(p * 18. + 5.), grain = mix(.5, noise(p * 150.), fine);
if (is(k_pele)) {
  paint *= mix(vec3(.93, .86, .84), vec3(1.06, 1.02, .98), broad) * mix(.96, 1.04, grain);
  rough = mix(.45, .65, mid);
} else if (is(k_neve)) {
  paint = mix(paint, paint * vec3(.62, .8, 1.02), smoothstep(.35, .7, broad));
  float flake = smoothstep(.66, .74, noise(p * 46.)) * smoothstep(.45, .6, mid);
  paint = mix(paint, vec3(.86, .96, 1.), flake * .8);
  rough = mix(.25, .5, mid);
} else if (is(k_cabelo) || is(k_geada)) {
  float hair = noise(vec3(p.x * 110., p.y * 5., p.z * 110.));
  paint *= mix(.5, 1.45, hair);
  rough = mix(.3, .65, hair);
  height = hair * .002;
} else if (is(k_vestido)) {
  // Velvet, with sprigs woven in, darker in the folds.
  paint *= mix(.55, 1.25, mid) * mix(.75, 1.15, broad);
  float sprig = smoothstep(.2, .1, length(fract(vec2(atan(p.x, p.z) * 5., p.y * 9.)) - .5)) * fine;
  paint = mix(paint, vec3(.62, .3, .1) * shade, sprig * .55);
  rough = mix(.6, .9, mid);
} else if (is(k_manto)) {
  paint = mix(paint * vec3(.4, .66, .86), paint, smoothstep(.25, .7, broad));
  float vein = 1. - smoothstep(.0, .03, abs(noise(p * 14. + 3.) - .5));
  paint = mix(paint, vec3(.9, .98, 1.), max(vein * .55, edge * .4));
  rough = mix(.15, .55, mid);
  height = vein * .002;
} else if (is(k_ouro)) {
  paint = mix(paint, paint * vec3(.5, .36, .24), smoothstep(.5, .72, mid) * .6);
  rough = mix(.2, .5, mid);
} else if (is(k_gelo)) {
  paint = mix(paint * vec3(.42, .72, .9), paint, smoothstep(.3, .7, broad));
  paint = mix(paint, vec3(.9, .98, 1.), edge * .5);
  rough = mix(.06, .35, mid);
} else {
  float wood = noise(vec3(p.x * 50., p.y * 4., p.z * 50.));
  paint *= mix(.6, 1.4, wood);
  height = wood * .002;
}`,
};
