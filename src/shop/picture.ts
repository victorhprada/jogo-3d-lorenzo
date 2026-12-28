// Small drawings of what the shop sells, for the shop itself and for the release page.
import type { Item } from './catalog.ts';

const css = (color: number) => `#${color.toString(16).padStart(6, '0')}`;
const svg = (inside: string) => `<svg viewBox="0 0 100 100" aria-hidden="true">${inside}</svg>`;
const SHIPS = {
  drone: '<g fill="none" stroke="PAINT" stroke-width="6"><circle cx="50" cy="20" r="14"/><circle cx="22" cy="70" r="14"/><circle cx="78" cy="70" r="14"/></g><circle cx="50" cy="52" r="16" fill="PAINT"/><circle cx="50" cy="52" r="7" fill="GLOW"/>',
  ferrao: '<path fill="PAINT" d="M44 40 6 78 40 62ZM56 40 94 78 60 62Z"/><path fill="#b9bdc9" d="M50 6 62 40 57 74 50 96 43 74 38 40Z"/><path fill="GLOW" d="M45 28h10v5H45z"/>',
  couracado: '<path fill="PAINT" d="M8 34h16v40H8zM76 34h16v40H76z"/><path fill="#b9bdc9" d="M34 10h32l14 22v44L66 90H34L20 76V32Z"/><circle cx="50" cy="52" r="13" fill="PAINT"/><path fill="GLOW" d="M36 18h28v5H36z"/>',
};

export function picture(item: Item) {
  if (item.shelf === 'skin') return svg(`<path fill="${css(item.trim)}" d="M50 6C24 6 14 24 14 46v20l12 20 12 8h24l12-8 12-20V46C86 24 76 6 50 6Z"/><path fill="${css(item.main)}" d="M10 28q40-14 80 0v17q-40-11-80 0z"/><path fill="#0b0c18" d="M18 48q32-8 64 0v12L68 72H32L18 60z"/><path fill="none" stroke="#7fdcff" stroke-width="4" d="M20 62l12 11h36l12-11"/>`);
  if (item.shelf === 'emblem') return svg(`<g transform="translate(6 6) scale(.88)" stroke-linejoin="round"><path fill="#b9771a" stroke="#b9771a" stroke-width="12" d="${item.path}"/><path fill="#ffcf5c" stroke="#ffcf5c" stroke-width="7" d="${item.path}"/><path fill="${css(item.color)}" d="${item.path}"/></g>`);
  if (item.shelf === 'badge') {
    const star = Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * Math.PI * 2, r = i % 2 ? 42 : 50; return `${(50 + Math.sin(a) * r).toFixed(1)} ${(50 - Math.cos(a) * r).toFixed(1)}`; }).join(' ');
    return svg(`<path fill="#ffbf45" d="M${star}Z"/><circle cx="50" cy="50" r="40" fill="#b9771a"/><circle cx="50" cy="50" r="37" fill="${css(item.enamel)}"/><g transform="translate(23 23) scale(.54)">${item.art.map(([path, color]) => `<path fill="${css(color)}" d="${path}"/>`).join('')}</g>`);
  }
  if (item.shelf === 'object') return svg(SHIPS[item.ship].replaceAll('PAINT', css(item.paint)).replaceAll('GLOW', css(item.glow)));
  return `<i style="background: linear-gradient(90deg, transparent, ${item.style === 'rainbow' ? '#ff3b3b, #ffb21a, #f7ff3b, #35ff7a, #2f9dff, #a866ff' : item.second ? `${css(item.second)}, ${css(item.color)}` : css(item.color)})"></i>`;
}
