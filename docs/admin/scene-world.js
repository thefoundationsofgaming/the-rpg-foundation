/**
 *  * Generic scene player composition: same authorities and wish path as Night Grove.
  * No DOM/three/camera, no private records, no creator writes or progress saving.
   * Scene edits affect the NEXT playtest, never hot-swap live authority state.
    * @module admin/scene-world
     */
     import { DialogueRunner, registerDialogue } from '../runtime/src/systems/dialogue.js';
     import { EventBus } from '../runtime/src/core/events.js';
     import { ManualClock } from '../runtime/src/core/clock.js';
     import { SerialIdGenerator } from '../runtime/src/core/identity.js';
     import { DefinitionRegistry } from '../runtime/src/core/registry.js';
     import { EntityRegistry } from '../runtime/src/systems/entities.js';
     import { MovementSystem } from '../runtime/src/systems/movement.js';
     import { CombatIntentSystem } from '../runtime/src/systems/combat-intents.js';
     import { PoolSystem,registerPool } from '../runtime/src/systems/pools.js';
     import { StatBlock,registerStat } from '../runtime/src/systems/stats.js';
     import { MindSystem,registerBehavior } from '../runtime/src/systems/minds.js';
     import { TargetingSystem } from '../runtime/src/systems/targeting.js';
     import { BehaviorSystem } from '../runtime/src/systems/behavior.js';
     import { SceneSystem } from '../runtime/src/systems/scene.js';
     import { LocalHost } from '../runtime/src/hosts/local-host.js';
     import { composeFigure } from '../play/figure.js';
     import { controlIntent } from '../play/night-grove/logic.js';
     import { copy,validateScene } from './scene-model.js';
     /** Build fresh, detached authorities. Saved traveler is ONLY read by composeFigure. */
     export function createSceneWorld(input,traveler,canon){
      const data=validateScene(input),events=new EventBus(),clock=new ManualClock(),entities=new EntityRegistry({events});
       const movement=new MovementSystem({entities,clock,events}),poolRegistry=new DefinitionRegistry(),stats=new DefinitionRegistry(),graphs=new DefinitionRegistry();
        data.stats.forEach(s=>registerStat(stats,s));data.pools.forEach(p=>registerPool(poolRegistry,p));
         // BehaviorSystem's vocabulary is keyed by kind. Unique authored ids preserve
          // independently assigned profiles while leaving framework semantics untouched.
           const profiles={};for(const e of data.entities)if(e.behavior!==null){const b=data.behaviors[e.behavior];registerBehavior(graphs,{...b.graph,key:e.id});profiles[e.id]=b.profile;}
            const targets=new Map(),authored=new Map(),rotations=new Map();
             const enroll=(kind,controller,position,speed)=>{const id=entities.spawn(kind),receipt=movement.register(id,{controller,position,maxSpeed:speed});if(!receipt.accepted)throw Error(receipt.reason);targets.set(id,new StatBlock({registry:stats,events,keys:data.stats.map(s=>s.key),ids:new SerialIdGenerator('scene-stat-'+targets.size)}));return id;};
              const player=enroll('traveler','scene-player',data.spawn,data.speed);
               for(const e of data.entities){const id=enroll(e.id,e.id,e.position,e.speed);authored.set(e.id,id);rotations.set(id,e.rotation);}
                const pools=new PoolSystem({registry:poolRegistry,targets,clock,events});
                 for(const p of data.pools)pools.open(player,p.key);
                  for(const e of data.entities)for(const p of e.poolKeys)pools.open(authored.get(e.id),p);
                   const minds=new MindSystem({registry:graphs,entities,events}),targeting=new TargetingSystem({events});
                    const combat=new CombatIntentSystem({entities,movement,pools,events,clock,healthPool:data.healthPool,attacks:data.attacks});
                     const behavior=new BehaviorSystem({entities,movement,pools,minds,targeting,combat,events,profiles});
                      for(const e of data.entities)if(e.behavior!==null){const id=authored.get(e.id);behavior.register(id,{controller:e.id});
                        // Sight is authored eligibility, not a renderer-derived line-of-sight guess.
                          const kinds=data.behaviors[e.behavior].profile.targetKinds;
                            if(kinds.includes('traveler'))targeting.declareSight(id,player);
                              for(const other of data.entities)if(other.id!==e.id&&kinds.includes(other.id)&&other.poolKeys.includes(data.behaviors[e.behavior].profile.poolKey))targeting.declareSight(id,authored.get(other.id));
                               }
                                const scene=new SceneSystem({entities,movement,pools,combat,minds,behavior});
                                 scene.register(player,{appearance:composeFigure(traveler,canon),poolKeys:data.pools.map(p=>p.key),drawOrder:1});
                                  for(const e of data.entities)scene.register(authored.get(e.id),{appearance:data.recipes[e.appearance],poolKeys:e.poolKeys});
                                   const host=new LocalHost({events,clock,movement,combat,behavior,scene,savegame:{save:()=>({})},applyWish:w=>movement.move('scene-player',w.payload)});
                                    const snapshot=()=>{const value=copy(host.sceneSnapshot());for(const e of value.entities)e.rotation=rotations.get(e.identity)??{x:0,y:0,z:0};return value;};
                                     let sequence=0;return {host,player,movement,pools,authored,snapshot,
                                       step(keys,ms=data.tick){const p=movement.lookup(player);if(pools.read(player,data.healthPool).current>0&&!p.transit){const intent=controlIntent(keys,p.position,player,'scene-walk:'+ ++sequence,data.stride);if(intent)host.submit({operation:'walk',payload:intent});}host.tick(ms);return snapshot();}
                                        };
                                        }

                                        /** Bind an optional, transient dialogue to one authored entity in a scene. */
                                        export function createSceneDialogue(scene, binding) {
                                          const entity = scene.entities.find(candidate => candidate.id === binding.entity);
                                            if (!entity || !Number.isFinite(binding.range) || binding.range <= 0) {
                                                throw new TypeError('Dialogue requires an authored entity and a positive range');
                                                  }
                                                    const registry = new DefinitionRegistry();
                                                      const tree = registerDialogue(registry, binding.tree);
                                                        const runner = new DialogueRunner({ registry, events: new EventBus() });
                                                          function nearby(world, snapshot) {
                                                              const player = snapshot.entities.find(value => value.identity === world.player)?.position;
                                                                  const target = snapshot.entities.find(value => value.identity === world.authored.get(entity.id))?.position;
                                                                      return !!(player && target && Math.hypot(player.x - target.x, player.y - target.y, player.z - target.z) <= binding.range);
                                                                        }
                                                                          return {
                                                                              name: entity.name,
                                                                                  nearby,
                                                                                      begin(world, snapshot) { return nearby(world, snapshot) ? runner.begin(tree.key) : null; },
                                                                                          choose(key) { return runner.choose(key); },
                                                                                              end() { runner.end(); }
                                                                                                };
                                                                                                }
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
                                                                                                                                                                                              for (let i = 0; i < 15; i++) world.step(new Set(['w']));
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
                                                                                                                                                                                                                      
 */