import type { Skin } from '../skin.ts';

/** A body older than the snow: mottled hide with frost settling on it, clear ice with cracks deep inside, pelts and tarnished gold. */
export const thrym: Skin = {
  parts: ['pele', 'gelo', 'barba', 'pelo', 'couro', 'ouro', 'flor', 'presa'],
  code: /* glsl */`
float broad = fbm(p * 4.), mid = fbm(p * 17. + 7.), grain = mix(.5, noise(p * 140.), fine);
if (is(k_pele)) {
  // Bruised blues under a hide with large pores, and white frost in patches.
  paint = mix(paint, paint * vec3(.55, .7, 1.05), smoothstep(.42, .68, broad));
  paint *= mix(.78, 1.12, mid);
  float vein = 1. - smoothstep(.0, .045, abs(noise(p * 9. + 2.) - .5));
  paint = mix(paint, vec3(.05, .16, .3) * shade, vein * .5);
  float frost = smoothstep(.5, .85, fbm(p * 23. + 21.) * .7 + broad * .3);
  paint = mix(paint, vec3(.42, .6, .74) * shade, frost * .55);
  rough = mix(.55, .85, max(frost, mid));
  height = (mid - .5) * .008 + (grain - .5) * .0016 + frost * .002;
} else if (is(k_gelo)) {
  // Deep blue inside, milky where it is thin, with fractures that catch the light.
  float deep = smoothstep(.3, .75, broad);
  paint = mix(paint * vec3(.22, .53, .92), paint * vec3(.80, 1.04, 1.16), deep);
  float stratum = sin(p.y * 32. + broad * 9. + p.x * 8.);
  paint *= mix(.88, 1.09, stratum * .5 + .5);
  float split = 1. - smoothstep(.0, .012, abs(fbm(p * 7. + 4.) - .5));
  paint = mix(paint, vec3(.8, .93, 1.), max(split * .68, smoothstep(.6, .8, mid) * .3));
  paint = mix(paint, vec3(.85, .95, 1.), edge * .5);
  rough = mix(.08, .5, max(smoothstep(.55, .7, mid), split * .6));
  height = (mid - .5) * .005;
} else if (is(k_barba)) {
  float hair = noise(vec3(p.x * 90., p.y * 7., p.z * 90.));
  paint *= mix(.68, 1.17, hair);
  paint = mix(paint, vec3(.58, .77, .93) * shade, smoothstep(.55, .78, hair) * .38);
  rough = mix(.25, .7, hair);
  height = hair * .003;
} else if (is(k_pelo)) {
  float hair = noise(vec3(p.x * 80., p.y * 9., p.z * 80.));
  paint *= mix(.5, 1.3, hair) * mix(vec3(.75, .7, .68), vec3(1.1), broad);
  paint = mix(paint, vec3(.7, .8, .88) * shade, smoothstep(.55, .78, mid) * .48);
  height = hair * .005;
} else if (is(k_couro)) {
  paint *= mix(.6, 1.35, mid);
  paint = mix(paint, vec3(.6, .7, .78) * shade, smoothstep(.55, .8, fbm(p * 21.)) * .4);
  height = (mid - .5) * .006;
} else if (is(k_ouro)) {
  paint = mix(paint, paint * vec3(.45, .34, .25), smoothstep(.45, .7, mid) * .7);
  rough = mix(.2, .55, mid);
} else {
  paint *= mix(.75, 1.15, mid);
}`,
};
