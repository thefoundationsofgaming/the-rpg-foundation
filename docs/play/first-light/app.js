import { mountSceneExample } from '../../scene-example.js';
import { project, scene, lightSteps } from './data.js';

/**
 * Resolve the last entered display step from ordered authoring data.
 * @param {number} z World depth reported by the scene host.
 * @param {{fromZ:number,brightness:number,blue:number}[]} steps Ascending thresholds.
 * @returns {string} A canvas filter, or the normal view outside the bands.
 */
export function depthFilter(z, steps = lightSteps) {
  const step = steps.findLast(entry => z >= entry.fromZ);
  if (!step) return 'none';
  // Color the existing pixels; neither scene materials nor simulation state change.
  return 'sepia(' + step.blue + ') hue-rotate(175deg) brightness(' + step.brightness + ')';
}

/** Observe the host's existing position signal without changing its render loop. */
async function mount() {
  const canvas = document.getElementById('scene');
  const update = () => {
    const at = JSON.parse(canvas.dataset.position ?? 'null');
    const filter = depthFilter(at?.z);
    if (canvas.style.filter !== filter) canvas.style.filter = filter;
  };
  const observer = new MutationObserver(update);
  observer.observe(canvas, { attributes: true, attributeFilter: ['data-position'] });
  addEventListener('pagehide', () => observer.disconnect(), { once: true });
  await mountSceneExample(project, scene);
}

if (typeof document !== 'undefined') await mount();
