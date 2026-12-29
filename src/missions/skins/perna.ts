import type { Skin } from '../skin.ts';

/** Goose bumps, worn velvet and a shoe that somebody polishes every day. */
export const perna: Skin = {
  parts: ['pele', 'veludo', 'meia', 'listra', 'verniz', 'branco', 'sola'],
  code: /* glsl */`
float broad = fbm(p * 5. + 3.), mid = fbm(p * 28. + 8.);
if (is(k_pele)) {
  float bump = smoothstep(.62, .8, noise(p * 85.));
  paint *= mix(.86, 1.1, broad);
  paint = mix(paint, vec3(.78, .36, .26) * shade, smoothstep(.55, .8, broad) * .22);
  height = bump * .0016 * fine;
} else if (is(k_veludo)) {
  paint = mix(paint * .6, paint * 1.55, broad) + vec3(.09, .04, .13) * edge;
} else if (is(k_meia) || is(k_listra)) {
  float knit = .5 + .5 * sin(p.y * 330.) * sin(atan(p.x, p.z + .001) * 60.);
  paint *= mix(1., mix(.78, 1.06, knit), fine) * mix(.88, 1.04, broad);
} else if (is(k_verniz) || is(k_branco)) {
  float crease = smoothstep(.06, .0, abs(noise(vec3(p.x * 5., p.y * 9., p.z * 42.)) - .5));
  paint = mix(paint, paint * .7 + vec3(.05), crease * .4);
  rough = mix(rough, .5, crease * .6 + smoothstep(.6, .8, mid) * .25);
} else {
  paint *= mix(.65, 1.15, noise(vec3(p.x * 30., p.y * 10., p.z * 6.)));
}`,
};
