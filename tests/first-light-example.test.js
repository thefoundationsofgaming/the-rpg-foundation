import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { canon } from '../src/storage/default-canon.js';
import { validateScene } from '../docs/admin/scene-model.js';
import { createSceneWorld, createSceneDialogue } from '../docs/admin/scene-world.js';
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
                            assert.ok(scene.entities.filter(entity => entity.id !== project.dialogue.entity).every(entity => entity.behavior === null));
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
                                                                    return createSceneWorld(scene, traveler, canon);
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
                                                                                                                      