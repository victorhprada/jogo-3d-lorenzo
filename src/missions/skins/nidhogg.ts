import type { Skin } from '../skin.ts';

/** Bark burnt from within: long cracks with embers deep in them, moss on the old plates and the marks of the teeth of a lifetime. */
export const nidhogg: Skin = {
  parts: ['casca', 'ventre', 'raiz', 'terra', 'dente', 'garra', 'folha', 'seca', 'boca'],
  code: /* glsl */`
float broad = fbm(p * 3.6), mid = fbm(p * 18. + 3.);
if (is(k_casca)) {
  // Plates of bark, longer than wide: how near the closest and the second closest centre are.
  vec3 q = p * vec3(15., 8., 11.) + (broad - .5) * 1.4, cell = floor(q - .5); float near = 9., next = 9., name = 0.;
  for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) for (int k = 0; k < 2; k++) {
    vec3 o = cell + vec3(i, j, k), c = o + .3 + .4 * vec3(hash(o), hash(o + 31.), hash(o + 57.));
    float d = distance(q, c);
    if (d < near) { next = near; near = d; name = hash(o + 83.); } else next = min(next, d);
  }
  float gap = 1. - smoothstep(.02, .2, next - near), grain = noise(vec3(p.x * 60., p.y * 14., p.z * 60.));
  paint *= mix(.65, 1.5, name) * mix(.6, 1.4, broad) * mix(.8, 1.2, mix(.5, grain, fine));
  paint = mix(paint, vec3(.1, .13, .025) * shade, smoothstep(.54, .72, mid) * smoothstep(.45, .65, broad) * .8);
  paint = mix(paint, vec3(.012, .007, .005), gap * .85);
  skinGlow += vec3(1., .22, .03) * gap * gap * smoothstep(.6, .8, fbm(p * 4.5 + 40.)) * .8;
  rough = mix(.62, .95, max(gap, mid));
  height = (-gap * .008 - near * .003 + (grain - .5) * .002) * fine;
} else if (is(k_raiz)) {
  float grain = noise(vec3(p.x * 50., p.y * 18., p.z * 50.));
  paint *= mix(.55, 1.7, grain) * mix(.7, 1.3, broad);
  height = (grain - .5) * .004 * fine;
} else if (is(k_terra)) {
  float crumb = noise(p * 55.);
  paint *= mix(.5, 1.5, crumb) * mix(.7, 1.3, mid);
  paint = mix(paint, vec3(.3, .25, .2) * shade, step(.8, noise(p * 30. + 8.)) * .5);
  height = crumb * .008 * fine;
} else if (is(k_ventre)) {
  paint *= mix(.6, 1.2, mid) * mix(.75, 1.1, broad);
  rough = .75;
  height = (mid - .5) * .004;
} else if (is(k_dente)) {
  // Yellow at the gum, and scratched by all that wood.
  paint = mix(paint, vec3(.42, .22, .06) * shade, smoothstep(.4, .7, broad) * .6);
  paint *= mix(.75, 1.08, noise(vec3(p.x * 160., p.y * 12., p.z * 60.)));
} else if (is(k_folha) || is(k_seca)) paint *= mix(.55, 1.35, mid);
else paint *= mix(.7, 1.2, mid);`,
};
