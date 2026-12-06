/** Document-local scene example host. Storage is read-only and progress is transient. */
import { loadDefaultCanon } from './runtime/src/storage/default-canon.js';
import { loadTravelers } from './play/night-grove/logic.js';
import { createSceneWorld } from './admin/scene-world.js';
import { editorSnapshot, validateScene } from './admin/scene-model.js';
import { createRoomView } from './play/first-steps/view.js';

export async function mountSceneExample(project, input) {
  const $ = id => document.getElementById(id);
  const canvas = $('scene'), select = $('travelers'), enter = $('enter'), status = $('status');
  const keys = new Set();
  const storage = Object.freeze({ getItem: key => globalThis.localStorage.getItem(key) });
  const query = new URLSearchParams(location.search);
  const origin = query.get('canonOrigin') ?? undefined;
  if (origin !== undefined) {
    const link = new URL($('creator').href);
    link.searchParams.set('canonOrigin', origin);
    $('creator').href = link.href;
  }
  $('title').textContent = project.title;
  $('intro').textContent = project.intro;
  $('law').textContent = project.law.statement;
  $('law-detail').textContent = project.law.description;
  let view, world, previous = null, elapsed = 0, frame;
  const clear = () => { keys.clear(); previous = null; elapsed = 0; };
  try {
    const scene = validateScene(input);
    view = createRoomView(canvas);
    view.orbit(-.35);
    view.zoom(1.15);
    view.render(editorSnapshot(scene));
    addEventListener('pagehide', () => { cancelAnimationFrame(frame); view.dispose(); }, { once: true });
    const canon = await loadDefaultCanon({ origin });
    const travelers = loadTravelers(canon, storage);
    for (const traveler of travelers) select.add(new Option(traveler.name, traveler.id));
    select.disabled = travelers.length < 2;
    enter.disabled = !travelers.length;
    status.textContent = travelers.length ? 'Choose a saved traveler. Nothing is saved here.' : 'No saved traveler yet. Create one in the traveler creator, then return.';
    const paint = snapshot => {
      const player = snapshot.entities.find(entity => entity.identity === world.player);
      canvas.dataset.position = JSON.stringify(player.position);
      view.render(snapshot, world.player);
    };
    enter.onclick = () => {
      try {
        const traveler = travelers.find(candidate => candidate.id === select.value);
        if (!traveler) return;
        world = createSceneWorld(scene, traveler, canon);
        clear();
        paint(world.snapshot());
        enter.textContent = 'Restart';
        status.textContent = traveler.name + ' · WASD or movement buttons to walk. Drag to orbit. Nothing is saved.';
      } catch (error) { world = null; status.textContent = error.message; }
    };
    select.onchange = () => {
      world = null;
      clear();
      delete canvas.dataset.position;
      view.render(editorSnapshot(scene));
      enter.textContent = 'Enter';
      status.textContent = 'Enter with this saved traveler.';
    };
    addEventListener('keydown', event => {
      const key = event.key.toLowerCase();
      if (world && !event.altKey && !event.ctrlKey && !event.metaKey && !event.target.matches('input,select,textarea') && 'wasd'.includes(key) && key.length === 1) {
        event.preventDefault(); keys.add(key);
      }
    });
    addEventListener('keyup', event => keys.delete(event.key.toLowerCase()));
    addEventListener('blur', clear);
    document.addEventListener('visibilitychange', clear);
    for (const button of document.querySelectorAll('[data-walk]')) {
      const key = button.dataset.walk;
      button.onpointerdown = event => { keys.add(key); button.setPointerCapture(event.pointerId); };
      for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(event, () => keys.delete(key));
      button.onclick = event => { if (world && event.detail === 0) paint(world.step(new Set([key]))); };
    }
    function animate(now) {
      if (world && !document.hidden) {
        if (previous !== null) elapsed += Math.min(250, now - previous);
        while (elapsed >= scene.tick) {
          paint(world.step(keys));
          elapsed -= scene.tick;
        }
      }
      previous = now;
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  } catch (error) { status.textContent = error.message; }
}
