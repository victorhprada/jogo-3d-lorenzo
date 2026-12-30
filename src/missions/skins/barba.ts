import type { Skin } from '../skin.ts';

/** Wet from head to foot: shiny skin with freckles, hair in heavy strands, cloth darker towards the ground. */
export const barba: Skin = {
  parts: ['pele', 'ruivo', 'branco', 'colete', 'calca', 'corda', 'folha'],
  code: /* glsl */`
float broad = fbm(p * 4. + 1.), mid = fbm(p * 21.);
if (is(k_pele)) {
  paint *= mix(.88, 1.08, broad);
  float freckle = smoothstep(.7, .78, noise(p * 46.)) * smoothstep(.45, .6, fbm(p * 5.));
  paint = mix(paint, vec3(.62, .26, .13) * shade, freckle * .7);
} else if (is(k_ruivo) || is(k_branco)) {
  float hair = noise(vec3(p.x * 80., p.y * 11., p.z * 80.));
  paint *= mix(.5, 1.35, hair) * mix(.8, 1.15, broad);
  height = hair * .004;
} else if (is(k_colete)) {
  float weave = noise(vec3(p.x * 70., p.y * 70., p.z * 20.));
  paint *= mix(.75, 1.12, weave) * mix(.75, 1.1, smoothstep(.85, 1.3, p.y + mid * .2));
} else if (is(k_calca)) {
  float wet = smoothstep(.75, .4, p.y + (mid - .5) * .25);
  paint *= mix(.85, 1.1, mid) * mix(1., .62, wet);
} else {
  paint *= mix(.75, 1.15, noise(p * 60.));
}`,
};
