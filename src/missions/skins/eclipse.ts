import type { Skin } from '../skin.ts';

/** Armour of an ancient king, forged by hand and burnt by his own sun: hammered black plates with ash, chipped enamel, old gold, and a heavy cape with a scorched hem. */
export const eclipse: Skin = {
  parts: ['negro', 'fosso', 'ferro', 'rubro', 'ouro', 'capa', 'breu'],
  code: /* glsl */`
bool cloth = is(k_capa) || is(k_breu);
float broad = fbm(p * 4.3 + 2.), mid = fbm(p * 17. + 7.), grain = mix(.5, noise(p * 160.), fine);
float gap = 1. - smoothstep(.45, .95, shade);

if (cloth) {
  // Heavy wool: threads over and under, some thicker than others, with folds rubbed pale and dusty.
  vec2 thread = p.xy * 640.;
  float over = sin(thread.x) * sin(thread.y), slub = noise(vec3(p.x * 14., p.y * 190., 3.)) * .5 + noise(vec3(p.x * 190., p.y * 14., 8.)) * .5;
  float weave = over * .5 * fine;
  paint *= mix(.74, 1.08, smoothstep(.3, .7, broad)) * (1. + weave * .34 + (slub - .5) * .5);
  // The hem: burnt towards the points, in an uneven line, with loose threads hanging dark and pale.
  float low = -1.2 - p.y + (fbm(vec3(p.x * 9., p.y * 3., 1.)) - .5) * .34;
  float burnt = smoothstep(0., .3, low), frayed = smoothstep(.16, .32, low) * smoothstep(.45, .7, noise(vec3(p.x * 170., p.y * 7., 5.)));
  paint = mix(paint, vec3(.011, .006, .006) * shade, burnt * (is(k_capa) ? .88 : .5));
  paint = mix(paint, (is(k_capa) ? vec3(.075, .016, .014) : vec3(.022, .017, .017)) * shade, frayed * .6);
  // Gold thread on the royal red cape, with a double border above the scorched hem.
  float stripe = max(1. - smoothstep(.012, .028, abs(p.y + 1.10)), 1. - smoothstep(.008, .018, abs(p.y + 1.04)));
  stripe *= (1. - burnt) * (is(k_capa) ? 1. : 0.);
  paint = mix(paint, vec3(.46, .23, .047) * shade, stripe * .8);
  metal = mix(metal, .65, stripe);
  rough = mix(.93, .50, stripe);
  height = weave * .0007 + (slub - .5) * .0012 + (mid - .5) * .003;
} else {
  // Marks of the hammer: shallow and close together.
  float blows = smoothstep(.1, .8, noise(p * 34. + 4.)) * .8 + noise(p * 53. + 13.) * .2;
  // Scratches of battle, short and each patch with its own direction.
  float turn = floor(broad * 9.) * 1.3;
  float line = noise(vec3((p.x + p.z) * cos(turn) + p.y * sin(turn), mid, 1.) * vec3(230., 5., 1.));
  float scratch = smoothstep(.8, .9, line) * smoothstep(.45, .6, noise(p * 11. + 21.)) * fine;

  if (is(k_negro) || is(k_fosso)) {
    // Ash of the burn, in soft clouds and caught in the gaps.
    float ash = clamp(smoothstep(.5, .7, broad * .5 + mid * .5) + gap * .3, 0., 1.);
    bool plate = is(k_negro);
    paint *= mix(.75, 1.2, blows) * vec3(.84, .91, 1.08);
    paint = mix(paint, vec3(.052, .047, .045) * shade * mix(.7, 1.3, grain), ash * (plate ? .5 : .25));
    rough = mix(rough + .12 + (blows - .5) * .25, .88, ash * .8);
    metal = mix(metal, .2, ash * .7);
    height = plate ? (blows - .5) * .0042 : (mid - .5) * .002;
    float bare = plate ? max(scratch * .12, edge * smoothstep(.54, .66, mid) * .2) : 0.;
    paint = mix(paint, vec3(.17, .16, .165) * shade, bare);
    rough = mix(rough, .4, bare);
  } else if (is(k_ferro)) {
    paint *= mix(.7, 1.25, mid);
    paint = mix(paint, vec3(.3, .29, .29) * shade, max(scratch * .75, edge * .25));
    rough += .12 + (mid - .5) * .3 - scratch * .12;
    height = (blows - .5) * .002 - scratch * .0004;
  } else if (is(k_rubro)) {
    // Enamel: deep and glossy, smoked in the gaps, broken only on the edges.
    paint *= mix(.62, 1.08, smoothstep(.3, .66, broad)) * mix(1., .55, gap);
    paint *= vec3(1.20, .78, .76);
    rough = mix(.24, .5, smoothstep(.4, .65, mid));
    float chip = smoothstep(.7, .73, noise(p * 85. + 3.) * .8 + mid * .3 + (grain - .5) * .1) * smoothstep(.3, .7, edge);
    paint = mix(paint, mix(vec3(.02, .018, .02), vec3(.1, .092, .09), smoothstep(.5, .65, noise(p * 90.))) * shade, chip);
    rough = mix(rough, .5, chip);
    metal = mix(metal, .7, chip);
    height = (blows - .5) * .0012 - chip * .0012;
  } else {
    // Old gold: brown in the corners and in soft stains, still bright where it is rubbed.
    float patina = clamp((1. - smoothstep(.7, 1.02, shade)) * .9 + smoothstep(.4, .58, mid * .7 + broad * .3) * .8, 0., 1.) * (1. - edge * .35);
    paint = mix(paint * vec3(1., .94, .82), vec3(.07, .035, .012) * shade, patina * .65);
    paint = mix(paint, vec3(.74, .47, .13) * shade, edge * .22);
    rough = mix(rough + .08 + (mid - .5) * .2, .72, patina);
    metal = mix(metal, .55, patina);
    paint *= 1. - scratch * .25;
    height = (blows - .5) * .002;
  }
}`,
};
