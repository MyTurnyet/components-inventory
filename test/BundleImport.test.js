import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ImportParser } from '../js/domain/ImportParser.js';
import { InventoryJson } from '../js/domain/InventoryJson.js';
import { Inventory } from '../js/domain/Inventory.js';
import { Project } from '../js/domain/Project.js';
import { Parts } from '../testkit/Parts.js';

const parts = new Parts();
const json = new InventoryJson();
const bundle = (inventory) => json.stringify(inventory);

test('accepts the full inventory shape and adds its projects and new parts', () => {
  const incoming = new Parts().inventory().withQuantity('led-red', 28);
  const result = new ImportParser().parse(bundle(incoming)).applyTo(new Inventory());
  assert.equal(result.projects.length, 1);
  assert.equal(result.component('led-red').quantity, 28);
});

test('leaves stock of parts you already own untouched', () => {
  const incoming = parts.inventory().withQuantity('res-10k', 0);
  const result = new ImportParser().parse(bundle(incoming)).applyTo(parts.inventory().withoutProject('blink'));
  assert.equal(result.component('res-10k').quantity, 100);
});

test('a bundle containing an existing project updates it instead of failing', () => {
  const edited = parts.inventory().withProject(parts.blink().withoutPart('led-red').withPart('res-10k', 7));
  const result = new ImportParser().parse(bundle(edited)).applyTo(parts.inventory());
  assert.equal(result.projects.length, 1);
  assert.deepEqual(result.project('blink').parts.map((p) => [p.componentId, p.quantity]), [['res-10k', 7]]);
  assert.equal(result.component('led-red').quantity, 3);
});

test('a bundle can create some projects and update others in one go', () => {
  const extra = new Project({ id: 'widget', name: 'Widget', parts: [{ componentId: 'led-red', quantity: 2 }] });
  const incoming = parts.inventory().withProject(extra);
  const result = new ImportParser().parse(bundle(incoming)).applyTo(parts.inventory());
  assert.deepEqual(result.projects.map((p) => p.id), ['blink', 'widget']);
});

test('describes what a bundle would create and update', () => {
  const importer = new ImportParser().parse(bundle(parts.inventory()));
  const lines = importer.describe(new Inventory([parts.resistor()])).split('\n');
  assert.equal(lines[0], 'New project "Blink": 2 part(s).');
  assert.equal(lines.at(-1), '1 new parts, 1 already in inventory.');
});

test('describes an update to an existing project in a bundle', () => {
  const edited = parts.inventory().withProject(parts.blink().withoutPart('led-red'));
  const text = new ImportParser().parse(bundle(edited)).describe(parts.inventory());
  assert.match(text, /Updating "Blink": 0 added, 0 quantity changed, 1 removed\.\n− Red LED/);
});

test('still routes single-project documents to the project importer', () => {
  const single = '{"project":{"name":"X"},"parts":[{"name":"R","type":"Resistor"}]}';
  assert.match(new ImportParser().parse(single).describe(new Inventory()), /^New project "X": 1 part/);
});

test('a bundle that references an unknown part is rejected with a clear message', () => {
  const bad = '{"components":[],"projects":[{"id":"p","name":"P","parts":[{"componentId":"ghost","quantity":1}]}]}';
  assert.throws(() => new ImportParser().parse(bad), /unknown component: ghost/);
});
