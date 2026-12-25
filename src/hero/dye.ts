// Repaints the hero's armour: the shader finds the plates by the colour they have in the texture and keeps their shading, wear and bolts.
import * as THREE from 'three';

/** Usual linear lightness of each painted region in the textures made in Blender: red, grey, blue and copper.
 *  When the colours of a hero change there, these and the limits in the shader must follow. */
const RED = 0.09, GREY = 0.048, BLUE = 0.055, COPPER = 0.17;

export function createDye() {
  const uniforms = {
    dyeMain: { value: new THREE.Color() }, dyeTrim: { value: new THREE.Color() },
    /** 0 leaves the armour as it was made. */
    dyeOn: { value: 0 },
    /** 1 for Estrondo, whose plates are blue and copper instead of red and grey. */
    dyeStorm: { value: 0 },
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
          .replace('#include <common>', '#include <common>\nuniform vec3 dyeMain, dyeTrim; uniform float dyeOn, dyeStorm;')
          .replace('#include <color_fragment>', `#include <color_fragment>
          if (dyeOn > 0.) {
            vec3 dyeWas = diffuseColor.rgb;
            float dyeLight = dot(dyeWas, vec3(.2126, .7152, .0722)), dyeWarm = (dyeWas.r - dyeWas.b) / max(dyeWas.r, .001), dyeMost = max(dyeWas.r, max(dyeWas.g, dyeWas.b)), dyeLeast = min(dyeWas.r, min(dyeWas.g, dyeWas.b));
            float dyeA = mix(smoothstep(.55, .8, (dyeWas.r - dyeWas.g) / max(dyeWas.r, .001)), smoothstep(.28, .38, (dyeWas.b - dyeWas.r) / max(dyeWas.b, .001)), dyeStorm);
            float dyeB = mix((1. - smoothstep(.3, .45, (dyeMost - dyeLeast) / max(dyeMost, .001))) * smoothstep(.016, .026, dyeLight) * (1. - smoothstep(.12, .2, dyeLight)), smoothstep(.48, .6, dyeWarm) * smoothstep(.08, .14, dyeWas.r), dyeStorm);
            diffuseColor.rgb = mix(mix(dyeWas, dyeTrim * dyeLight / mix(${GREY}, ${COPPER}, dyeStorm), dyeB), dyeMain * min(dyeLight / mix(${RED}, ${BLUE}, dyeStorm), 1.6), dyeA);
          }`);
      };
      material.customProgramCacheKey = () => `dye ${key}`;
    },
    /** Without colours, the armour goes back to its own. */
    set(colors?: { main: number; trim: number }) {
      uniforms.dyeOn.value = colors ? 1 : 0;
      if (!colors) return;
      uniforms.dyeMain.value.setHex(colors.main);
      uniforms.dyeTrim.value.setHex(colors.trim);
    },
  };
}
