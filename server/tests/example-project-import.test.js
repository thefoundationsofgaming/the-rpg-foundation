import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { project, scene } from '../../docs/play/first-light/data.js';
import { validateScene } from '../../docs/admin/scene-model.js';
import { openLivingCanon } from '../../src/storage/living-canon.js';
import { genesisSources } from '../../src/storage/default-canon.js';
import { CANON_FILES } from '../../src/storage/canon-files.js';
import { openServer } from '../index.js';
import { openHttpServer } from '../http.js';
import { composition } from '../local-admin.js';
import { openSceneStore } from '../scene-store.js';
import { importExampleProject } from '../example-project-import.js';

const conversations = [project.dialogue, ...project.dialogues];
const seeds = () => CANON_FILES.flatMap(name => ['../../canon/', '../../docs/runtime/canon/']
  .map(prefix => readFileSync(new URL(prefix + name, import.meta.url))));

async function stores(t) {
  const dir = mkdtempSync(join(tmpdir(), 'example-import-'));
  const scenePath = join(dir, 'scenes.sqlite'), canonPath = join(dir, 'living.sqlite');
  const scenes = openSceneStore(scenePath);
  const definitions = await openLivingCanon({ path: canonPath, sources: genesisSources });
  t.after(() => { scenes.close(); definitions.close(); rmSync(dir, { recursive: true, force: true }); });
  return { scenes, definitions, scenePath, canonPath };
}

test('example import: explicit First Light data reaches existing editor loaders', async t => {
  const before = seeds(), publicStores = await stores(t);
  const { scenes, definitions, scenePath, canonPath } = publicStores;
  const old = scenes.list(), oldDefinitions = definitions.list();
  assert.equal(scenes.get('example-' + project.id), null);
  assert.ok(oldDefinitions.every(row => row.genesis));
  const imported = importExampleProject(project, scene, publicStores);
  assert.deepEqual(scenes.list().filter(row => row.id !== imported.scene.id), old);
  assert.deepEqual(definitions.list().filter(row => row.genesis), oldDefinitions);
  assert.deepEqual(seeds(), before);
  const name = 'example-' + randomUUID() + '.sqlite';
  const env = process.env.RPG_DEV_ADMIN, mode = process.env.NODE_ENV;
  Object.assign(process.env, { NODE_ENV: 'test', RPG_DEV_ADMIN: '1' });
  let wire;
  t.after(async () => {
    await wire?.close();
    if (env === undefined) delete process.env.RPG_DEV_ADMIN;
    else process.env.RPG_DEV_ADMIN = env;
    if (mode === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = mode;
    for (const suffix of ['', '-wal', '-shm']) rmSync(new URL('../data/' + name + suffix, import.meta.url), { force: true });
  });
  wire = await openHttpServer(openServer(name), {
    world: await composition(), terminal: { interactive: false }, scenePath, canonPath
  });
  const base = 'http://127.0.0.1:' + wire.address.port;
  const request = async (path, options) => {
    const response = await fetch(base + path, options);
    assert.equal(response.status, 200, path);
    return response.json();
  };
  const { token } = await request('/admin/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'tAdmin', password: 'admin' })
  });
  const admin = { headers: { Authorization: 'Bearer ' + token } };
  const loaded = await request('/admin/scenes/' + imported.scene.id, admin);
  assert.deepEqual(loaded.scene, validateScene(scene));
  assert.deepEqual(loaded.scene.behaviors, scene.behaviors);
  for (const path of ['/canon/definitions', '/admin/canon/definitions']) {
    const options = path.startsWith('/admin') ? admin : undefined;
    const { rows } = await request(path, options);
    const importedRows = rows.filter(row => !row.genesis);
    assert.equal(importedRows.length, conversations.length + 1);
    for (const data of conversations) {
      const id = 'example-' + project.id.length + '-' + project.id + '-' + data.tree.key;
      assert.deepEqual(importedRows.find(row => row.kind === 'dialogue-example' && row.id === id)?.data, data);
    }
    assert.deepEqual(importedRows.find(row => row.kind === 'law-example').data, project.law);
  }
});

test('example import: projects stay separate and unchanged retries keep revisions', async t => {
  const db = await stores(t);
  const first = importExampleProject(project, scene, db);
  assert.equal(db.scenes.get('example-other'), null);
  assert.deepEqual(importExampleProject(project, scene, db), first);
  const second = importExampleProject({ ...project, id: 'other' }, scene, db);
  assert.notEqual(first.scene.id, second.scene.id);
  assert.ok(first.definitions.every(row => !second.definitions.some(other => other.id === row.id)));
  assert.deepEqual(db.scenes.get(first.scene.id), first.scene);
});

test('example import: invalid input and maker edits are not overwritten', async t => {
  const db = await stores(t);
  assert.throws(() => importExampleProject(project, scene, db, [{ kind: 'demo', id: 'broken', data: null }]), TypeError);
  assert.equal(db.scenes.get('example-' + project.id), null);
  assert.ok(db.definitions.list().every(row => row.genesis));
  const imported = importExampleProject(project, scene, db);
  const row = imported.definitions[0];
  const edited = db.definitions.save({ ...row, data: { edited: true } });
  assert.throws(() => importExampleProject(project, scene, db), RangeError);
  assert.deepEqual(db.definitions.get(row.kind, row.id), edited);
});

/** Run the actual HTTP listener against fresh stores, not a mocked route. */
test('admin example project route: auth, selection, confirmation, retry and conflict', async t => {
  const db = await stores(t);
  const { scenePath, canonPath } = db;
  const name = 'example-' + randomUUID() + '.sqlite';
  const env = process.env.RPG_DEV_ADMIN, mode = process.env.NODE_ENV;
  Object.assign(process.env, { NODE_ENV: 'test', RPG_DEV_ADMIN: '1' });
  let wire;
  t.after(async () => {
    await wire?.close();
    if (env === undefined) delete process.env.RPG_DEV_ADMIN;
    else process.env.RPG_DEV_ADMIN = env;
    if (mode === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = mode;
    for (const suffix of ['', '-wal', '-shm']) rmSync(new URL('../data/' + name + suffix, import.meta.url), { force: true });
  });
  wire = await openHttpServer(openServer(name), {
    world: await composition(), terminal: { interactive: false }, scenePath, canonPath
  });
  const base = 'http://127.0.0.1:' + wire.address.port;
  const path = '/admin/example-projects';
  const post = (path, data, token) => fetch(base + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: JSON.stringify(data)
  });
  const selection = { id: project.id, confirmed: true };
  const sceneId = 'example-' + project.id;
  await t.test('requires admin auth for list and import', async () => {
    assert.equal((await fetch(base + path)).status, 401);
    assert.equal((await post(path, selection)).status, 401);
    assert.equal(db.scenes.get(sceneId), null);
  });
  const login = await post('/admin/login', { username: 'tAdmin', password: 'admin' });
  assert.equal(login.status, 200);
  const { token } = await login.json();
  await t.test('lists without writes and rejects unknown or unconfirmed choices', async () => {
    const list = await fetch(base + path, { headers: { Authorization: 'Bearer ' + token } });
    assert.equal(list.status, 200);
    assert.deepEqual(await list.json(), { projects: [{ id: project.id, title: project.title }] });
    assert.equal((await post(path, { ...selection, id: 'not-listed' }, token)).status, 404);
    assert.equal((await post(path, { id: project.id }, token)).status, 400);
    assert.equal(db.scenes.get(sceneId), null);
    assert.ok(db.definitions.list().every(row => row.genesis));
  });
  let result;
  await t.test('imports the chosen project only and reuses unchanged rows', async () => {
    const first = await post(path, selection, token);
    assert.equal(first.status, 200);
    result = await first.json();
    assert.equal(result.scene, sceneId);
    assert.deepEqual(result.definitions.map(row => row.kind), [...conversations.map(() => 'dialogue-example'), 'law-example']);
    const saved = db.scenes.get(sceneId);
    assert.deepEqual(saved.scene, validateScene(scene));
    const again = await post(path, selection, token);
    assert.equal(again.status, 200);
    assert.deepEqual(await again.json(), result);
    assert.deepEqual(db.scenes.get(sceneId), saved);
    assert.equal(db.definitions.list().filter(row => !row.genesis).length, conversations.length + 1);
  });
  await t.test('returns the conflict reason and preserves the maker edit', async () => {
    const { kind, id } = result.definitions[0];
    const edited = db.definitions.save({ ...db.definitions.get(kind, id), data: { edited: true } });
    const conflict = await post(path, selection, token);
    assert.equal(conflict.status, 409);
    assert.match((await conflict.json()).error, /already exists with edits or different data/);
    assert.deepEqual(db.definitions.get(kind, id), edited);
  });
});

test('example import: zero conversations and a list-only project report exact rows', async t => {
  const db = await stores(t);
  const empty = importExampleProject({ id: 'empty', dialogues: [] }, scene, db);
  assert.equal(empty.scene.id, 'example-empty');
  assert.deepEqual(empty.definitions, []);
  const many = { id: 'many', dialogues: project.dialogues };
  const first = importExampleProject(many, scene, db);
  assert.deepEqual(first.definitions.map(row => row.data), many.dialogues);
  assert.ok(first.definitions.every(row => row.revision === 1));
  assert.deepEqual(importExampleProject(many, scene, db), first);
});

test('example import: every edited greeting refuses retry with its identity', async t => {
  const db = await stores(t);
  for (const [index, data] of conversations.entries()) {
    const example = { ...project, id: 'edited-' + index };
    const first = importExampleProject(example, scene, db);
    const row = first.definitions.find(row => row.data.tree?.key === data.tree.key);
    const edited = db.definitions.save({ ...row, data: { edited: true } });
    assert.throws(() => importExampleProject(example, scene, db), {
      name: 'RangeError', message: 'Example definition already exists with edits or different data: ' + row.kind + '/' + row.id
    });
    assert.deepEqual(db.definitions.get(row.kind, row.id), edited);
  }
});

test('example import: malformed conversation list and duplicate identities write nothing', async t => {
  const db = await stores(t);
  for (const dialogues of [null, {}, [null]]) {
    assert.throws(() => importExampleProject({ ...project, dialogues }, scene, db), TypeError);
  }
  assert.throws(() => importExampleProject({ ...project, dialogues: [project.dialogue] }, scene, db), /Duplicate example definition/);
  assert.equal(db.scenes.get('example-' + project.id), null);
  assert.ok(db.definitions.list().every(row => row.genesis));
});
