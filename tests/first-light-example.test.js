import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { canon } from '../src/storage/default-canon.js';
import { validateScene } from '../docs/admin/scene-model.js';
import { createSceneWorld, createSceneDialogue } from '../docs/admin/scene-world.js';
import { createCharacters } from '../docs/play/characters.js';
import { loadTravelers } from '../docs/play/night-grove/logic.js';
import { depthFilter } from '../docs/play/first-light/app.js';
import { project, scene, lightSteps } from '../docs/play/first-light/data.js';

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
  assert.ok(scene.entities.filter(entity => ![project.dialogue, ...project.dialogues].some(binding => binding.entity === entity.id)).every(entity => entity.behavior === null));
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

function openingWorld() {
  let raw;
  const storage = { getItem: () => raw ?? null, setItem: (_key, value) => { raw = value; } };
  createCharacters({ canon, storage }).create('Aster', 'human', 'warrior');
  const [traveler] = loadTravelers(canon, { getItem: storage.getItem });
  return createSceneWorld(scene, traveler, canon, project);
}

test('First Light: the stranger mind assembles and waits near the gate', () => {
  const world = openingWorld();
  const authored = scene.entities.find(entity => entity.id === project.dialogue.entity);
  const gate = scene.entities.find(entity => entity.id === 'village-gate');
  const npc = world.step(new Set()).entities.find(entity => entity.identity === world.authored.get(authored.id));
  assert.equal(authored.name, 'the stranger');
  assert.equal(scene.behaviors[authored.behavior].graph.states[0].intent.type, 'wait');
  assert.ok(npc.mind);
  assert.deepEqual(npc.position, authored.position);
  assert.ok(Math.hypot(npc.position.x - gate.position.x, npc.position.z - gate.position.z) < 3);
});

test('First Light: nearby dialogue opens and tells what the crossing took', () => {
  const world = openingWorld();
  const talk = createSceneDialogue(scene, project.dialogue);
  assert.equal(talk.begin(world, world.snapshot()), null);
  for (let i = 0; i < 48 && !talk.nearby(world, world.snapshot()); i++) world.step(new Set(['w']));
  const greeting = talk.begin(world, world.snapshot());
  assert.equal(greeting.speaker, 'the stranger');
  assert.match(greeting.lines.join(' '), /both came out of the woods tonight/);
  const crossing = talk.choose(greeting.choices[0].key);
  assert.match(crossing.lines.join(' '), /light.*took my memories/);
  assert.equal(crossing.terminal, true);
  assert.equal(talk.begin(world, world.snapshot()).nodeKey, greeting.nodeKey);
});

test('First Light: dialogue data rejects a missing speaker binding and dangling choice', () => {
  const binding = JSON.parse(JSON.stringify(project.dialogue));
  assert.deepEqual(binding, project.dialogue);
  assert.throws(() => createSceneDialogue(scene, { ...binding, entity: 'not-placed' }), /authored entity/);
  binding.tree.nodes[0].choices[0].next = 'missing';
  assert.throws(() => createSceneDialogue(scene, binding), /Dangling dialogue node/);
});

// Fixed-step walking makes the route independent of the browser frame rate.
test('First Light village: the centerline leads through the gate to the square and hearth', () => {
  const world = openingWorld();
  for (const id of ['village-gate', 'village-square', 'great-flame', 'mara', 'oren']) {
    assert.ok(world.snapshot().entities.some(entity => entity.identity === world.authored.get(id)), id);
  }
  walkUntil(world, 'w', at => at.z <= -6);
  const at = travelerPosition(world);
  assert.ok(at.z < -3 && at.z > -11);
});

/** Read the latest authoritative traveler position for route assertions. */
function travelerPosition(world) {
  return world.snapshot().entities.find(entity => entity.identity === world.player).position;
}

/** Walk in a single direction without relying on a particular tick stride. */
function walkUntil(world, key, arrived) {
  for (let i = 0; i < 300 && !arrived(travelerPosition(world)); i++) world.step(new Set([key]));
  assert.ok(arrived(travelerPosition(world)), 'traveler reached the expected coordinate');
}

for (const [id, name, side] of [['mara', 'Mara', 'a'], ['oren', 'Oren', 'd']]) {
  test('First Light village: ' + name + ' assembles a mind and opens a greeting', () => {
    const world = openingWorld();
    const binding = project.dialogues.find(candidate => candidate.entity === id);
    const talk = createSceneDialogue(scene, binding);
    const authored = scene.entities.find(entity => entity.id === id);
    const npc = world.step(new Set()).entities.find(entity => entity.identity === world.authored.get(id));
    assert.ok(npc.mind);
    assert.deepEqual(npc.position, authored.position);
    assert.equal(talk.begin(world, world.snapshot()), null);
    walkUntil(world, 'w', at => at.z <= authored.position.z);
    walkUntil(world, side, at => Math.abs(at.x - authored.position.x) < 0.35);
    const node = talk.begin(world, world.snapshot());
    assert.equal(node?.speaker, name);
    assert.equal(node.lines.length, 2);
    assert.equal(node.terminal, true);
  });
}

/** Verify each doorway against the same scene and movement authority used in play. */
for (const [roomId, npcId, speaker, side] of [["lantern-room","lina","Lina","a"],["bake-room","tess","Tess","d"],["telling-room","iven","Iven",null]]) {
  test('First Light interiors: ' + roomId + ' assembles and opens ' + speaker + ' greeting', () => {
    assert.deepEqual(validateScene(scene), scene);
    const world = openingWorld();
    const room = scene.entities.find(entity => entity.id === roomId);
    const authored = scene.entities.find(entity => entity.id === npcId);
    const placed = id => world.snapshot().entities.find(entity => entity.identity === world.authored.get(id));
    assert.deepEqual(placed(roomId).position, room.position);
    const pieces = Object.fromEntries(scene.recipes[room.appearance].pieces.map(piece => [piece.id, piece]));
    for (const id of ['floor', 'back', 'left-wall', 'right-wall', 'left-jamb', 'right-jamb', 'lintel', 'lamp']) assert.ok(pieces[id], id);
    const left = pieces['left-jamb'], right = pieces['right-jamb'];
    assert.ok(left.position[0] + left.args[0] / 2 < 0);
    assert.ok(right.position[0] - right.args[0] / 2 > 0);
    assert.ok(pieces.lintel.position[1] - pieces.lintel.args[1] / 2 > 1.5);
    assert.ok(pieces.lamp.position[2] < left.position[2]);
    // The first tick publishes the mind in the scene snapshot.
    world.step(new Set());
    assert.ok(placed(npcId).mind);
    assert.deepEqual(placed(npcId).position, authored.position);
    const talk = createSceneDialogue(scene, project.dialogues.find(binding => binding.entity === npcId));
    // Cross the gate and line up with the gap before moving into the room.
    walkUntil(world, 'w', at => at.z <= -7);
    if (side) walkUntil(world, side, at => Math.abs(at.x - room.position.x) < 0.3);
    assert.equal(talk.begin(world, world.snapshot()), null);
    walkUntil(world, 'w', at => at.z <= authored.position.z);
    const node = talk.begin(world, world.snapshot());
    assert.equal(node?.speaker, speaker);
    assert.equal(node.lines.length, 2);
    assert.equal(node.terminal, true);
  });
}

/** Read a placed entity from the authoritative scene snapshot, not its recipe alone. */
function placedAt(world, id) {
  return world.snapshot().entities.find(entity => entity.identity === world.authored.get(id));
}

test('First Light woods: continuous ground, narrowing track and trees assemble', () => {
  const world = openingWorld();
  const earth = scene.recipes.ground.pieces[0];
  const road = scene.recipes.road.pieces[0];
  const [shoulder, track] = scene.recipes.path.pieces;
  const roadEnd = placedAt(world, 'dusk-road').position.z + road.position[2] + road.args[2] / 2;
  // Meet edge to edge on the existing road surface, without a new scene.
  assert.equal(roadEnd, shoulder.position[2] - shoulder.args[2] / 2);
  assert.equal(shoulder.position[2] + shoulder.args[2] / 2, track.position[2] - track.args[2] / 2);
  assert.ok(road.args[0] > shoulder.args[0] && shoulder.args[0] > track.args[0]);
  assert.ok(earth.position[2] + earth.args[2] / 2 >= track.position[2] + track.args[2] / 2);
  assert.ok(placedAt(world, 'woodland-path'));
  const trees = scene.entities.filter(entity => entity.appearance === 'woodland-tree');
  assert.equal(trees.length, 7);
  assert.deepEqual(scene.recipes['woodland-tree'].pieces.map(piece => piece.id), ['trunk', 'canopy', 'crown']);
  for (const tree of trees) assert.deepEqual(placedAt(world, tree.id).position, tree.position);
  // Allow separate command and transit ticks across the full continuous route.
  for (let i = 0; i < 200 && travelerPosition(world).z < 25; i++) world.step(new Set(['s']));
  assert.ok(travelerPosition(world).z >= 25);
});

test('First Light woods: authored display steps apply at depth and reverse', () => {
  const world = openingWorld();
  assert.equal(depthFilter(travelerPosition(world).z), 'none');
  for (const step of lightSteps) {
    walkUntil(world, 's', at => at.z >= step.fromZ);
    assert.equal(depthFilter(travelerPosition(world).z),
      'sepia(' + step.blue + ') hue-rotate(175deg) brightness(' + step.brightness + ')');
  }
  walkUntil(world, 'w', at => at.z < lightSteps[0].fromZ);
  assert.equal(depthFilter(travelerPosition(world).z), 'none');
});

test('First Light woods: the original passive glimmer remains beside the track', () => {
  const world = openingWorld();
  const glimmers = scene.entities.filter(entity => entity.appearance === 'kept-glimmer');
  assert.equal(glimmers.length, 3);
  const glimmer = glimmers.find(entity => entity.id === "kept-glimmer");
  assert.deepEqual(placedAt(world, glimmer.id).position, { x: 1.05, y: 0, z: 22 });
  assert.equal(glimmer.behavior, null);
  assert.deepEqual(glimmer.poolKeys, []);
  assert.ok(![project.dialogue, ...project.dialogues].some(binding => binding.entity === glimmer.id));
});

test('First Light woods: scene and mood authoring data are valid', () => {
  assert.deepEqual(validateScene(scene), scene);
  assert.deepEqual(JSON.parse(JSON.stringify(lightSteps)), lightSteps);
  let prior = { fromZ: scene.spawn.z, brightness: 1, blue: 0 };
  for (const step of lightSteps) {
    assert.ok(Number.isFinite(step.fromZ) && step.fromZ > prior.fromZ);
    assert.ok(step.brightness > 0 && step.brightness < prior.brightness);
    assert.ok(step.blue > prior.blue && step.blue <= 1);
    prior = step;
  }
  assert.ok(scene.entities.filter(entity => entity.position.z >= lightSteps[0].fromZ)
    .every(entity => entity.behavior === null));
});

/** Walk from the shared spawn to each outdoor station and use the live proximity binding. */
for (const [id, speaker, side, x, z] of [["nell","Nell","a",-2,0.4],["bram","Bram","d",2.6,-3.5],["pip","Pip","a",-3.2,-4.8]]) {
  test('First Light village: ' + speaker + ' assembles a mind and opens a greeting', () => {
    const world = openingWorld();
    const binding = project.dialogues.find(candidate => candidate.entity === id);
    assert.ok(binding);
    const talk = createSceneDialogue(scene, binding);
    world.step(new Set());
    const npc = placedAt(world, id);
    assert.ok(npc.mind);
    assert.deepEqual(npc.position, { x, y: 0, z });
    assert.equal(talk.begin(world, world.snapshot()), null);
    // Keep the approach on the centerline until level with the station.
    walkUntil(world, 'w', at => at.z <= z);
    walkUntil(world, side, at => Math.abs(at.x - x) < 0.35);
    const node = talk.begin(world, world.snapshot());
    assert.equal(node?.speaker, speaker);
    assert.equal(node.lines.length, 2);
    assert.equal(node.terminal, true);
    assert.deepEqual(placedAt(world, id).position, { x, y: 0, z });
  });
}

/** Exercise the same project-scoped movement policy passed by the live example. */
test('First Light second depth: ground footprint stops outward travel and permits return', () => {
  assert.equal(project.constrainToGround, true);
  assert.deepEqual(project.groundEntityIds, ['ground']);
  const ground = scene.entities.find(entity => entity.id === 'ground');
  assert.deepEqual(ground.rotation, { x: 0, y: 0, z: 0 });
  const [earth] = scene.recipes[ground.appearance].pieces;
  assert.equal(earth.geometry, 'box');
  assert.deepEqual(earth.rotation, [0, 0, 0]);
  const edge = ground.position.z + earth.position[2] + earth.args[2] / 2;
  assert.equal(edge, 38);
  const world = openingWorld();
  // Command and transit may take separate ticks. Keep pushing after arrival.
  for (let i = 0; i < 300; i++) world.step(new Set(['s']));
  assert.ok(Math.abs(travelerPosition(world).z - edge) < 1e-8);
  const stopped = travelerPosition(world);
  for (let i = 0; i < 24; i++) world.step(new Set(['s']));
  assert.deepEqual(travelerPosition(world), stopped);
  walkUntil(world, 'w', at => at.z < 34);
});

test('First Light second depth: exact display thresholds reverse, passive glimmers assemble, and scene fits', () => {
  const world = openingWorld();
  for (const [z, before, after] of [[27, 0.78, 0.59], [34, 0.59, 0.36]]) {
    assert.ok(depthFilter(z - 0.001).endsWith('brightness(' + before + ')'));
    assert.ok(depthFilter(z).endsWith('brightness(' + after + ')'));
    walkUntil(world, 's', at => at.z >= z);
    walkUntil(world, 'w', at => at.z < z);
    assert.ok(depthFilter(travelerPosition(world).z).endsWith('brightness(' + before + ')'));
  }
  for (const [id, x, z] of [['glimmer-2', 0.8, 31], ['glimmer-3', 0.64, 33]]) {
    const authored = scene.entities.find(entity => entity.id === id);
    assert.deepEqual(placedAt(world, id).position, { x, y: 0, z });
    assert.ok(authored.rotation.x > 0);
    assert.equal(authored.behavior, null);
    assert.deepEqual(authored.poolKeys, []);
    assert.ok(![project.dialogue, ...project.dialogues].some(binding => binding.entity === id));
  }
  assert.ok(JSON.stringify(scene).length <= 14_000);
});
Allow full-depth walks in First Light tests