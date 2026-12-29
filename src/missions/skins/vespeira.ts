import type { Skin } from '../skin.ts';

/** The body comes textured from a 3D generator (blender/vespeira.py): its paint is made for studio light, so it gets more contrast and the eyes give off light.
 *  The wings are still those made of pieces, painted here: black veins with a sheen, gold roots with dirt in the corners and honey cells. */
export const vespeira: Skin = {
  parts: ['casca', 'preto', 'ouro', 'asa'],
  code: /* glsl */`
float broad = fbm(p * 5.), mid = fbm(p * 21. + 7.), grain = mix(.5, noise(p * 230.), fine);
// Thin limbs count as half an edge: only the real corners get here.
float corner = smoothstep(.85, 1., edge) * smoothstep(.4, .6, mid);
// Dirt settles where the paint is already in shadow.
float gap = 1. - smoothstep(.55, 1., shade + (mid - .5) * .6);

if (is(k_casca)) {
  // the pale lemon of the eyes: lighter than the gold, and greener
  float lamp = smoothstep(.0, .06, paint.g - paint.r * .97) * smoothstep(.55, .75, paint.g) * (1. - smoothstep(.35, .6, paint.b));
  float gold = smoothstep(.035, .20, paint.r - paint.b) * smoothstep(.02, .15, paint.g);
  float shell = fbm(p * 12. + 3.);
  vec3 obsidian = pow(paint, vec3(1.12)) * vec3(.83, .96, 1.15);
  vec3 amber = paint * vec3(1.20, .99, .62) * mix(.83, 1.12, shell);
  paint = mix(mix(obsidian, amber, gold), vec3(.3, .5, .03), lamp);
  rough = mix(.29, .42, gold) + (mid - .5) * .12;
  metal = mix(.50, .72, gold) * (1. - lamp);
  height = (grain - .5) * .0005;
  skinGlow = vec3(.5, .95, .08) * lamp * 1.3;
} else if (is(k_preto)) {
  // The sheen goes from teal to violet and bronze over a hand's breadth.
  float drift = fbm(p * 6.5 + 21.) * 9. + p.y * 5.;
  vec3 sheen = vec3(.017, .017, .023) + vec3(.009, .007, .012) * cos(drift + vec3(0., 2.3, 4.2));
  paint = mix(paint, sheen * shade, .75);
  float pore = smoothstep(.5, .85, noise(p * 310. + 3.) * .6 + noise(p.zxy * 370. + p.yzx * 90.) * .4) * fine;
  paint *= 1. - pore * .25;
  rough += (mid - .5) * .25 + pore * .14;
  height = (mid - .5) * .0012;
  // Kept faint: the round shoulder plates bend enough to count as corners.
  paint = mix(paint, vec3(.17, .15, .13) * shade, corner * .1);
  rough = mix(rough, .45, corner * .3);
} else if (is(k_ouro)) {
  paint *= mix(vec3(.72, .62, .6), vec3(1.04, 1.04, 1.), smoothstep(.3, .65, broad));
  float stain = smoothstep(.52, .68, mid * .6 + broad * .4) * .5;
  float dirt = clamp(gap * .85 + stain, 0., .85) * (1. - corner);
  paint = mix(paint, vec3(.05, .026, .01) * shade, dirt);
  rough = mix(rough + (mid - .5) * .2, .75, dirt);
  metal = mix(metal, .2, dirt);
  // Two sets of hairlines, in patches, crossing at an angle.
  float a = noise(vec3((p.x + p.y * .6 + p.z * .3) * 330., (p.y - p.x * .6) * 9., p.z * 9.));
  float b = noise(vec3((p.y - p.x * .35 + p.z * .5) * 330., (p.x + p.y * .35) * 9., p.z * 9. + 4.));
  float line = max(smoothstep(.8, .92, a) * smoothstep(.45, .6, broad), smoothstep(.82, .94, b) * smoothstep(.45, .6, mid)) * fine;
  paint = mix(paint, vec3(1., .66, .2) * shade, line * .3);
  rough += line * .2;
  height = -line * .00012 - dirt * (grain - .5) * .0006;
  paint = mix(paint, vec3(1., .62, .16) * shade, corner * .6);
  rough -= corner * .08;
} else if (is(k_asa)) {
  // The wings also glow with their own paint, so it stays well below white. Veins fan out from the root, and short ones between them close the cells.
  float far = length(p.xy), px = length(fwidth(p));
  vec2 bent = p.xy + (vec2(noise(p * 5.), noise(p * 5. + 4.)) - .5) * .08;
  float fan = atan(bent.y, abs(bent.x)) * 15., row = floor(fan), across = abs(fract(fan) - .5);
  float rung = length(bent) * 6. + hash(vec3(row, 3., 7.)) * 5. + across * .7, rungs = abs(fract(rung) - .5);
  float main_ = (.5 - across) * far / 15., cross_ = (.5 - rungs) / 6.;
  float vein = max(1. - smoothstep(.0006, .0016 + px, main_), (1. - smoothstep(.0003, .001 + px, cross_)) * .6);
  vein *= mix(.45, 1., fine);
  // Smoky at the root and the tips, honey in the middle, each cell a little different.
  float cellTone = hash(vec3(row, floor(rung), 1.));
  vec3 tone = mix(vec3(.2, .075, .012), vec3(.62, .31, .055), smoothstep(.1, .55, far + (broad - .5) * .5));
  tone = mix(tone, vec3(.17, .07, .018), smoothstep(.85, 1.4, far + (broad - .5) * .6) * .7);
  tone *= 1. + vec3(.17, .19, .42) * cos(broad * 14. + far * 7. + vec3(0., .5, 2.4));
  paint = tone * mix(.78, 1.12, cellTone) * shade;
  paint = mix(paint, vec3(.017, .012, .009), vein * .94);
  rough += .22 + (cellTone - .5) * .14 + vein * .2;
  height = vein * .0004 + (mid - .5) * .0015;
}`,
};
