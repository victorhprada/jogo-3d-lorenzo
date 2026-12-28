// Dresses a hero with what was bought, or is being tried on.
import type { Scene } from 'three';
import type { Hero } from '../contracts.ts';
import { itemOf, type Badge, type Companion, type Emblem, type ItemId, type Skin, type Trail } from './catalog.ts';
import { createCompanion } from './companion.ts';
import { createEmblems } from './emblems.ts';
import { createPin } from './pin.ts';
import type { Look } from './wallet.ts';

export function createOutfit(scene: Scene, hero: Hero) {
  const emblems = createEmblems(hero), companion = createCompanion(scene), pin = createPin(hero), item = (id?: ItemId) => id && itemOf(id);
  return {
    wear(look: Look) {
      hero.outfit.dye(item(look.skin) as Skin | undefined);
      hero.outfit.trail((item(look.trail) as Trail | undefined)?.color);
      emblems.set(item(look.emblem) as Emblem | undefined);
      companion.set(item(look.object) as Companion | undefined);
      pin.set(item(look.badge) as Badge | undefined);
    },
    update(dt: number) {
      companion.update(dt, hero);
      emblems.update(dt, hero);
      pin.update(dt, hero);
    },
  };
}
