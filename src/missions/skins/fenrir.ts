import type { Skin } from '../skin.ts';

/** Coarse fur, streaked and frosted at the tips, old iron, and scars where the chains were. */
export const fenrir: Skin = {
  parts: ['pelo', 'claro', 'focinho', 'couro', 'boca', 'dente', 'garra', 'ferro'],
  code: /* glsl */`
float broad = fbm(p * 4.), mid = fbm(p * 19. + 7.), grain = mix(.5, noise(p * 150.), fine);
if (is(k_pelo) || is(k_claro) || is(k_focinho)) {
  float hair = noise(vec3(p.x * 85., p.y * 40. + p.z * 12., p.z * 26.));
  float strands = mix(.5, noise(vec3(p.x * 210., p.y * 90., p.z * 40.)), fine);
  paint *= mix(.66, 1.38, hair) * mix(.84, 1.16, strands) * mix(.76, 1.24, broad);
  // The dark coat is cool charcoal, with a visibly separate silver ruff.
  if (is(k_pelo)) paint *= vec3(.88, .98, 1.15);
  if (is(k_claro)) paint = mix(paint, vec3(.48, .54, .64) * shade, smoothstep(.42, .78, hair) * .35);
  // Silver in the guard hairs, more on the lit side of each lock.
  paint = mix(paint, vec3(.2, .22, .27) * shade, smoothstep(.55, .85, hair) * smoothstep(.4, .7, mid) * .3);
  if (is(k_focinho)) {
    float scar = 1. - smoothstep(.0, .02, abs(noise(p * 7. + 11.) - .5));
    paint = mix(paint, vec3(.16, .07, .07), scar * smoothstep(.5, .6, broad) * .7);
  }
  rough = mix(.7, .95, hair);
  height = (hair * .7 + strands * .3 - .5) * .0035;
} else if (is(k_ferro)) {
  float rust = smoothstep(.45, .62, mid);
  paint = mix(paint, mix(vec3(.05, .02, .01), vec3(.22, .08, .025), grain) * shade, rust * .85);
  paint = mix(paint, vec3(.26, .28, .31) * shade, edge * (1. - rust) * .32);
  rough = mix(.35, .95, rust);
  metal = mix(metal, .1, rust);
  height = (mid - .5) * .005;
} else if (is(k_dente)) {
  paint = mix(paint, vec3(.45, .33, .16), smoothstep(.45, .8, mid) * .5);
} else {
  paint *= mix(.7, 1.25, mid);
  height = (mid - .5) * .002;
}`,
};
