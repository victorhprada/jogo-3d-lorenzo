// The history of versions: what each approved pull request brought, by day, with a choice of subject.
import { watchVersion } from './offline/offline.ts';
import { choices, startThemes } from './release-base.ts';
import { dayOf } from './shop/badges.ts';
import { AREAS, VERSIONS, type Area } from './versions.ts';

const $ = (id: string) => document.getElementById(id)!;
/** Noon, so that no time zone moves it to another day. */
const date = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

function show(area: string) {
  const seen = VERSIONS.filter((version) => dayOf() >= (version.from ?? '') && (area === 'tudo' || version.area === area));
  $('versions').innerHTML = [...new Set(seen.map(({ day }) => day))].map((day) => `<div class="day"><h2><time datetime="${day}">${date(day)}</time></h2><div class="stack">${seen.filter((version) => version.day === day).map(({ pull, title, area, news }) => `<article class="card version"><span class="soft">${AREAS[area]}</span><h3>${title}</h3><ul>${news.map((line) => `<li>${line}</li>`).join('')}</ul><span class="soft">Pull request ${pull}</span></article>`).join('')}</div></div>`).join('');
}
startThemes();
watchVersion();
choices($('areas'), [['tudo', 'Tudo'], ...Object.entries(AREAS) as [Area, string][]], show)('tudo');
show('tudo');
