import type { Skin } from '../skin.ts';

/** The model comes textured from a 3D generator (blender/ferrugem.py). Its paint is made for studio light: under the low orange sun the black turns brown and nothing glows. */
export const ferrugem: Skin = {
  parts: ['lata'],
  code: /* glsl */`
  // the bright yellow of the eyes and of the furnace gives off light
  float lamp = smoothstep(.45, .6, paint.g) * smoothstep(.75, .9, paint.r) * (1. - smoothstep(.15, .3, paint.b));
  paint = pow(paint, vec3(1.35)) * .85;
  skinGlow = vec3(1., .72, .2) * lamp * 3.;
`,
};
