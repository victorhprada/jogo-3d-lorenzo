import type { Skin } from '../skin.ts';

/** Granite that has slept in a field for a thousand years: grains of crystal, rain streaks, lichen in rings and chips on every edge. */
export const hrungnir: Skin = {
  parts: ['pedra', 'escura', 'porta', 'runa', 'musgo', 'amolar', 'bronze', 'couro', 'coracao', 'flor'],
  code: /* glsl */`
float broad = fbm(p * 3.4), mid = fbm(p * 15. + 5.), grain = mix(.5, noise(p * 150.), fine);
if (is(k_pedra) || is(k_escura) || is(k_porta)) {
  bool door = is(k_porta);
  // Bands of an old rock, in warm and cold greys.
  float band = noise(vec3(p.x * 2., p.y * 9. + broad * 5., p.z * 2.));
  paint *= mix(vec3(.8, .84, .92), vec3(1.16, 1.06, .92), door ? .35 + band * .3 : band) * mix(.62, 1.22, mid) * mix(.8, 1.2, grain);
  // Rain has run down it.
  paint *= 1. - .35 * smoothstep(.52, .75, noise(vec3(p.x * 26., p.y * 2.2, p.z * 26.)));
  // Lichen grows in rings.
  float ring = noise(p * 7. + 30.), lichen = smoothstep(.62, .68, ring) * (1. - .6 * smoothstep(.72, .8, ring)) * step(.42, broad);
  paint = mix(paint, vec3(.52, .5, .28) * shade, lichen * (door ? .25 : .5));
  float split = (1. - smoothstep(.0, .012, abs(fbm(p * 3. + 9.) - .5))) * smoothstep(.5, .66, broad);
  paint = mix(paint, vec3(.05, .045, .04), split * .75);
  paint = mix(paint, vec3(.78, .74, .66) * shade, edge * .45 * mid);
  rough = mix(.7, .98, mid);
  height = (mid - .5) * .012 + (grain - .5) * .003 * fine - split * .006;
} else if (is(k_musgo)) {
  paint *= mix(.45, 1.5, noise(p * 60.)) * mix(.7, 1.25, broad);
  height = noise(p * 80.) * .006 * fine;
} else if (is(k_amolar)) {
  // Worn smooth and shiny in the middle by all the blades it has seen.
  paint *= mix(.7, 1.2, noise(vec3(p.x * 40., p.y * 40., p.z * 5.)));
  rough = mix(.25, .7, mid);
} else if (is(k_bronze)) {
  paint = mix(paint, vec3(.16, .36, .28) * shade, smoothstep(.46, .66, mid) * .75);
  rough = mix(.3, .8, mid);
} else if (is(k_coracao)) {
  paint *= mix(.6, 1.2, mid);
  skinGlow *= mix(.45, 1.3, smoothstep(.3, .7, mid));
} else paint *= mix(.7, 1.2, mid);`,
};
