// Test page: one insignia on the stage of the profile and the shop. medalha.html lists the options in the address.
import { itemsOn } from './shop/catalog.ts';
import { createStage } from './shop/medal-stage.ts';

const query = new URLSearchParams(location.search), all = itemsOn('badge');
const stage = createStage(document.getElementById('medal') as HTMLCanvasElement);
stage.show(all.find((id) => id === query.get('nome')) ?? all[0], !query.has('apagada'));
if (query.has('giro') || query.has('inclina') || query.has('perto')) stage.pose(Number(query.get('giro') ?? 0) * Math.PI / 180, Number(query.get('inclina') ?? 5) * Math.PI / 180, Number(query.get('perto') ?? 1));
