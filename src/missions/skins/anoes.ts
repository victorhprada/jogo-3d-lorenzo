import type { Skin } from '../skin.ts';

/** Two cooks at the end of a long day: flour, honey stains, braided beards and dented copper. */
export const anoes: Skin = {
  parts: ['pele', 'barba', 'camisa', 'vermelho', 'azul', 'madeira', 'cobre', 'couro', 'calca', 'bota', 'mel'],
  code: /* glsl */`
float broad = fbm(p * 5. + 3.), mid = fbm(p * 24. + 7.);
if (is(k_barba)) {
  float hair = noise(vec3(p.x * 60., p.y * 13., p.z * 60.));
  paint *= mix(.62, 1.2, hair);
  height = hair * .004;
} else if (is(k_vermelho) || is(k_azul) || is(k_camisa)) {
  float weave = .5 + .5 * sin(p.x * 210.) * sin(p.y * 210.);
  float stain = smoothstep(.74, .8, noise(p * 9. + 2.));
  paint *= mix(.78, 1.12, broad) * mix(1., mix(.88, 1.06, weave), fine);
  paint = mix(paint, vec3(.62, .3, .04) * shade, stain * .5);
  rough = mix(rough, .3, stain);
  float flour = smoothstep(.62, .75, mid) * smoothstep(.45, .7, broad);
  paint = mix(paint, vec3(.85, .8, .7) * shade, flour * .4);
} else if (is(k_madeira)) {
  float grain = noise(vec3(p.x * 46., p.y * 5., p.z * 46.));
  paint *= mix(.6, 1.15, grain);
  height = grain * .002;
} else if (is(k_cobre)) {
  float dent = noise(p * 13.);
  paint = mix(paint * mix(.65, 1.15, mid), vec3(.12, .3, .24) * shade, smoothstep(.62, .78, broad) * .6);
  rough = mix(.25, .6, mid);
  height = dent * .008;
} else if (is(k_mel)) {
  paint *= mix(.75, 1.2, broad);
} else {
  paint *= mix(.75, 1.12, mid);
}`,
};
