// Repaints the hero's armour: the shader finds the plates by the colour they have in the texture and keeps their shading, wear and bolts.
import * as THREE from 'three';
import type { Finish } from '../shop/catalog.ts';

/** Usual linear lightness of each painted region in the textures made in Blender: red, grey, blue and copper.
 *  When the colours of a hero change there, these and the limits in the shader must follow. */
const RED = 0.085, GREY = 0.039, BLUE = 0.052, COPPER = 0.127;

const step = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** The same paint as the shader, for one point of Carcará's texture, where the shader cannot go (a file to take away): colours in linear light.
 *  Returns the new colour, roughness, metal and how much it shines by itself. */
export function dyed(was: [number, number, number], rough: number, metal: number, main: THREE.Color, trim: THREE.Color, { rough: r = [0.5, 0.5], metal: m = [0.5, 0.5], glow = [0, 0] }: Partial<Finish> = {}) {
  const [red, green, blue] = was, light = red * 0.2126 + green * 0.7152 + blue * 0.0722, most = Math.max(red, green, blue), least = Math.min(red, green, blue);
  const a = step(0.55, 0.8, (red - green) / Math.max(red, 0.001));
  const b = (1 - a) * (1 - step(0.3, 0.45, (most - least) / Math.max(most, 0.001))) * step(0.016, 0.026, light) * (1 - step(0.12, 0.2, light));
  const paint = Math.min(light / RED, 1.6), second = light / GREY;
  const first = main.toArray(), other = trim.toArray(), color = [0, 1, 2].map((i) => mix(mix(was[i], other[i] * second, b), first[i] * paint, a));
  return {
    color, part: a + b,
    rough: mix(rough, mix(r[1], r[0], a) * (0.7 + 0.6 * rough), (a + b) * 0.8),
    metal: mix(metal, mix(m[1], m[0], a), (a + b) * 0.85),
    glow: (a * glow[0] + b * glow[1]) * 1.3,
  };
}

export function createDye() {
  const uniforms = {
    dyeMain: { value: new THREE.Color() }, dyeTrim: { value: new THREE.Color() },
    /** 0 leaves the armour as it was made. */
    dyeOn: { value: 0 },
    /** 1 for Estrondo, whose plates are blue and copper instead of red and grey. */
    dyeStorm: { value: 0 },
    /** The finish: roughness and metal of the paint and of the second metal; how much each shines by itself; the icy rim. */
    dyeFinish: { value: new THREE.Vector4(0.5, 0.5, 0.5, 0.5) }, dyeGlow: { value: new THREE.Vector2() }, dyeFrost: { value: 0 },
  };
  return {
    storm() { uniforms.dyeStorm.value = 1; },
    /** Call before other changes to the material, so that they are kept. */
    patch(material: THREE.Material) {
      const before = material.onBeforeCompile, key = material.customProgramCacheKey();
      material.onBeforeCompile = (shader, renderer) => {
        before.call(material, shader, renderer);
        Object.assign(shader.uniforms, uniforms);
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform vec3 dyeMain, dyeTrim; uniform float dyeOn, dyeStorm, dyeFrost; uniform vec4 dyeFinish; uniform vec2 dyeGlow; float dyeA = 0., dyeB = 0.;')
          .replace('#include <color_fragment>', `#include <color_fragment>
          if (dyeOn > 0.) {
            vec3 dyeWas = diffuseColor.rgb;
            float dyeLight = dot(dyeWas, vec3(.2126, .7152, .0722)), dyeWarm = (dyeWas.r - dyeWas.b) / max(dyeWas.r, .001), dyeMost = max(dyeWas.r, max(dyeWas.g, dyeWas.b)), dyeLeast = min(dyeWas.r, min(dyeWas.g, dyeWas.b));
            dyeA = mix(smoothstep(.55, .8, (dyeWas.r - dyeWas.g) / max(dyeWas.r, .001)), smoothstep(.28, .38, (dyeWas.b - dyeWas.r) / max(dyeWas.b, .001)), dyeStorm);
            dyeB = (1. - dyeA) * mix((1. - smoothstep(.3, .45, (dyeMost - dyeLeast) / max(dyeMost, .001))) * smoothstep(.016, .026, dyeLight) * (1. - smoothstep(.12, .2, dyeLight)), smoothstep(.48, .6, dyeWarm) * smoothstep(.08, .14, dyeWas.r), dyeStorm);
            diffuseColor.rgb = mix(mix(dyeWas, dyeTrim * dyeLight / mix(${GREY}, ${COPPER}, dyeStorm), dyeB), dyeMain * min(dyeLight / mix(${RED}, ${BLUE}, dyeStorm), 1.6), dyeA);
          }`)
          // The wear of the texture stays: the finish only pulls the plate towards its own roughness.
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, mix(dyeFinish.z, dyeFinish.x, dyeA) * (.7 + .6 * roughnessFactor), (dyeA + dyeB) * .8);')
          .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, mix(dyeFinish.w, dyeFinish.y, dyeA), (dyeA + dyeB) * .85);')
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          totalEmissiveRadiance += diffuseColor.rgb * (dyeA * dyeGlow.x + dyeB * dyeGlow.y) * 1.3;
          totalEmissiveRadiance += vec3(.45, .75, 1.) * pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.5) * dyeFrost * (dyeA + dyeB) * .9;`);
      };
      material.customProgramCacheKey = () => `dye ${key}`;
    },
    /** Without colours, the armour goes back to its own. */
    set(colors?: { main: number; trim: number; finish?: Finish }) {
      uniforms.dyeOn.value = colors ? 1 : 0;
      if (!colors) return;
      const { rough = [0.5, 0.5], metal = [0.5, 0.5], glow = [0, 0], frost = 0 } = colors.finish ?? {};
      uniforms.dyeFinish.value.set(rough[0], metal[0], rough[1], metal[1]);
      uniforms.dyeGlow.value.set(...glow);
      uniforms.dyeFrost.value = frost;
      uniforms.dyeMain.value.setHex(colors.main);
      uniforms.dyeTrim.value.setHex(colors.trim);
    },
  };
}
