// The insignias: who finishes the four chapters of a season in time gets one, and picks it up in the shop without paying.
// A party, like New Year's Eve, has one too, for whoever wins its mission on the day.
import { CAMPAIGNS, seasonsDone } from '../missions/campaign.ts';
import type { Progress } from '../progress.ts';
import { CATALOG, itemsOn, type Badge, type ItemId, type Shelf } from './catalog.ts';
import type { Wallet } from './wallet.ts';

export type Steps = Pick<Progress, 'campaign' | 'saga'>;
/** The date where the player is, as 2027-01-31: it can be compared as text. */
export const dayOf = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const spoken = (day: string) => { const [, month, date] = day.split('-').map(Number); return `${date} de ${MONTHS[month - 1]}`; };

export const badgeOf = (id: ItemId) => CATALOG[id] as Badge;
/** What the player sees on a shelf: the insignia of a party stays a secret until its first day. */
export const shownOn = (shelf: Shelf, day = dayOf()) => itemsOn(shelf).filter((id) => shelf !== 'badge' || day >= (badgeOf(id).party?.from ?? ''));
/** The season or the party of an insignia. */
export const seasonOf = (id: ItemId): { name: string; until: string } => { const badge = badgeOf(id); return badge.party ?? CAMPAIGNS[badge.world].seasons[badge.season - 1]; };
const doneIn = (world: 'porto' | 'asgard', { campaign, saga }: Steps) => seasonsDone(world, world === 'asgard' ? saga : campaign);

/** Gives the insignias of the seasons already finished, while there is time. Returns the new ones. */
export const awardBadges = (wallet: Wallet, steps: Steps, day = dayOf()) =>
  itemsOn('badge').filter((id) => { const badge = badgeOf(id); return !badge.party && day <= seasonOf(id).until && doneIn(badge.world, steps).includes(badge.season) && wallet.award(id, day); });
/** The insignia of the party of that day, if there is one. */
export const partyBadge = (day = dayOf()) => itemsOn('badge').find((id) => { const { party } = badgeOf(id); return party && day >= party.from && day <= party.until; });
/** Gives the insignia of today's party; false when there is no party or the player already had it. */
export const awardParty = (wallet: Wallet, day = dayOf()) => { const id = partyBadge(day); return !!id && wallet.award(id, day); };

/** ready: earned, waiting in the shop. open: there is still time. */
export function badgeState(id: ItemId, wallet: Wallet, day = dayOf()): 'mine' | 'ready' | 'open' | 'over' {
  return wallet.owns(id) ? 'mine' : wallet.prize(id) ? 'ready' : day <= seasonOf(id).until ? 'open' : 'over';
}
export const howToEarn = (id: ItemId) => { const { party, world } = badgeOf(id); return party ? party.how : `Termine a temporada “${seasonOf(id).name}”, em ${CAMPAIGNS[world!].place}, até ${spoken(seasonOf(id).until)}.`; };
export const howItEnded = (id: ItemId) => `${badgeOf(id).party ? 'A' : 'A temporada'} “${seasonOf(id).name}” terminou em ${spoken(seasonOf(id).until)}.`;
