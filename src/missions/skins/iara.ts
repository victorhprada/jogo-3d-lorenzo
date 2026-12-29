import type { Skin } from '../skin.ts';

/** Rows of scales with a wet shine, hair in fine strands, and water that never settles. */
export const iara: Skin = {
  parts: ['pele', 'cabelo', 'mecha', 'escama', 'nadadeira', 'agua', 'casco', 'ouro', 'barriga'],
  code: /* glsl */`
float broad = fbm(p * 5.), mid = fbm(p * 22. + 4.);
if (is(k_escama)) {
  // Overlapping rows, half a scale out of step.
  float row = p.y * 26., ring = atan(p.x, p.z + .001) * 5.;
  vec2 cell = vec2(fract(ring + floor(row) * .5) - .5, fract(row));
  float rim = smoothstep(.3, .5, length(vec2(cell.x, (cell.y - .75) * .8)));
  paint *= mix(1.25, .5, rim * mix(.4, 1., fine)) * mix(.8, 1.25, broad);
  paint = mix(paint, vec3(.12, .4, .75) * shade, smoothstep(.45, .7, broad) * .5);
  height = (1. - rim) * .004 * fine;
  rough = mix(.2, .5, rim);
} else if (is(k_cabelo) || is(k_mecha)) {
  float strands = noise(vec3(p.x * 110., p.y * 9., p.z * 110.));
  paint *= mix(.5, 1.5, strands) * mix(.8, 1.15, broad);
  height = strands * .002;
} else if (is(k_nadadeira)) {
  float ray = smoothstep(.35, .0, abs(fract(atan(p.x, p.y) * 9.) - .5));
  paint *= mix(.75, 1.25, ray);
} else if (is(k_agua)) {
  float foam = smoothstep(.56, .7, fbm(p * vec3(9., 5., 9.)));
  paint = mix(paint * mix(.6, 1.35, broad), vec3(.8, .95, 1.), foam * .7);
  height = broad * .012;
} else if (is(k_casco)) {
  vec2 plate = abs(fract(p.xy * 14.) - .5);
  paint *= mix(.45, 1.35, smoothstep(.5, .34, max(plate.x, plate.y)));
} else if (is(k_ouro)) {
  paint *= mix(.7, 1.2, mid);
} else {
  paint *= mix(.93, 1.05, broad);
}`,
};
