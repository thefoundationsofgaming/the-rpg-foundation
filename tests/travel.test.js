import test from 'node:test';
import assert from 'node:assert/strict';
import { ManualClock } from '../src/core/clock.js';
import { EventBus } from '../src/core/events.js';
import { EntityRegistry } from '../src/systems/entities.js';
import { MovementSystem } from '../src/systems/movement.js';
import { createTravelDetector } from '../src/systems/travel.js';

const p = (x = 0, y = 0, z = 0) => ({ x, y, z });
const exit = (targetSceneId = 'grove', entry = p(9)) => ({
  zone: { minX: 2, maxX: 4, minZ: -1, maxZ: 1 }, targetSceneId, entry,
});

test('travel: default off preserves movement snapshots and event bytes', () => {
  function walk(detect) {
    const events = new EventBus(), clock = new ManualClock();
    const entities = new EntityRegistry({ events });
    const movement = new MovementSystem({ events, clock, entities });
    const identity = entities.spawn('traveler'), trace = [];
    for (const topic of ['started', 'waypointReached', 'arrived', 'cancelled', 'rejected']) {
      events.subscribe('movement.' + topic, data => trace.push({ topic, data }));
    }
    assert.equal(movement.register(identity, { controller: 'alice', maxSpeed: 2, position: p() }).accepted, true);
    assert.equal(movement.move('alice', { identity, id: 'walk', waypoints: [p(2), p(2), p(2, 2), p(-1, 1, 2), p(0, 0, -2)] }).accepted, true);
    const snapshots = [];
    for (const ms of [0, 500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 500]) {
      const from = movement.lookup(identity).position;
      clock.advance(ms);
      movement.tick();
      if (detect) assert.equal(detect(from, movement.lookup(identity).position), null);
      snapshots.push(movement.snapshot());
    }
    // Registry IDs are opaque across runs; normalize just that field for comparison.
    return JSON.stringify({ snapshots, trace }).replaceAll(JSON.stringify(identity), '"traveler-id"');
  }
  const baseline = walk();
  const project = { scenes: [{ id: 'field' }] };
  assert.equal(walk(createTravelDetector(project.scenes[0].exits)), baseline);
  assert.equal(walk(createTravelDetector([])), baseline);
});

test('travel: entering once reports the target, entry and crossing point', () => {
  const declaration = exit(), detect = createTravelDetector([declaration]);
  declaration.entry.x = 99;
  assert.equal(detect(p(), p(2, 2)), null);
  assert.deepEqual(detect(p(2, 2), p(3, 3)), {
    targetSceneId: 'grove', entry: p(9), crossing: p(2, 2), fraction: 0, cancelTransit: true,
  });
  assert.equal(detect(p(3, 3), p(5, 5)), null);
});

test('travel: reciprocal exits permit walking back without arrival retrigger', () => {
  const field = createTravelDetector([exit('grove', p(3))]);
  const grove = createTravelDetector([exit('field', p(1))]);
  const outward = field(p(), p(5));
  assert.equal(outward.targetSceneId, 'grove');
  assert.equal(grove(outward.entry, p(5)), null);
  const home = grove(p(5), p(1));
  assert.equal(home.targetSceneId, 'field');
  assert.deepEqual(home.entry, p(1));
  assert.deepEqual(home.crossing, p(4));
});

test('travel: earliest entry cancels remaining transit without far-side overshoot', () => {
  const later = { ...exit('later'), zone: { minX: 6, maxX: 8, minZ: -1, maxZ: 1 } };
  const detect = createTravelDetector([later, exit(), exit('tie')]);
  const route = [p(10, 5), p(20, 10)];
  let position = p();
  for (const next of route) {
    const result = detect(position, next);
    if (result?.cancelTransit) {
      assert.equal(result.targetSceneId, 'grove');
      assert.equal(result.fraction, 0.2);
      position = result.crossing;
      break;
    }
    position = next;
  }
  assert.deepEqual(position, p(2, 1));
  assert.deepEqual(route, [p(10, 5), p(20, 10)]);
});

test('travel: edge, parallel miss, corner graze and vertical segment do not fire', () => {
  const detect = createTravelDetector([exit()]);
  for (const [from, to] of [[p(0, 0, 1), p(10, 0, 1)], [p(0, 0, 2), p(10, 0, 2)],
    [p(0, 0, -1), p(4, 0, 3)], [p(2), p(2, 10)], [p(3), p(3, 10)]]) {
    assert.equal(detect(from, to), null);
  }
});

test('travel: malformed declarations reject instead of approximating a zone', () => {
  assert.throws(() => createTravelDetector([{ zone: exit().zone, entry: p() }]), /Exit 0 requires zone, targetSceneId and entry/);
  assert.throws(() => createTravelDetector([{ ...exit(), zone: { radius: 3 } }]), /Exit 0 zone must be an axis-aligned XZ rectangle/);
  assert.throws(() => createTravelDetector([{ ...exit(), targetSceneId: ' ' }]), /Exit 0 requires a targetSceneId/);
  assert.throws(() => createTravelDetector([{ ...exit(), entry: { x: 0, z: 0 } }]), /Exit 0 entry must be a finite XYZ point/);
});
