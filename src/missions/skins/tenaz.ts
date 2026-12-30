import type { Skin } from '../skin.ts';

/** Speckled crab shell, a striped belly in spotted underpants, and containers that spent years in the salt: faded paint, rust running down from every rib. */
export const tenaz: Skin = {
  parts: ['carapaca', 'ponta', 'barriga', 'cueca', 'bigode', 'craca', 'alga', 'caixa1', 'caixa2', 'caixa3', 'ferro'],
  code: /* glsl */`
float broad = fbm(p * 4.), mid = fbm(p * 17. + 7.), grain = mix(.5, noise(p * 140.), fine);
if (is(k_caixa1) || is(k_caixa2) || is(k_caixa3) || is(k_ferro)) {
  // Rust runs down in streaks and eats the edges.
  float runs = noise(vec3(p.x * 26., p.y * 2.2, p.z * 26.));
  float rust = max(smoothstep(.56, .74, runs * .55 + mid * .5), smoothstep(.35, .8, edge) * smoothstep(.35, .55, mid));
  rust = max(rust, smoothstep(.66, .72, broad));
  vec3 old = mix(paint * .72, paint * 1.25 + .02, broad);
  paint = mix(old, mix(vec3(.075, .026, .012), vec3(.26, .09, .03), grain) * shade, rust * .9);
  rough = mix(.42 + mid * .25, .95, rust);
  metal = mix(metal, .05, rust);
  height = rust * (mid - .5) * .008;
} else if (is(k_carapaca) || is(k_ponta)) {
  float spots = smoothstep(.66, .74, noise(p * 34.)), blotch = smoothstep(.42, .66, broad);
  paint = mix(paint, paint * vec3(.42, .3, .34), blotch * .75);
  paint = mix(paint, vec3(.7, .3, .1) * shade, spots * .5);
  float bumps = noise(p * 46.);
  paint *= mix(.82, 1.15, bumps);
  rough = mix(.3, .6, mid);
  height = bumps * .005 + spots * .002;
} else if (is(k_barriga)) {
  float band = smoothstep(.35, .5, abs(fract(p.z * 6.5 + (broad - .5) * .5) - .5) * 2.);
  paint = mix(vec3(.3, .1, .2) * shade, paint, band);
  rough = .28;
  height = (mid - .5) * .004;
} else if (is(k_cueca)) {
  // Dots around the body, in shifted rows.
  float row = p.z * 11., turn = atan(p.y - .39, p.x) * 3.2 + mod(floor(row), 2.) * .5;
  float dots = 1. - smoothstep(.26, .32, length(vec2(fract(turn) - .5, fract(row) - .5)));
  paint = mix(paint, vec3(.75, .03, .06) * shade, dots);
  height = noise(p * vec3(220.)) * fine * .0008;
} else {
  paint *= mix(.65, 1.3, mid);
  height = (mid - .5) * .004;
}`,
};
