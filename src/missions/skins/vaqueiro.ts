import type { Skin } from '../skin.ts';

/** A dappled grey coat, tooled leather, a woven blanket. */
export const vaqueiro: Skin = {
  parts: ['pelo', 'crina', 'couro', 'sola', 'manta', 'metal', 'corda', 'casco'],
  code: /* glsl */`
float broad = fbm(p * 3.5 + 7.), mid = fbm(p * 24. + 3.);
if (is(k_pelo)) {
  vec3 q = p * 13., cell = fract(q + noise(q * .6) * 1.4) - .5;
  float spot = smoothstep(.42, .2, length(cell)), hair = noise(vec3(p.x * 70., p.y * 24., p.z * 70.));
  paint = mix(paint * .72, paint * 1.28, spot * smoothstep(.3, .6, broad + .15));
  paint *= mix(.82, 1.12, hair);
  height = hair * .002;
} else if (is(k_crina)) {
  float hair = noise(vec3(p.x * 80., p.y * 10., p.z * 80.));
  paint *= mix(.7, 1.06, hair);
  height = hair * .003;
} else if (is(k_couro)) {
  float worn = smoothstep(.45, .7, broad);
  paint = mix(paint * .72, paint * 1.35, worn);
  paint *= mix(.8, 1.12, mid);
  paint = mix(paint, vec3(.78, .5, .28), edge * .4);
  rough = mix(.7, .42, worn);
  height = mid * .003;
} else if (is(k_manta)) {
  float band = step(.5, fract(p.z * 9.));
  paint = mix(paint, vec3(.9, .72, .3) * shade, band * .75);
  paint *= mix(.75, 1.1, noise(p * vec3(90., 90., 160.)));
} else if (is(k_corda)) {
  paint *= mix(.6, 1.15, step(.5, fract((p.x + p.y + p.z) * 22.)));
} else if (is(k_metal)) {
  rough = mix(.18, .5, mid);
  paint *= mix(.7, 1.1, broad);
} else {
  paint *= mix(.7, 1.2, mid);
}`,
};
