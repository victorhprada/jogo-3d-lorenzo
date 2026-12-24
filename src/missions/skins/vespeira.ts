import type { Skin } from '../skin.ts';

/** Living armour, well kept: black chitin with a sheen that drifts in colour, polished gold with dirt in its corners, brushed stingers and veined wings. */
export const vespeira: Skin = {
  parts: ['preto', 'fosso', 'ouro', 'couro', 'aco', 'asa'],
  code: /* glsl */`
float broad = fbm(p * 5.), mid = fbm(p * 21. + 7.), grain = mix(.5, noise(p * 230.), fine);
// Thin limbs count as half an edge: only the real corners get here.
float corner = smoothstep(.85, 1., edge) * smoothstep(.4, .6, mid);
// Dirt settles where the paint is already in shadow.
float gap = 1. - smoothstep(.55, 1., shade + (mid - .5) * .6);

if (is(k_preto) || is(k_fosso)) {
  bool shell = is(k_preto);
  // The sheen goes from teal to violet and bronze over a hand's breadth.
  float drift = fbm(p * 6.5 + 21.) * 9. + p.y * 5.;
  vec3 sheen = vec3(.017, .017, .023) + vec3(.009, .007, .012) * cos(drift + vec3(0., 2.3, 4.2));
  paint = mix(paint, sheen * shade, shell ? .75 : .2);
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
} else if (is(k_couro)) {
  // Grain in small cells, and creases that go round the limb.
  float cell = mix(.5, abs(noise(p * 130.) - .5) + abs(noise(p * 150. + 8.) - .5), fine);
  float crease = 1. - smoothstep(.0, .16, abs(noise(vec3(p.x * 26., p.y * 80., p.z * 26.)) - .5));
  paint *= mix(.7, 1.45, broad) * mix(.75, 1.3, cell);
  paint *= 1. - crease * .22;
  paint = mix(paint, vec3(.13, .075, .042) * shade, corner * .4);
  rough += (cell - .4) * .25 + crease * .1;
  height = cell * .0009 - crease * .0004;
} else if (is(k_aco)) {
  // Brushed from root to tip: the arms, the tail and the jaws each lean their own way.
  float lean = p.y > -.2 ? 1. : p.z < 0. ? .5 : .32;
  vec3 along = vec3((abs(p.x) + p.y * .077) * 420., (p.z + p.y * lean) * 420., p.y * 7.);
  float brush = mix(.5, noise(along) * .6 + noise(along * vec3(.31, .31, 1.) + 6.) * .4, mix(.3, 1., fine));
  paint *= mix(.45, 1.35, brush) * mix(.75, 1.1, broad);
  rough += (brush - .5) * .3 + .06;
  height = (brush - .5) * .0004;
  paint = mix(paint, vec3(.62, .64, .68) * shade, corner * .5);
  paint = mix(paint, vec3(.05, .04, .035) * shade, gap * .5);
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
  vec3 tone = mix(vec3(.2, .075, .012), vec3(.4, .2, .042), smoothstep(.1, .55, far + (broad - .5) * .5));
  tone = mix(tone, vec3(.17, .07, .018), smoothstep(.85, 1.4, far + (broad - .5) * .6) * .7);
  tone *= 1. + vec3(.12, .14, .3) * cos(broad * 14. + far * 7. + vec3(0., .5, 2.4));
  paint = tone * mix(.78, 1.12, cellTone) * shade;
  paint = mix(paint, vec3(.022, .01, .005), vein * .9);
  rough += .22 + (cellTone - .5) * .14 + vein * .2;
  height = vein * .0004 + (mid - .5) * .0015;
}`,
};
