import type { Skin } from '../skin.ts';

/** A gown with the stripe of a lighthouse winding around it, over somebody who is mostly light. */
export const alamoa: Skin = {
  parts: ['pele', 'cabelo', 'vestido', 'corpete'],
  code: /* glsl */`
float broad = fbm(p * 4. + 2.), thread = noise(vec3(atan(p.x, p.z + .001) * 60., p.y * 6., 1.));
if (is(k_vestido)) {
  float down = 1.12 - p.y;
  float turn = fract(atan(p.x, p.z) / 6.2831 + down * 1.9 + .2);
  float stripe = (smoothstep(.0, .02, turn) - smoothstep(.46, .48, turn)) * step(.03, down) * step(length(p.xz), .6) * step(abs(p.x), .27 + step(p.y, .8));
  paint = mix(paint, vec3(1., .27, .2) * shade, stripe);
  paint *= mix(.86, 1.08, thread) * mix(.9, 1.08, broad);
} else if (is(k_cabelo)) {
  float hair = noise(vec3(p.x * 60., p.y * 12., p.z * 24.));
  paint *= mix(.72, 1.2, hair);
  height = hair * .003;
} else if (is(k_corpete)) {
  paint *= mix(.86, 1.1, thread) * mix(.88, 1.1, broad);
} else {
  paint *= mix(.94, 1.06, broad);
}`,
};
