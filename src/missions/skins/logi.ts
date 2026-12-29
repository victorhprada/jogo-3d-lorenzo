import type { Skin } from '../skin.ts';

/** Fire that is soft and round: bright in the hollows, redder where it thins, with ash going by. `ember` is 1 while it burns: createCold, in skin.ts, puts it out. */
export const logi: Skin = {
  parts: ['fogo', 'lingua', 'miolo', 'lenha', 'cerne', 'carvao', 'pano', 'madeira'],
  code: /* glsl */`
float broad = fbm(p * 3.6), mid = fbm(p * vec3(15., 7., 15.) + 7.);
if (is(k_fogo) || is(k_lingua) || is(k_miolo)) {
  float heat = smoothstep(.28, .72, noise(p * vec3(6., 2.6, 6.) + 3.) * .75 + mid * .25);
  vec3 low = vec3(.5, .022, .002), high = vec3(.95, .2, .008);
  if (is(k_lingua)) { low = vec3(.72, .06, .003); high = vec3(1., .32, .015); }
  if (is(k_miolo)) { low = vec3(.95, .24, .01); high = vec3(1., .5, .05); }
  vec3 hot = mix(low, high, heat);
  // Put out: grey ash over coal, and a last red glow in the cracks.
  float crack = smoothstep(.09, .0, abs(mid - .5));
  paint = mix(mix(vec3(.05, .042, .04), vec3(.2, .18, .17), smoothstep(.4, .7, broad)), hot, ember);
  skinGlow += hot * mix(.1, .42, heat) * ember + vec3(1.1, .16, .02) * crack * (1. - ember) * .9;
  rough = .9;
  height = (mid - .5) * .008;
} else if (is(k_lenha)) {
  float bark = noise(vec3(p.x * 60., p.y * 9., p.z * 60.));
  paint *= mix(.45, 1.4, bark) * mix(.8, 1.2, broad);
  paint = mix(paint, vec3(.02, .015, .012), smoothstep(.45, .7, mid) * .6);
  height = bark * .006;
} else if (is(k_cerne)) {
  paint *= mix(.65, 1.15, smoothstep(.3, .7, sin(length(p.xz) * 160.) * .5 + .5));
} else if (is(k_carvao)) {
  paint *= mix(.6, 1.6, mid);
  skinGlow += vec3(1., .16, .02) * smoothstep(.62, .75, mid) * .5;
  height = mid * .008;
} else if (is(k_madeira)) {
  float plank = abs(fract(atan(p.x, p.z) * 2.387) - .5), grain = noise(vec3(p.x * 40., p.y * 5., p.z * 40.));
  paint *= mix(.65, 1.2, grain) * mix(.45, 1., smoothstep(.0, .06, .5 - plank));
  paint = mix(paint, vec3(.2, .11, .06), smoothstep(.56, .72, mid) * .7);
  height = grain * .003;
} else {
  float weave = noise(p * 120.) * fine;
  paint *= mix(.85, 1.08, broad) * (1. - weave * .12);
  paint = mix(paint, vec3(.35, .12, .03), smoothstep(.62, .78, mid) * .55); // stains of everything he has had today
}`,
};
