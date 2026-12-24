import type { Skin } from '../skin.ts';

/** Old machine paint: chipped down to bare steel on the edges, rusting where it chipped, with rust running down from there. */
export const ferrugem: Skin = {
  parts: ['ferrugem', 'sucata', 'ferro', 'fosso', 'aco', 'alerta'],
  code: /* glsl */`
bool coat = is(k_ferrugem) || is(k_alerta), bare = is(k_aco);
float broad = fbm(p * 5.), mid = fbm(p * 19. + 7.), grain = mix(.5, noise(p * 150.), fine);
float drip = noise(vec3(p.x * 34., p.y * 2.6, p.z * 34.)) * smoothstep(.42, .62, fbm(vec3(p.x * 7., p.y * 1.3, p.z * 7.) + 3.));
// How far gone this spot is: old damage in large patches, and edges that take the knocks.
float worn = broad * .62 + mid * .38 + edge * .16;
float rust = smoothstep(coat ? .56 : bare ? .62 : is(k_sucata) ? .5 : .55, coat ? .61 : .72, worn);
float chip = coat ? smoothstep(.615, .63, worn + (grain - .5) * .07) : 0.;
vec3 rusty = mix(vec3(.045, .017, .009), vec3(.2, .068, .02), clamp(mid * 1.7 - .45 + (grain - .5) * .7, 0., 1.)) * shade;

// Sun-bleached and grimy by turns, so that no plate is one flat colour.
paint *= mix(.5, 1., smoothstep(.3, .7, fbm(p * 3.1 + 11.))) * mix(.9, 1.1, grain);
if (is(k_ferrugem)) paint = mix(paint, vec3(dot(paint, vec3(.3, .6, .1))) * vec3(1.15, .85, .7), .15);
paint = mix(paint, rusty, drip * (coat ? .75 : .45));
paint = mix(paint, rusty, rust * (is(k_fosso) ? .35 : .92));
rough = mix(rough + (mid - .5) * .35, .95, max(rust, drip * .7));
metal = mix(metal, .12, max(rust, drip * .6));
height = (mid - .5) * .004 * rust + (grain - .5) * .0016 * rust;

// Bare steel in the deepest chips, a step below the paint around it.
float steel = chip * smoothstep(.5, .6, noise(p * 34. + 3.));
paint = mix(paint, vec3(.13, .125, .12) * shade, steel * .9);
rough = mix(rough, .42, steel);
metal = mix(metal, .85, steel);
height -= (coat ? .004 : 0.) * smoothstep(.55, .6, worn);

// Scratches across the bare metal, each patch with its own direction.
if (!coat) {
  float turn = floor(broad * 7.) * 1.1;
  float line = noise(vec3((p.x + p.z) * cos(turn) + p.y * sin(turn), broad * 3., 1.) * vec3(210., 6., 1.));
  float scratch = smoothstep(.86, .94, line) * fine * (1. - rust);
  paint = mix(paint, vec3(.2, .19, .18) * shade, scratch * (bare ? .5 : .22));
  rough -= scratch * .15;
}`,
};
