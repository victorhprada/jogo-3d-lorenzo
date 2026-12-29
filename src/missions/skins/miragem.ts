import type { Skin } from '../skin.ts';

/**
 * An old stage costume: woven cloth with a night sky sewn on it, satin inside, crazed porcelain, tarnished silver and mirrors losing their backing.
 * It depends only on the place in the model, so the real one and the reflections look the same. The black of the hood and eyes (vazio) stays as it is.
 */
export const miragem: Skin = {
  parts: ['manto', 'noite', 'forro', 'mascara', 'prata', 'espelho'],
  code: /* glsl */`
bool wool = is(k_manto) || is(k_noite), satin = is(k_forro);
float broad = fbm(p * 6.), grain = mix(.5, noise(p * 210.), fine);

if (wool || satin) {
  // Long folds that hang down, wider on the wool.
  vec3 hang = vec3(p.x, p.y * .09, p.z);
  float fold = noise(hang * 21. + 3.) * .65 + noise(hang * 47.) * .35;
  float tone = smoothstep(.25, .75, fold);
  paint *= mix(satin ? .62 : .55, satin ? 1.2 : 1.4, tone) * mix(.8, 1.15, broad);
  height = fold * (satin ? .003 : .006);
  if (satin) {
    // The sheen breaks into fine threads along the fall of the cloth.
    float thread = mix(.5, noise(vec3(p.x * 330., p.y * 9., p.z * 330.)), fine);
    rough = mix(.58, .42, tone) + (thread - .5) * .15;
    paint *= mix(.85, 1.15, thread);
  } else {
    // Threads over and under each other, laid on whichever plane faces the surface.
    vec3 face = abs(cross(dFdx(p), dFdy(p)));
    vec2 spot = (face.y > max(face.x, face.z) ? p.xz : face.x > face.z ? p.zy : p.xy) / .005;
    vec2 cell = floor(spot), round_ = sin(fract(spot) * 3.14159);
    bool over = mod(cell.x + cell.y, 2.) < .5;
    float close = smoothstep(.45, .95, fine), weave = (over ? round_.x : round_.y) * (over ? 1. : .8);
    paint *= mix(1., .68 + weave * .55, close);
    height += weave * .0005 * close;
    rough = .82 + (grain - .5) * .15;
    // One row of lozenges between two rails, in silver thread, like the trim of a stage costume.
    float band = (p.y + .48) / .07, turn = fract(atan(p.x, p.z + .001) * 4.) - .5;
    float lozenge = 1. - smoothstep(.05, .1, abs(abs(turn) + abs(band) - .42));
    float rail = 1. - smoothstep(.06, .12, abs(abs(band) - .68));
    float ribbon = max(lozenge * step(abs(band), .5), rail);
    paint = mix(paint * vec3(.98, .89, 1.16), vec3(.40, .43, .60) * shade, ribbon * .82);
    metal = mix(metal, .65, ribbon);
    rough = mix(rough, .40, ribbon);
    height += ribbon * .0007;

    // The hem drags on the ground: only the skirt reaches this far below its joint.
    float low = 1. - smoothstep(-.85, -.45, p.y + (fbm(vec3(p.x * 15., p.y * 4., p.z * 15.)) - .5) * .4);
    paint = mix(paint, (paint * .9 + vec3(.045, .052, .08) * shade) * mix(.8, 1.2, grain), low);
    rough = mix(rough, .95, low);

    // Stars in silver thread, each its own size.
    vec3 sky = p / .034, home = floor(sky), at = fract(sky) - .5;
    float pick = hash(home + 17.);
    vec3 away = at - (vec3(hash(home + 3.), hash(home + 5.), hash(home + 11.)) - .5) * .6;
    float star = (1. - smoothstep(.6, 1., length(away) / mix(.07, .17, pick * pick))) * step(.35, pick) * smoothstep(.1, .8, fine) * (1. - low);
    paint = mix(paint, vec3(.5, .55, .68) * shade, star * .8);
    rough = mix(rough, .35, star);
    metal = mix(metal, .7, star);
    height += star * .001;
  }
} else if (is(k_prata)) {
  // Tarnish gathers where hands and cloth do not rub it off.
  float tarnish = smoothstep(.4, 1., fbm(p * 14. + 4.) * .75 + (1. - min(shade, 1.)) * 1.1 + .1 - edge * .15);
  paint = mix(paint * mix(.85, 1.08, broad), vec3(.05, .045, .06), tarnish * .65);
  paint = mix(paint, vec3(.56, .65, .80) * shade, edge * .22);
  rough = mix(rough + (grain - .5) * .12, .42, tarnish);
  metal = mix(metal, .85, tarnish);
} else {
  // Cracks run between the cells of a broken pattern: a fine net on the porcelain, a few long ones on the mirrors.
  bool mask = is(k_mascara);
  vec3 q = p / (mask ? .021 : .13) + (vec3(noise(p * 60.), noise(p * 60. + 9.), noise(p * 60. + 21.)) - .5) * (mask ? .5 : .12), home = floor(q);
  float first = 9., second = 9.;
  for (int i = 0; i < 27; i++) {
    vec3 c = home + vec3(i % 3, (i / 3) % 3, i / 9) - 1.;
    float d = length(c + vec3(hash(c + 3.), hash(c + 5.), hash(c + 11.)) - q);
    if (d < first) { second = first; first = d; } else second = min(second, d);
  }
  float gap = second - first;
  if (mask) {
    float crack = (1. - smoothstep(.02, .085, gap)) * smoothstep(.3, .6, noise(p * 27. + 2.)) * fine;
    float aged = smoothstep(.45, .75, fbm(p * 13. + 6.));
    paint *= mix(vec3(1.), vec3(.86, .78, .68), aged * .6);
    paint = mix(paint, vec3(.16, .12, .12) * shade, crack * .55);
    rough = mix(rough, .4, aged) + crack * .3;
    height = -crack * .0004;
  } else {
    float crack = (1. - smoothstep(.015, .045, gap)) * smoothstep(.46, .54, noise(p * 9. + 5.)) * smoothstep(.0, .6, fine);
    float blot = smoothstep(.57, .7, fbm(p * 31. + 8.)) * .7;
    paint = mix(paint, vec3(.06, .05, .055), blot);
    rough = mix(rough, .4, blot);
    paint = mix(paint, vec3(.03, .04, .06), crack * .85);
    rough += crack * .4;
  }
}`,
};
