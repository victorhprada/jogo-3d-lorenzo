import type { Skin } from '../skin.ts';

/** Distinguish the red velvet, pale fur, leather boots and worn brass of Noel's costume. */
export const noel: Skin = {
  parts: ['casaco', 'pelo', 'couro', 'sola', 'ouro', 'pompom', 'barba', 'ouro-velho', 'mochila', 'costura'],
  code: /* glsl */`
float broad = fbm(p * 8. + 3.), mid = noise(p * 35. + 7.), grain = mix(.5, noise(p * 165.), fine);
if (is(k_casaco)) {
  // Directional velvet nap, a deep cranberry colour in the folds.
  float nap = mix(.5, noise(vec3(p.x * 160., p.y * 28., p.z * 160.)), fine);
  paint *= mix(.76, 1.12, broad) * mix(.90, 1.08, nap) * vec3(1.12, .88, .88);
  rough = .84;
  height = (nap - .5) * .00045;
} else if (is(k_pelo) || is(k_pompom) || is(k_barba)) {
  float locks = noise(vec3(p.x * 80., p.y * 13., p.z * 80.));
  paint *= mix(.82, 1.1, locks) * mix(.94, 1.05, grain);
  // Barely off-white in the hollows: Noel's fur stays clean.
  paint = mix(paint, vec3(.72, .65, .53) * shade, (1. - smoothstep(.3, .64, broad)) * .08);
  rough = .93;
  height = (locks - .5) * .0025;
} else if (is(k_ouro) || is(k_ouro_velho)) {
  float patina = smoothstep(.50, .72, broad + (1. - min(shade, 1.)) * .15);
  paint = mix(paint * vec3(1.1, 1., .78), vec3(.12, .067, .019) * shade, patina * .65);
  rough = mix(.29, .70, patina);
  metal = mix(.85, .45, patina);
  height = (mid - .5) * .001;
} else if (is(k_couro) || is(k_sola) || is(k_mochila)) {
  paint *= mix(.8, 1.16, broad) * mix(.94, 1.06, grain);
  paint = mix(paint, vec3(.14, .085, .048) * shade, edge * smoothstep(.52, .72, mid) * .2);
  rough = mix(.49, .85, broad);
  height = (grain - .5) * .0008;
} else if (is(k_costura)) {
  paint *= mix(.88, 1.12, mid);
  rough = .8;
}
// The face, the glasses, the scarf and the presents are not listed: they stay as the model painted them.
`,
};
