import type { Skin } from '../skin.ts';

/** Pebbly scales, charred on top, with embers between them and the eyes it swallowed shining through. `ember` is 1 while it burns: createCold, in skin.ts, puts it out. */
export const boitata: Skin = {
  parts: ['escama', 'ventre', 'boca', 'dente'],
  code: /* glsl */`
float broad = fbm(p * 4.), mid = fbm(p * 19. + 7.);
if (is(k_escama)) {
  // Scales: how near the closest and the second closest centre are.
  vec3 q = p * 19., cell = floor(q - .5); float near = 9., next = 9., name = 0.;
  for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) for (int k = 0; k < 2; k++) {
    vec3 o = cell + vec3(i, j, k), c = o + .3 + .4 * vec3(hash(o), hash(o + 31.), hash(o + 57.));
    float d = distance(q, c);
    if (d < near) { next = near; near = d; name = hash(o + 83.); } else next = min(next, d);
  }
  float gap = 1. - smoothstep(.04, .2, next - near);
  paint *= mix(.6, 1.5, name) * mix(.75, 1.25, broad);
  paint = mix(paint, vec3(.16, .2, .05) * shade, smoothstep(.5, .75, broad) * .5);
  paint *= 1. - gap * .6;
  // The swallowed eyes: a ring of light around a dark slit, here and there.
  vec3 w = p * 5.5, home = floor(w); vec3 e = w - home - .5; float r = length(e);
  float eye = step(.62, hash(home + 5.)) * smoothstep(.3, .24, r);
  float slit = smoothstep(.05, .09, abs(e.z) + abs(e.y) * .12);
  paint = mix(paint, vec3(.55, .6, .12), eye * .8);
  skinGlow += (vec3(1.5, .32, .03) * gap * smoothstep(.35, .7, mid) * 1.3 + vec3(.8, 1.3, .16) * eye * slit * 1.5) * ember;
  rough = mix(.6, .95, max(gap, 1. - fine));
  height = (-gap * .005 - near * .002) * fine;
} else if (is(k_ventre)) {
  paint *= mix(.65, 1.2, mid) * mix(.3, 1., ember);
  skinGlow += vec3(1.2, .34, .05) * smoothstep(.3, .75, broad) * ember * .4;
  rough = .7;
  height = (mid - .5) * .002;
} else {
  paint *= mix(.75, 1.2, mid);
  if (is(k_boca)) skinGlow += vec3(1.6, .35, .04) * ember;
}`,
};
