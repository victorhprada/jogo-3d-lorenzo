// The insignias: who finishes the four chapters of a season in time gets one, and picks it up in the shop without paying.
import { CAMPAIGNS, seasonsDone } from '../missions/campaign.ts';
import type { Progress } from '../progress.ts';
import { CATALOG, itemsOn, type Badge, type ItemId } from './catalog.ts';
import type { Wallet } from './wallet.ts';

export type Steps = Pick<Progress, 'campaign' | 'saga'>;
/** The date where the player is, as 2027-01-31: it can be compared as text. */
export const dayOf = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const spoken = (day: string) => { const [, month, date] = day.split('-').map(Number); return `${date} de ${MONTHS[month - 1]}`; };

export const badgeOf = (id: ItemId) => CATALOG[id] as Badge;
export const seasonOf = (id: ItemId) => { const { world, season } = badgeOf(id); return CAMPAIGNS[world].seasons[season - 1]; };
const doneIn = (world: Badge['world'], { campaign, saga }: Steps) => seasonsDone(world, world === 'asgard' ? saga : campaign);

/** Gives the insignias of the seasons already finished, while there is time. Returns the new ones. */
export const awardBadges = (wallet: Wallet, steps: Steps, day = dayOf()) =>
  itemsOn('badge').filter((id) => day <= seasonOf(id).until && doneIn(badgeOf(id).world, steps).includes(badgeOf(id).season) && wallet.award(id, day));

/** ready: earned, waiting in the shop. open: there is still time. */
export function badgeState(id: ItemId, wallet: Wallet, day = dayOf()): 'mine' | 'ready' | 'open' | 'over' {
  return wallet.owns(id) ? 'mine' : wallet.prize(id) ? 'ready' : day <= seasonOf(id).until ? 'open' : 'over';
}
export const howToEarn = (id: ItemId) => `Termine a temporada “${seasonOf(id).name}”, em ${CAMPAIGNS[badgeOf(id).world].place}, até ${spoken(seasonOf(id).until)}.`;
