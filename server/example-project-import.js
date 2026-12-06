/** Explicit, insert-only import of an authored example into public canon.
 * @module server/example-project-import
 */
import { isDeepStrictEqual } from 'node:util';
import { validateScene } from '../docs/admin/scene-model.js';
import { canonData } from '../src/storage/canon.js';

/**
 * Import the selected example only. Callers supply trusted authored data and
 * already-open public stores; this module discovers no projects, opens no
 * database and registers no route. Never pass private records into this API.
 *
 * @param {{id:string, dialogue?:object, dialogues?:object[], law?:object}} project Authored metadata;
 *   id is a stable lowercase slug, unique across examples.
 * @param {object} scene Authored scene. Its inline minds stay editable there.
 * @param {{scenes: ReturnType<import('./scene-store.js').openSceneStore>,
 *   definitions: Awaited<ReturnType<import('../src/storage/living-canon.js').openLivingCanon>>}} stores Public stores.
 * @param {{kind:string,id:string,data:object}[]} [extra=[]] Additional authored definitions.
 * @returns {{scene:object, definitions:object[]}} The records exposed by the existing loaders.
 * @throws {RangeError} A destination holds different data. Never overwrites edits.
 */
export function importExampleProject(project, scene, { scenes, definitions }, extra = []) {
  const slug = value => typeof value === 'string' && /^[a-z0-9][a-z0-9-]{0,47}$/.test(value);
  if (!slug(project?.id)) throw new TypeError('Invalid example project id');
  const sceneId = 'example-' + project.id;
  const valid = validateScene(scene);
  const authored = [...extra];
  // Keep the original slot and discover additional conversations from the
  // authored list used by play. Both go through the same identity preflight.
  if (project.dialogues !== undefined && !Array.isArray(project.dialogues)) {
    throw new TypeError('Invalid example dialogues: expected an array');
  }
  const conversations = project.dialogue === undefined ? [] : [project.dialogue];
  for (const conversation of project.dialogues ?? []) conversations.push(conversation);
  for (const data of conversations) {
    authored.push({ kind: 'dialogue-example', id: data?.tree?.key, data });
  }
  if (project.law !== undefined) authored.push({ kind: 'law-example', id: project.law?.id, data: project.law });

  // Length marks the project boundary even when either slug contains hyphens.
  // Preflight all identities/data before writing anything; genesis rows are never adopted.
  const identities = new Set();
  const rows = authored.map(({ kind, id, data }) => {
    if (!slug(kind) || !slug(id)) throw new TypeError('Invalid example definition identity');
    id = 'example-' + project.id.length + '-' + project.id + '-' + id;
    const identity = kind + '/' + id;
    if (identities.has(identity)) throw new RangeError('Duplicate example definition');
    identities.add(identity);
    const row = { kind, id, data: canonData(data), revision: 0 };
    const prior = definitions.get(kind, id);
    if (prior && (prior.genesis || prior.revision !== 1 || !isDeepStrictEqual(prior.data, row.data))) {
      throw new RangeError('Example definition already exists with edits or different data: ' + identity);
    }
    return { row, prior };
  });
  const prior = scenes.get(sceneId);
  if (prior && (prior.revision !== 1 || !isDeepStrictEqual(prior.scene, valid))) {
    throw new RangeError('Example scene already exists with edits or different data: ' + sceneId);
  }

  // Separate public databases: this is not a cross-store transaction. A retry
  // reuses identical revision-one records and fills missing records only.
  const saved = prior ?? scenes.save({ scene: valid }, sceneId);
  return { scene: saved, definitions: rows.map(({ row, prior }) => prior ?? definitions.save(row)) };
}
