import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { canon } from '../src/storage/default-canon.js';
import { validateScene } from '../docs/admin/scene-model.js';
import { createSceneWorld } from '../docs/admin/scene-world.js';
import { createCharacters } from '../docs/play/characters.js';
import { loadTravelers } from '../docs/play/night-grove/logic.js';
import { project, scene } from '../docs/play/first-light/data.js';

test('First Light example: makers can discover and open the registered example', async () => {
  const landing = new URL('../docs/index.html', import.meta.url);
  const listing = await readFile(landing, 'utf8');
  const anchor = [...listing.matchAll(/href="([^"]+)"[^>]*>See First Light →<\/a>/g)];
  assert.equal(anchor.length, 1);
  assert.equal(anchor[0][1], 'play/' + project.id + '/');
  const page = await readFile(new URL(anchor[0][1] + 'index.html', landing), 'utf8');
  assert.match(page, /<title>First Light · The RPG Foundation<\/title>/);
  assert.match(page, /type="module" src="\.\/app\.js"/);
});

test('First Light example: authored road, gate and flame validate and a saved traveler can walk', () => {
  assert.deepEqual(validateScene(scene), scene);
  const landmarks = Object.fromEntries(scene.entities.map(entity => [entity.id, entity]));
  assert.ok(landmarks['dusk-road']);
  assert.ok(scene.spawn.z > landmarks['village-gate'].position.z);
  assert.ok(landmarks['village-gate'].position.z > landmarks['great-flame'].position.z);
  assert.ok(scene.entities.every(entity => entity.behavior === null));
  let raw;
  const storage = { getItem: () => raw ?? null, setItem: (_key, value) => { raw = value; } };
  createCharacters({ canon, storage }).create('Aster', 'human', 'warrior');
  const saved = raw;
  const [traveler] = loadTravelers(canon, { getItem: storage.getItem });
  const world = createSceneWorld(scene, traveler, canon);
  const position = () => world.snapshot().entities.find(entity => entity.identity === world.player).position;
  assert.deepEqual(position(), scene.spawn);
  for (let i = 0; i < 48; i++) world.step(new Set(['w']));
  assert.ok(position().z < landmarks['village-gate'].position.z);
  assert.equal(raw, saved);
});

test('First Light example: the law is plain project data, outside scene execution', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(project)), project);
  assert.equal(project.law.statement, 'Light takes the past; the dark keeps it.');
  assert.match(project.law.description, /costs memories/);
  assert.ok(!Object.hasOwn(scene, 'law'));
});
