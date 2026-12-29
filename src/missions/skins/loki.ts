import type { Skin } from '../skin.ts';

/** Fine cloth with threads of copper, metal gone green in the folds, and scales where the salmon shows through. */
export const loki: Skin = {
  parts: ['pele', 'tunica', 'casaco', 'forro', 'cobre', 'couro', 'cabelo', 'ferro'],
  code: /* glsl */`
float broad = fbm(p * 6.), mid = fbm(p * 23. + 7.), grain = mix(.5, noise(p * 160.), fine);
if (is(k_tunica)) {
  // Overlapping scales, each lit along its lower edge.
  vec2 q = vec2(atan(p.x, p.z + .001) * 5., p.y * 26.);
  q.x += step(1., mod(q.y, 2.)) * .5;
  vec2 cell = fract(q) - vec2(.5, 1.);
  float d = length(cell * vec2(1., .9)), rim = smoothstep(.62, .8, d) * (1. - smoothstep(.8, .95, d));
  paint *= mix(.7, 1.5, 1. - clamp(d, 0., 1.)) * mix(.8, 1.2, broad);
  paint = mix(paint, vec3(.62, .31, .09) * shade, rim * .70 * fine);
  rough = mix(.45, .75, d);
  metal = rim * .6;
  height = (1. - d) * .004;
} else if (is(k_casaco) || is(k_forro)) {
  float weave = noise(vec3(p.x * 260., p.y * 40., p.z * 260.)) * fine;
  paint *= mix(.75, 1.3, broad) * mix(.92, 1.1, weave);
  // Embroidery: thin wandering lines of copper thread.
  float line = 1. - smoothstep(.0, .012, abs(noise(p * 9. + 3.) - .5));
  if (is(k_casaco)) {
    // Interlaced copper braid along a series of diamond-shaped panels.
    vec2 panel = vec2(atan(p.x, p.z + .001) * 2.5, p.y * 9.);
    float knot = 1. - smoothstep(.035, .075, abs(abs(fract(panel.x) - .5) + abs(fract(panel.y) - .5) - .5));
    float trim = max(line * .44, knot * .8);
    paint = mix(paint, vec3(.55, .24, .075) * shade, trim);
    metal = trim * .75;
    rough = mix(rough, .38, trim);
  }
  height = weave * .001 + line * .002;
} else if (is(k_cobre)) {
  float green = smoothstep(.52, .72, mid + broad * .3 - .15);
  paint = mix(paint, vec3(.07, .3, .2) * shade, green * .55 * (1. - edge));
  paint = mix(paint, vec3(.64, .28, .085) * shade, edge * .24);
  rough = mix(.22, .75, green);
  metal = mix(metal, .2, green);
  height = -green * .001;
} else if (is(k_ferro)) {
  paint = mix(paint, vec3(.14, .05, .02), smoothstep(.45, .65, mid));
  rough = mix(.4, .9, mid);
} else if (is(k_cabelo)) {
  float hair = noise(vec3(p.x * 120., p.y * 14., p.z * 60.));
  paint *= mix(.55, 1.32, hair) * vec3(1.12, .84, .72);
  paint = mix(paint, vec3(.95, .42, .08), smoothstep(1.98, 2.2, p.y + 1.6) * .6);
  height = hair * .002;
} else if (is(k_pele)) {
  paint *= mix(.92, 1.06, mid);
  paint = mix(paint, vec3(.5, .2, .13), smoothstep(.55, .8, broad) * .2);
  height = (grain - .5) * .0006;
} else {
  paint *= mix(.7, 1.3, mid);
  height = (mid - .5) * .003;
}`,
};
