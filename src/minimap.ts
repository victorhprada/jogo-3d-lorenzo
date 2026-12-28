import type { Vector3 } from 'three';
import { BRIDGE, COAST, createLayout, GROUND, LAKE, NATAL } from './city/layout.ts';
import type { Poly } from './city/polygon.ts';
import { isVillain, KINDS } from './missions/missions.ts';
import type { Beacon, Kind } from './missions/missions.ts';

/** Metres from the hero to the edge of the map; missions up to NEARBY wait on the rim as small dots, villains from any distance as crosses. */
const RADIUS = 275, NEARBY = 600;
/** The city image: pixels per metre (about one per screen pixel at 160 px and density 2) and half its side in metres. */
const DETAIL = 0.6, REACH = BRIDGE.end;
const INK = '#16143a', IVORY = '#f6ead4', AMBER = '#ffb547', COIN = '#ffd84a';
const PAINTS = { water: '#1f5078', street: NATAL ? '#e4ebf3' : '#a9a3b4', block: '#3d3c62', green: NATAL ? '#bcd6cc' : '#3f7d56', promenade: '#75708a' };

/** Offset from the hero in metres -> offset from the map centre (y down, camera direction up), kept within rim. */
export function project(dx: number, dz: number, yaw: number, scale: number, rim: number): [number, number] {
  const k = Math.min(scale, rim / Math.hypot(dx, dz)), c = Math.cos(yaw) * k, s = Math.sin(yaw) * k;
  return [dx * c - dz * s, dx * s + dz * c];
}

/** The whole island from above, with its centre in the middle. The release page draws it with colours of its own. */
export function drawCity({ water, street, block, green, promenade } = PAINTS, detail = DETAIL) {
  const { grounds, bridges } = createLayout(), city = document.createElement('canvas'), ctx = city.getContext('2d')!;
  city.width = city.height = 2 * REACH * detail;
  ctx.setTransform(detail, 0, 0, detail, REACH * detail, REACH * detail);
  const fill = (p: Poly, color: string) => {
    ctx.beginPath();
    for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.fillStyle = color;
    ctx.fill();
  };
  fill(COAST, street); // the streets are what the grounds leave uncovered
  for (const { p, style } of grounds) fill(p, style === GROUND.park || style === GROUND.lawn ? green : style === GROUND.promenade ? promenade : block);
  ctx.beginPath();
  ctx.ellipse(LAKE.x, LAKE.z, LAKE.rx, LAKE.rz, 0, 0, Math.PI * 2);
  ctx.fillStyle = water;
  ctx.fill();
  ctx.fillStyle = street;
  for (const { side, z } of bridges) ctx.fillRect(side > 0 ? BRIDGE.start : -BRIDGE.end, z - BRIDGE.half, BRIDGE.end - BRIDGE.start, BRIDGE.half * 2);
  return city;
}

export function createMinimap(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!, city = drawCity();
  const colors = Object.fromEntries(Object.entries(KINDS).map(([kind, { color }]) => [kind, `#${color.toString(16).padStart(6, '0')}`])) as Record<Kind, string>;

  /** Fills and outlines the current path. */
  const paint = (color: string) => { ctx.fillStyle = color; ctx.stroke(); ctx.fill(); };

  /** Noel is marked by his hat. */
  function hat(x: number, y: number) {
    ctx.beginPath();
    ctx.moveTo(x - 7, y + 3);
    ctx.quadraticCurveTo(x - 5, y - 9, x + 2, y - 9);
    ctx.quadraticCurveTo(x + 8, y - 8, x + 9, y - 1);
    ctx.quadraticCurveTo(x + 5, y - 4, x + 7, y + 3);
    ctx.closePath();
    paint('#e3202a');
    ctx.beginPath();
    ctx.roundRect(x - 9, y + 2, 18, 5, 2.5);
    paint('#ffffff');
    ctx.beginPath();
    ctx.arc(x + 9, y - 1, 2.8, 0, Math.PI * 2);
    paint('#ffffff');
  }

  return {
    update(at: Vector3, yaw: number, beacons: Beacon[], active: Kind | null, target: Vector3 | null, coins: Vector3[]) {
      const size = canvas.clientWidth, density = Math.min(devicePixelRatio, 2), pixels = Math.round(size * density);
      if (!pixels) return;
      if (canvas.width !== pixels) canvas.width = canvas.height = pixels;
      const half = size / 2, scale = half / RADIUS, rim = half - 11;

      // The round clip is the canvas's own border-radius.
      ctx.setTransform(density, 0, 0, density, pixels / 2, pixels / 2);
      ctx.fillStyle = PAINTS.water;
      ctx.fillRect(-half, -half, size, size);
      ctx.save();
      ctx.rotate(yaw);
      ctx.scale(scale, scale);
      ctx.drawImage(city, -REACH - at.x, -REACH - at.z, REACH * 2, REACH * 2);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(0, 0, half - 1, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = `${IVORY}99`;
      ctx.stroke();

      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const [nx, ny] = project(0, -RADIUS * 2, yaw, scale, rim);
      ctx.strokeText('N', nx, ny);
      ctx.fillStyle = IVORY;
      ctx.fillText('N', nx, ny);

      for (const { x, z } of coins) {
        if (Math.hypot(x - at.x, z - at.z) * scale > rim) continue;
        ctx.beginPath();
        ctx.arc(...project(x - at.x, z - at.z, yaw, scale, rim), 2, 0, Math.PI * 2);
        ctx.fillStyle = COIN;
        ctx.fill();
      }

      if (!active) for (const { kind, position } of beacons) {
        const away = Math.hypot(position.x - at.x, position.z - at.z);
        const villain = isVillain(kind);
        if (away > NEARBY && !villain) continue;
        const [x, y] = project(position.x - at.x, position.z - at.z, yaw, scale, rim);
        if (kind === 'noel') { hat(x, y); continue; }
        if (villain) {
          ctx.beginPath();
          for (const s of [1, -1]) { ctx.moveTo(x - 4.5, y - 4.5 * s); ctx.lineTo(x + 4.5, y + 4.5 * s); }
          for (const [width, color] of [[7, INK], [3.5, colors[kind]]] as const) { ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke(); }
          ctx.lineWidth = 3;
          ctx.strokeStyle = INK;
          continue;
        }
        ctx.beginPath();
        ctx.arc(x, y, away * scale > rim ? 3 : 4.5, 0, Math.PI * 2);
        paint(colors[kind]);
      }
      if (target) {
        const [x, y] = project(target.x - at.x, target.z - at.z, yaw, scale, rim);
        ctx.beginPath();
        ctx.moveTo(x, y - 7);
        ctx.lineTo(x + 6, y);
        ctx.lineTo(x, y + 7);
        ctx.lineTo(x - 6, y);
        ctx.closePath();
        paint(AMBER);
      }

      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(6, 6);
      ctx.lineTo(0, 3);
      ctx.lineTo(-6, 6);
      ctx.closePath();
      paint(IVORY);
    },
  };
}
