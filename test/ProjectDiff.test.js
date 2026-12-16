import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Project } from '../js/domain/Project.js';
import { ProjectDiff } from '../js/domain/ProjectDiff.js';

const project = (parts, extra = {}) => new Project({ id: 'p', name: 'P', description: 'old', parts, ...extra });
const part = (componentId, quantity) => ({ componentId, quantity });
const current = project([part('a', 1), part('b', 2), part('c', 3)]);

test('finds added, changed and removed parts', () => {
  const diff = new ProjectDiff(current, project([part('b', 5), part('c', 3), part('d', 1)]));
  assert.deepEqual(diff.added.map((p) => p.componentId), ['d']);
  assert.deepEqual(diff.changed, [{ componentId: 'b', from: 2, to: 5 }]);
  assert.deepEqual(diff.removed.map((p) => p.componentId), ['a']);
});

test('identical part lists are an empty diff', () => {
  assert.equal(new ProjectDiff(current, project(current.parts)).isEmpty(), true);
});

test('the order of parts does not matter', () => {
  const reordered = project([part('c', 3), part('a', 1), part('b', 2)]);
  assert.equal(new ProjectDiff(current, reordered).isEmpty(), true);
});

test('summarises the counts', () => {
  const diff = new ProjectDiff(current, project([part('b', 5), part('d', 1)]));
  assert.equal(diff.summary(), '1 added, 1 quantity changed, 2 removed');
  assert.equal(new ProjectDiff(current, current).summary(), 'no changes to parts');
});

test('lists each change by part name', () => {
  const diff = new ProjectDiff(current, project([part('b', 5), part('d', 1)]));
  const names = { a: 'Alpha', b: 'Bravo', c: 'Charlie', d: 'Delta' };
  assert.deepEqual(diff.lines((id) => names[id]), ['+ Delta ×1', '~ Bravo 2 → 5', '− Alpha', '− Charlie']);
});

test('syncing takes the incoming parts and name, and keeps the description when none is given', () => {
  const synced = current.syncedWith(project([part('z', 9)], { name: 'Renamed', description: '' }));
  assert.deepEqual(synced.parts.map((p) => p.componentId), ['z']);
  assert.equal(synced.name, 'Renamed');
  assert.equal(synced.description, 'old');
});

test('syncing takes a new description when one is given', () => {
  assert.equal(current.syncedWith(project([part('a', 1)], { description: 'new' })).description, 'new');
});

test('syncing leaves the original project untouched', () => {
  current.syncedWith(project([]));
  assert.equal(current.parts.length, 3);
});
