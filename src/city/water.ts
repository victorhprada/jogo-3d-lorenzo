// Pure data: where there is water on the island and around it, and how deep. No three.js or DOM.
import { COAST, CURB, LAKE, SEA_BED, SEA_LEVEL, lakeDistance } from './layout.ts';
import { planes } from './polygon.ts';

/** The park lake lies level with its banks and is deepest in the middle. */
export const LAKE_LEVEL = CURB + 0.03;
export const LAKE_DEPTH = 2.6;

const shore = planes(COAST);
/** How far (x, z) is out in the river; negative on the island. */
export const offshore = (x: number, z: number) => shore.reduce((far, [nx, nz, d]) => Math.max(far, nx * x + nz * z - d), -Infinity);
export const onLand = (x: number, z: number) => offshore(x, z) <= 0;
export const inLake = (x: number, z: number) => lakeDistance(x, z) < 1;
/** The bowl of the lake, which meets the grass at its bank. */
export const lakeBed = (x: number, z: number) => CURB - LAKE_DEPTH * Math.max(0, 1 - lakeDistance(x, z) ** 2);
/** Height of the water surface over (x, z), or -Infinity over dry land. Piers and bridges stand in the river. */
export const waterLevel = (x: number, z: number) => (inLake(x, z) ? LAKE_LEVEL : onLand(x, z) ? -Infinity : SEA_LEVEL);
/** What lies under the water, or the flat island. */
export const bedLevel = (x: number, z: number) => (inLake(x, z) ? lakeBed(x, z) : onLand(x, z) ? 0 : SEA_BED);
export { LAKE, SEA_BED, SEA_LEVEL };
