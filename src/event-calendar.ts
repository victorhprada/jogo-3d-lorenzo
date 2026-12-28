// The calendar of special events: a month at a time, the list of what comes and the card of the chosen one.
import { showEvent } from './event-card.ts';
import { EVENT_IDS, EVENTS, inOrder, turnOf, type EventId } from './events.ts';
import { watchVersion } from './offline/offline.ts';
import { calm, startThemes } from './release-base.ts';
import { dayOf, spoken } from './shop/badges.ts';

const $ = (id: string) => document.getElementById(id)!;
startThemes();
watchVersion();
const now = new Date(), order = inOrder(now), paint = (id: EventId) => `--cor: var(${EVENTS[id].color})`;
/** Months ahead of this one that the calendar goes to: a whole year, so that every event is there. */
const AHEAD = 12;
let ahead = 0, chosen: EventId;

/** Which event a day belongs to, on any year. */
const eventOn = (day: Date) => EVENT_IDS.find((id) => turnOf(id, day).on);
function showMonth(next: number) {
  ahead = Math.min(AHEAD, Math.max(0, next));
  const first = new Date(now.getFullYear(), now.getMonth() + ahead, 1), days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), name = first.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  $('month-name').textContent = name[0].toUpperCase() + name.slice(1);
  const cells = [...Array.from({ length: first.getDay() }, () => '<td></td>'), ...Array.from({ length: days }, (_, i) => {
    const day = new Date(first.getFullYear(), first.getMonth(), i + 1), id = eventOn(day), today = dayOf(day) === dayOf(now) ? ' aria-current="date"' : '';
    return `<td>${id ? `<button type="button" data-event="${id}" style="${paint(id)}" aria-pressed="${id === chosen}"${today} aria-label="${spoken(dayOf(day))}, ${EVENTS[id].name}">${i + 1}</button>` : `<span${today}>${i + 1}</span>`}</td>`;
  })];
  while (cells.length < 42) cells.push('<td></td>'); // always six weeks, so that nothing jumps
  $('days').innerHTML = Array.from({ length: 6 }, (_, week) => `<tr>${cells.slice(week * 7, week * 7 + 7).join('')}</tr>`).join('');
  // Not `disabled`, which would throw the focus away under the finger.
  $('before').setAttribute('aria-disabled', String(ahead === 0));
  $('after').setAttribute('aria-disabled', String(ahead === AHEAD));
}
function choose(id: EventId, open = true) {
  const again = id === chosen;
  chosen = id;
  for (const b of document.querySelectorAll<HTMLElement>('[data-event]')) b.setAttribute('aria-pressed', String(b.dataset.event === id));
  if (!again) showEvent($('event'), id);
  if (open && $('event').getBoundingClientRect().top > innerHeight * 0.7) $('event').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
}

$('events').innerHTML = order.map((id) => {
  const { start, end, on } = turnOf(id, now), last = dayOf(new Date(end.getTime() - 1)), left = Math.ceil((start.getTime() - now.getTime()) / 86400000);
  return `<li><button type="button" data-event="${id}" style="${paint(id)}" aria-pressed="false"><b>${EVENTS[id].name}</b><span class="soft">${start.getMonth() === new Date(end.getTime() - 1).getMonth() ? start.getDate() : spoken(dayOf(start))} a ${spoken(last)}</span><em>${on ? 'Agora' : left === 1 ? 'Amanhã' : left > 60 ? `Em ${Math.round(left / 30.4)} meses` : `Em ${left} dias`}</em></button></li>`;
}).join('');
$('before').onclick = () => showMonth(ahead - 1);
$('after').onclick = () => showMonth(ahead + 1);
document.querySelector('.year')!.addEventListener('click', (e) => {
  const button = (e.target as Element).closest<HTMLElement>('[data-event]');
  if (!button) return;
  const id = button.dataset.event as EventId;
  if (button.closest('#events')) { const { start, on } = turnOf(id, now); if (!on) showMonth((start.getFullYear() - now.getFullYear()) * 12 + start.getMonth() - now.getMonth()); else showMonth(0); }
  choose(id);
});
choose(EVENT_IDS.find((id) => id === location.hash.slice(1)) ?? order[0], false);
showMonth(0);
