import type { Skin } from '../skin.ts';

/** Coarse fur the colour of clay, with mud below and moss on the shoulders: somebody who takes a nap of a few years now and then. */
export const mapinguari: Skin = {
  parts: ['pelo', 'claro', 'couro', 'garra', 'folha', 'boca'],
  code: /* glsl */`
float broad = fbm(p * 4.), mid = fbm(p * 18. + 5.);
if (is(k_pelo) || is(k_claro)) {
  float hair = noise(vec3(p.x * 80., p.y * 22., p.z * 80.)), strands = mix(.5, noise(vec3(p.x * 200., p.y * 55., p.z * 200.)), fine);
  paint *= mix(.6, 1.45, hair) * mix(.8, 1.2, strands) * mix(.7, 1.3, broad);
  paint = mix(paint, vec3(.1, .055, .03) * shade, smoothstep(.45, .75, mid) * .35);
  paint = mix(paint, vec3(.13, .24, .05) * shade, smoothstep(.52, .7, broad) * smoothstep(.4, .6, mid) * .6);
  rough = mix(.75, .98, hair);
  height = (hair * .7 + strands * .3) * .005;
} else if (is(k_garra)) {
  paint = mix(paint, vec3(.2, .12, .06), smoothstep(.4, .8, mid) * .6);
} else if (is(k_couro)) {
  float cells = noise(p * 40.);
  paint *= mix(.6, 1.3, cells) * mix(.8, 1.2, broad);
  height = cells * .003;
} else {
  paint *= mix(.75, 1.2, mid);
}`,
};
