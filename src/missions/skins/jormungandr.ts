import type { Skin } from '../skin.ts';

/** Broad scales as old as the sea: algae in the seams, barnacles in patches and a faint light of the deep running through them. */
export const jormungandr: Skin = {
  parts: ['escama', 'ventre', 'barbatana', 'coral', 'coralino', 'madeira', 'vela', 'boca', 'espinho'],
  code: /* glsl */`
float broad = fbm(p * 3.2), mid = fbm(p * 17. + 3.);
if (is(k_escama)) {
  // Scales: how near the closest and the second closest centre are.
  vec3 q = p * 13., cell = floor(q - .5); float near = 9., next = 9., name = 0.;
  for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) for (int k = 0; k < 2; k++) {
    vec3 o = cell + vec3(i, j, k), c = o + .3 + .4 * vec3(hash(o), hash(o + 31.), hash(o + 57.));
    float d = distance(q, c);
    if (d < near) { next = near; near = d; name = hash(o + 83.); } else next = min(next, d);
  }
  float gap = 1. - smoothstep(.03, .17, next - near);
  paint *= mix(.7, 1.45, name) * mix(.6, 1.35, broad);
  paint = mix(paint, vec3(.03, .2, .12) * shade, smoothstep(.45, .7, mid) * .45);
  paint = mix(paint, vec3(.05, .1, .02) * shade, gap * smoothstep(.4, .6, broad) * .9);
  paint *= 1. - gap * .5;
  // Barnacles, in patches: pale rings with a dark mouth.
  vec3 w = p * 21., home = floor(w); float r = length(w - home - .5), crust = step(.45, hash(home + 9.)) * smoothstep(.56, .64, fbm(p * 2.6 + 21.));
  float ring = smoothstep(.42, .34, r) * crust;
  paint = mix(paint, vec3(.5, .5, .4) * mix(.25, 1., smoothstep(.08, .2, r)), ring);
  skinGlow += vec3(.05, .75, .62) * gap * smoothstep(.55, .75, fbm(p * 5. + 40.)) * (1. - ring) * .9;
  rough = mix(mix(.42, .7, 1. - fine), .9, max(gap, ring));
  height = (-gap * .006 - near * .003 + ring * .006) * fine;
} else if (is(k_ventre)) {
  paint *= mix(.6, 1.15, mid) * mix(vec3(.75, 1., .95), vec3(1.05, 1., .85), broad);
  rough = .6;
  height = (mid - .5) * .003;
} else if (is(k_barbatana)) {
  float vein = smoothstep(.42, .5, noise(p * 30.));
  paint *= mix(.6, 1.3, mid) * mix(.8, 1.1, vein);
  skinGlow += vec3(.02, .3, .28) * smoothstep(.5, .8, broad) * .5;
} else if (is(k_coral) || is(k_coralino)) {
  float polyp = noise(p * 75.);
  paint *= mix(.55, 1.5, polyp) * mix(.8, 1.2, broad);
  rough = .85;
  height = polyp * .004 * fine;
} else if (is(k_madeira)) {
  float plank = abs(fract(p.y * 26.) - .5) * 2., grain = noise(vec3(p.x * 40., p.y * 140., p.z * 14.));
  paint *= mix(.55, 1.25, grain) * mix(.35, 1., smoothstep(.02, .14, 1. - plank));
  paint = mix(paint, vec3(.05, .12, .04) * shade, smoothstep(.5, .7, broad) * .6);
  rough = .95;
} else if (is(k_vela)) {
  paint *= mix(.6, 1.1, mid); paint = mix(paint, vec3(.1, .14, .07), smoothstep(.52, .7, broad) * .6);
} else paint *= mix(.7, 1.25, mid);`,
};
