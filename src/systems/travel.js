/**
 * Pure scene-exit detection. No clock, renderer, scene loading or state writes.
 * @module systems/travel
 */
import { copyData, freezeData } from '../core/data.js';

const axes = ['x', 'y', 'z'];
const bounds = [['x', 'minX', 'maxX'], ['z', 'minZ', 'maxZ']];
const shape = (v, keys) => v && Object.getPrototypeOf(v) === Object.prototype
  && Reflect.ownKeys(v).length === keys.length && keys.every(k => Object.hasOwn(v, k));
const point = v => shape(v, axes) && axes.every(k => Number.isFinite(v[k]));

/**
 * Compile the optional scene.exits array into a per-segment detector.
 * Each exit is { zone: { minX, maxX, minZ, maxZ }, targetSceneId, entry }.
 * Zones are open axis-aligned XZ rectangles, independent of height. Entry
 * is a finite { x, y, z } placement. The caller resolves the target ID.
 * Omitted/empty exits always return null, without inspecting the segment.
 * @param {object[]|undefined} exits Scene exit declarations in tie-break order.
 * @returns {function(object, object): (object|null)} Detect on actual movement
 *   from one world point to another; return a frozen { targetSceneId, entry,
 *   crossing, fraction, cancelTransit: true } at the earliest entry, or null.
 *   The caller must stop at crossing and discard remaining transit before
 *   applying travel. This detector neither moves nor enrolls anything.
 * @throws {TypeError} Unsupported or malformed declarations or active segments.
 */
export function createTravelDetector(exits) {
  if (exits === undefined) return () => null;
  if (!Array.isArray(exits)) throw new TypeError('Scene exits must be an array');
  let declarations;
  try { declarations = copyData(exits); }
  catch { throw new TypeError('Scene exits must be plain finite data'); }
  for (const [i, exit] of declarations.entries()) {
    if (!shape(exit, ['zone', 'targetSceneId', 'entry'])) {
      throw new TypeError('Exit ' + i + ' requires zone, targetSceneId and entry');
    }
    if (!shape(exit.zone, ['minX', 'maxX', 'minZ', 'maxZ'])
      || !bounds.every(([, min, max]) => Number.isFinite(exit.zone[min])
        && Number.isFinite(exit.zone[max]) && exit.zone[min] < exit.zone[max])) {
      throw new TypeError('Exit ' + i + ' zone must be an axis-aligned XZ rectangle');
    }
    if (typeof exit.targetSceneId !== 'string' || !exit.targetSceneId.trim()) {
      throw new TypeError('Exit ' + i + ' requires a targetSceneId');
    }
    if (!point(exit.entry)) throw new TypeError('Exit ' + i + ' entry must be a finite XYZ point');
  }
  if (!declarations.length) return () => null;
  freezeData(declarations);

  return (from, to) => {
    if (!point(from) || !point(to)) throw new TypeError('Travel segment requires finite XYZ points');
    const delta = Object.fromEntries(axes.map(k => [k, to[k] - from[k]]));
    if (!axes.every(k => Number.isFinite(delta[k]))) throw new TypeError('Travel segment delta must be finite');
    let best = null;
    for (const { zone, targetSceneId, entry } of declarations) {
      // Starting inside (e.g. a reciprocal arrival) is not a new entry.
      if (bounds.every(([k, min, max]) => zone[min] < from[k] && from[k] < zone[max])) continue;
      let start = 0, end = 1;
      for (const [k, min, max] of bounds) {
        if (!delta[k]) {
          if (from[k] <= zone[min] || from[k] >= zone[max]) { end = -1; break; }
          continue;
        }
        const a = (zone[min] - from[k]) / delta[k], b = (zone[max] - from[k]) / delta[k];
        start = Math.max(start, Math.min(a, b));
        end = Math.min(end, Math.max(a, b));
      }
      // A graze or endpoint touch has no interior interval. A next segment
      // starting on the boundary and moving inward can enter at fraction zero.
      if (start >= end || (best && start >= best.fraction)) continue;
      const crossing = Object.fromEntries(axes.map(k => [k, from[k] + delta[k] * start]));
      // Like ground clipping, correct rounding only at the computed boundary.
      for (const [k, min, max] of bounds) crossing[k] = Math.max(zone[min], Math.min(zone[max], crossing[k]));
      best = { targetSceneId, entry, crossing, fraction: start, cancelTransit: true };
    }
    return best && freezeData(best);
  };
}
