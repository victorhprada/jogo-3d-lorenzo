import type { Skin } from '../skin.ts';

/** Feathers with their barbs, bars of a hunting bird, and frost from the peaks he lives on. */
export const thjazi: Skin = {
  parts: ['pena', 'clara', 'pele', 'pedra', 'gelo', 'bico', 'garra', 'ouro'],
  code: /* glsl */`
float broad = fbm(p * 5.), mid = fbm(p * 21. + 7.), grain = mix(.5, noise(p * 150.), fine);
if (is(k_pena) || is(k_clara)) {
  float barb = noise(vec3(p.x * 26., (p.y + abs(p.x) * .5) * 120., p.z * 26.));
  paint *= mix(.72, 1.22, mix(.5, barb, fine)) * mix(.75, 1.2, broad);
  // Broad blue-black feather sheen, distinct from the ivory neck ruff.
  if (is(k_pena)) paint *= mix(vec3(.70, .78, 1.04), vec3(1.05, 1.16, 1.32), smoothstep(.28, .75, broad));
  else paint = mix(paint, vec3(.72, .78, .87) * shade, smoothstep(.4, .72, broad) * .30);
  // Dark bars across, as on a hawk.
  float bar = smoothstep(.52, .66, noise(vec3(p.x * 3., p.y * 15., p.z * 3.)));
  paint = mix(paint, paint * (is(k_pena) ? vec3(.38, .36, .5) : vec3(.6, .5, .62)), bar * .68);
  paint = mix(paint, vec3(.55, .66, .82) * shade, smoothstep(.62, .85, mid) * .14);
  rough = mix(.46, .79, barb);
  height = (barb - .5) * .003 * fine;
} else if (is(k_pedra)) {
  paint *= mix(.55, 1.35, mid);
  paint = mix(paint, vec3(.62, .74, .86), smoothstep(.5, .75, broad + edge * .15) * .45);
  height = (mid - .5) * .012;
} else if (is(k_gelo)) {
  float split = 1. - smoothstep(.0, .012, abs(fbm(p * 8. + 4.) - .5));
  paint = mix(paint * vec3(.4, .65, .9), paint, smoothstep(.3, .7, broad));
  paint = mix(paint, vec3(.85, .94, 1.), max(split * .5, edge * .4));
  rough = mix(.1, .45, mid);
} else if (is(k_bico)) {
  float ridge = noise(vec3(p.x * 8., p.y * 60., p.z * 8.));
  paint = mix(paint, vec3(.12, .06, .05), smoothstep(.5, .78, mid) * .5);
  paint *= mix(.8, 1.15, ridge) * vec3(1.12, 1., .78);
  height = ridge * .002;
} else if (is(k_ouro)) {
  paint = mix(paint, paint * vec3(.45, .34, .25), smoothstep(.45, .7, mid) * .7);
  rough = mix(.2, .55, mid);
} else {
  paint *= mix(.65, 1.3, mid) * mix(.95, 1.05, grain);
  height = (mid - .5) * .005;
}`,
};
