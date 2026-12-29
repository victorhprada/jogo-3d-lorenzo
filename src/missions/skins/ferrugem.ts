import type { Skin } from '../skin.ts';

/** The model comes textured from a 3D generator (blender/ferrugem.py). Its paint is made for studio light: under the low orange sun the black turns brown and nothing glows. */
export const ferrugem: Skin = {
  parts: ['lata'],
  code: /* glsl */`
  // the bright yellow of the eyes and of the furnace gives off light
  float lamp = smoothstep(.45, .6, paint.g) * smoothstep(.75, .9, paint.r) * (1. - smoothstep(.15, .3, paint.b));
  // Separate oxidised orange plates from exposed dark steel without losing the baked paint.
  float oxide = smoothstep(.025, .16, paint.r - paint.g) * smoothstep(.005, .09, paint.g - paint.b);
  float mottling = fbm(p * 18. + 4.), pits = noise(p * 120.);
  float bare = edge * smoothstep(.48, .68, mottling) * (1. - lamp);
  vec3 steel = pow(paint, vec3(1.14)) * vec3(.94, 1.04, 1.15);
  vec3 rust = paint * mix(vec3(.58, .43, .30), vec3(1.25, .92, .61), mottling);
  paint = mix(mix(steel, rust, oxide), vec3(.23, .23, .25), bare * .28);
  rough = mix(.55, .86, oxide * (.55 + mottling * .45));   // old steel: worn, never polished
  metal = mix(.75, .20, oxide);
  height = (mottling - .5) * .003 + (pits - .5) * .001 * fine * oxide;
  paint = mix(paint, vec3(1., .68, .12), lamp);
  skinGlow = vec3(1., .72, .2) * lamp * 3.;
`,
};
