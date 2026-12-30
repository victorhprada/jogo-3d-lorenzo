import type { Skin } from '../skin.ts';

/** A miner's week of dust: checked shirt, worn denim, a scratched helmet and stone powder up to the knees. */
export const baugi: Skin = {
  parts: ['pele', 'camisa', 'jeans', 'luva', 'bota', 'capacete', 'aco', 'escuro', 'bigode'],
  code: /* glsl */`
float broad = fbm(p * 4.5 + 1.), mid = fbm(p * 22. + 5.);
if (is(k_camisa)) {
  float a = atan(p.x, p.z + .001);
  float check = max(smoothstep(.72, .8, fract(p.y * 9.)), smoothstep(.72, .8, fract(a * 4.5)));
  paint = mix(paint, vec3(.32, .07, .03) * shade, check * .6);
  paint *= mix(.8, 1.1, broad);
} else if (is(k_jeans)) {
  float weave = .5 + .5 * sin((p.x + p.y) * 260.);
  paint *= mix(.72, 1.22, broad) * mix(1., mix(.86, 1.08, weave), fine);
  paint = mix(paint, vec3(.2, .36, .46) * shade, smoothstep(.55, .72, mid) * .3);
} else if (is(k_capacete)) {
  float scratch = smoothstep(.7, .74, noise(vec3(p.x * 40., p.y * 9., p.z * 40.)));
  paint = mix(paint * mix(.82, 1.08, broad), vec3(.3, .27, .22) * shade, scratch * .5);
  rough = mix(.3, .7, scratch);
} else if (is(k_aco)) {
  float line = noise(vec3(p.x * 12., p.y * 90., p.z * 12.));
  paint *= mix(.6, 1.1, line);
  rough = mix(.2, .5, mid);
} else if (is(k_bigode)) {
  paint *= mix(.6, 1.4, noise(vec3(p.x * 60., p.y * 15., p.z * 60.)));
} else {
  paint *= mix(.76, 1.14, mid);
}
if (is(k_bota)) paint = mix(paint, vec3(.34, .29, .24) * shade, smoothstep(.42, .75, broad + mid * .3) * .4);`,
};
