import type { Skin } from '../skin.ts';

/** Wool as old as the wood, and iron that somebody polishes on Sundays: the rings of the shawl are drawn here, link by link. */
export const velha: Skin = {
  parts: ['pele', 'cabelo', 'vestido', 'avental', 'malha', 'ferro', 'ferrugem', 'chumbo', 'folha', 'terra'],
  code: /* glsl */`
float broad = fbm(p * 4.), mid = fbm(p * 19. + 7.);
if (is(k_malha)) {
  vec2 q = vec2(atan(p.x, p.z) * 11., p.y * 34.);
  q.x += mod(floor(q.y), 2.) * .5;
  float ring = abs(length(fract(q) - .5) - .33);
  float link = smoothstep(.17, .06, ring) * fine + .5 * (1. - fine);
  paint = mix(vec3(.04, .045, .055), paint * mix(.8, 1.35, broad), link);
  paint = mix(paint, vec3(.3, .12, .05), smoothstep(.56, .7, mid) * .55);
  rough = mix(.8, .35, link);
  metal *= mix(.3, 1., link);
  height = link * .006;
} else if (is(k_ferro) || is(k_chumbo)) {
  float rust = smoothstep(.52, .68, broad) * smoothstep(.35, .6, mid);
  paint = mix(paint * mix(.7, 1.3, mid), vec3(.32, .13, .05) * mix(.6, 1.2, mid), rust * .75);
  rough = mix(rough, .92, rust);
  metal *= 1. - rust * .8;
  height = mid * .002 + rust * .002;
} else if (is(k_cabelo)) {
  float hair = noise(vec3(p.x * 85., p.y * 7., p.z * 85.));
  paint *= mix(.5, 1.35, hair) * mix(.85, 1.12, broad);
  height = hair * .004;
} else if (is(k_vestido) || is(k_avental)) {
  // Knitted: little v's in columns.
  vec2 q = vec2(atan(p.x, p.z) * 24., p.y * 62.);
  float v = abs(fract(q.y + abs(fract(q.x) - .5) * 1.4) - .5) * 2.;
  paint *= mix(.62, 1.25, broad) * mix(1., mix(.72, 1.18, v), fine);
  height = v * .0025 * fine;
  rough = .95;
} else if (is(k_pele)) {
  paint = mix(paint, vec3(.68, .24, .18), smoothstep(.55, .75, broad) * .22);
  float line = 1. - smoothstep(.0, .05, abs(fbm(vec3(p.x * 9., p.y * 30., p.z * 9.)) - .5));
  paint *= mix(.9, 1.08, mid) * (1. - line * .2 * fine);
  height = -line * .0015;
} else {
  paint *= mix(.6, 1.3, mid);
  height = mid * .002;
}`,
};
