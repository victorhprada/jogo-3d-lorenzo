// Release page: the campaign, the main characters in 3D and the shop, with the names and texts the game itself uses.
import { CAST, HEROES, MAIN } from './cast.ts';
import { BOOKS } from './books/books.ts';
import { createCastStage } from './cast-stage.ts';
import { EVENT } from './city/layout.ts';
import { showEvent } from './event-card.ts';
import { EVENTS, inOrder, turnOf } from './events.ts';
import { CAMPAIGNS, SEASON_LENGTH, type WorldName } from './missions/campaign.ts';
import { KINDS } from './missions/missions.ts';
import { watchVersion } from './offline/offline.ts';
import { choices, whenNear } from './release-base.ts';
import { coins, css, startCards } from './release-cards.ts';
import { itemOf, SHELVES, type ItemId, type Shelf } from './shop/catalog.ts';
import { badgeOf, dayOf, seasonOf, shownOn, spoken } from './shop/badges.ts';
import { createStage } from './shop/medal-stage.ts';
import { picture } from './shop/picture.ts';
import { PAY, type Look } from './shop/wallet.ts';

const $ = (id: string) => document.getElementById(id)!;

startCards();
watchVersion();

// --- The special event going on gets the best place; the next one is only told of, with the way to the calendar. ---
if (EVENT) { $('event').hidden = false; showEvent($('event'), EVENT, true); }
{
  const next = inOrder().find((id) => id !== EVENT && !turnOf(id).on)!, { start } = turnOf(next);
  $('next-name').textContent = `Próximo evento: ${EVENTS[next].name}`;
  $('next-when').textContent = `Começa em ${spoken(dayOf(start))}.`;
}

// --- The campaign: the chapters come from the game, and those still to come keep their place in the season. ---
$('chapter-pay').textContent = coins(PAY.chapter);
const worlds = Object.entries(CAMPAIGNS);
function tell(world: string) {
  const { place, seasons } = CAMPAIGNS[world as WorldName];
  $('seasons').innerHTML = seasons.map(({ name, chapters }, s) => `<h3 style="margin: 32px 0 0">Temporada ${s + 1}: ${name}</h3><ol class="chapters">${Array.from({ length: SEASON_LENGTH }, (_, i) => {
    const chapter = chapters[i], number = `<span class="soft">Capítulo ${i + 1}</span>`;
    if (!chapter) return `<li class="card soon">${number}<h3>Em breve</h3></li>`;
    const villain = KINDS[chapter.villain], who = villain.name.split(',')[0];
    return `<li class="card" style="--cor: ${css(villain.color)}">${number}<h3>${chapter.name}</h3><p class="soft">${chapter.about}</p><div class="steps-line" role="img" aria-label="${chapter.steps.length} missões">${'<i></i>'.repeat(chapter.steps.length)}</div><p class="soft">${chapter.steps.length} missões até <a class="link" href="/personagens.html#${chapter.villain}">${who}</a></p></li>`;
  }).join('')}</ol>`).join('');
  $('play-world').textContent = `Jogar em ${place}`;
  $('play-world').setAttribute('href', `/?mundo=${world}`);
}
const pressWorld = choices($('worlds'), worlds.map(([world, { place }]) => [world, place]), tell);
const visit = (world: string) => { pressWorld(world); tell(world); };
visit(worlds[0][0]);
for (const link of document.querySelectorAll<HTMLElement>('[data-mundo]')) link.onclick = () => visit(link.dataset.mundo!);

// --- The main characters in 3D; everybody and their stories are in personagens.html. ---
// The stage, its model and its shaders are only made when the page gets near them: the top of the page opens without that weight.
const cast = CAST.filter(({ id }) => MAIN.includes(id));
let stand: ReturnType<typeof createCastStage> | null = null, onStage = '';
let model = 'carcara', look: Look = {}; // the hero who tries things on
function select(id: string) {
  const who = cast.find((c) => c.id === id) ?? cast[0];
  if (who.id in HEROES) model = who.id;
  pressCast(who.id);
  $('who-role').textContent = who.role;
  $('who-role').style.setProperty('--cor', css(who.color));
  $('who-name').textContent = who.name;
  $('who-text').textContent = who.text;
  $('who-more').setAttribute('href', `/personagens.html#${who.id}`);
  $('who-book').hidden = !(who.id in BOOKS);
  $('who-book').setAttribute('href', `/personagens.html#livro-${who.id}`);
  onStage = who.id;
  stand?.(who.id, look);
}
const pressCast = choices($('cast'), cast.map(({ id, name }) => [id, name.split(',')[0]]), select);

// --- The shop: prices and pay come from the game, and the goods can be tried on by the hero above. ---
$('pay').innerHTML = [
  ['Pegar uma moeda pelo caminho', coins(PAY.coin)],
  ['Derrubar um drone', coins(PAY.drone)],
  ['Derrubar um inimigo de missão', coins(PAY.foe)],
  ['Vencer um vilão', coins(PAY.villain)],
  ['Vencer um vilão pela primeira vez', `mais ${coins(PAY.firstTime)}`],
].map(([what, value]) => `<tr><th scope="row">${what}</th><td>${value}</td></tr>`).join('');
const more = (factor: number) => `${Math.round((factor - 1) * 100)}%`;
$('pay-more').textContent = `Missões e vilões pagam ${more(PAY.level.medio)} a mais no Médio e ${more(PAY.level.dificil)} a mais no Difícil.`;
const deadline = (id: ItemId) => { const { until } = seasonOf(id); return dayOf() <= until ? `Grátis até ${spoken(until)}` : 'Prazo encerrado'; };
// The insignias: the chosen one turns in 3D, as in the profile of the game; the others wait as drawings.
{
  const list = $('medals'), canvas = $('medal-3d') as HTMLCanvasElement, badges = shownOn('badge').filter((id) => !badgeOf(id).party);
  list.innerHTML = badges.map((id) => `<li><button type="button" data-medal="${id}" aria-pressed="false">${picture(itemOf(id))}<b>${itemOf(id).name}</b><span class="soft">${deadline(id)}</span></button></li>`).join('');
  let stage: ReturnType<typeof createStage> | null = null, chosen = badges[0];
  const choose = (id: ItemId) => {
    chosen = id;
    for (const b of list.querySelectorAll<HTMLElement>('[data-medal]')) b.setAttribute('aria-pressed', String(b.dataset.medal === id));
    canvas.setAttribute('aria-label', `Insígnia ${itemOf(id).name} em 3D: arraste para girar`);
    stage?.show(id, true);
  };
  list.addEventListener('click', (e) => { const id = (e.target as HTMLElement).closest<HTMLElement>('[data-medal]')?.dataset.medal; if (id) choose(id as ItemId); });
  choose(chosen);
  // Made when the page gets near it, and it only draws while it is on the screen.
  whenNear(canvas, () => {
    try { stage = createStage(canvas, false, true); } catch { canvas.hidden = true; return; /* no 3D here: the drawings stay */ }
    stage.show(chosen, true);
    new IntersectionObserver(([{ isIntersecting }]) => stage?.run(isIntersecting)).observe(canvas);
  });
}
/** Pale drawings, lost on a light card. */
const PALE: ItemId[] = ['emblema-carcara', 'objeto-drone'];
const dress = () => { for (const b of $('goods').querySelectorAll<HTMLElement>('[data-item]')) b.setAttribute('aria-pressed', String(Object.values(look).includes(b.dataset.item as ItemId))); };
function browse(shelf: string) {
  $('goods-about').textContent = shelf === 'trail' ? 'Cada rastro risca o céu de um jeito no voo rápido. Para ver, só jogando.' : shelf === 'badge' ? `Não se compram: ganha quem termina a temporada no prazo${shownOn('badge').some((id) => badgeOf(id).party) ? ' ou vence a missão da festa' : ''}.` : 'Toque em um item para o herói experimentar em 3D. Toque de novo para tirar.';
  $('goods').innerHTML = shownOn(shelf as Shelf).map((id) => {
    const { name, price } = itemOf(id), inside = `${picture(itemOf(id))}<b>${name}</b><span>${shelf === 'badge' ? deadline(id) : coins(price)}</span>`;
    return `<li>${shelf === 'trail' ? `<div>${inside}</div>` : `<button type="button" data-item="${id}"${PALE.includes(id) ? ' data-dark' : ''}>${inside}</button>`}</li>`;
  }).join('');
  dress();
}
choices($('shelves'), Object.entries(SHELVES), browse)('skin');
browse('skin');
function tryOn(next: Look) {
  look = next;
  dress();
  $('undress').hidden = !Object.values(look).some(Boolean);
  select(model);
}
$('goods').onclick = (e) => {
  const button = (e.target as Element).closest<HTMLElement>('[data-item]');
  if (!button) return;
  const id = button.dataset.item as ItemId, { shelf } = itemOf(id), on = look[shelf] !== id;
  tryOn({ ...look, [shelf]: on ? id : undefined });
  if (on) $('viewer').scrollIntoView({ block: 'center' });
};
$('undress').onclick = () => tryOn({});
select(model);
whenNear($('stage'), () => { stand = createCastStage($('stage')); stand(onStage, look); });
