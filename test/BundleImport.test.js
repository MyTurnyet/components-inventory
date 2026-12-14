import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ImportParser } from '../js/domain/ImportParser.js';
import { InventoryJson } from '../js/domain/InventoryJson.js';
import { Inventory } from '../js/domain/Inventory.js';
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

test('refuses a bundle containing a project that already exists', () => {
  const importer = new ImportParser().parse(bundle(parts.inventory()));
  assert.throws(() => importer.applyTo(parts.inventory()), /already exists/);
});

test('describes what a bundle would add', () => {
  const importer = new ImportParser().parse(bundle(parts.inventory()));
  assert.match(importer.describe(new Inventory([parts.resistor()])), /1 project\(s\) \(Blink\): 1 new parts, 1 already/);
});

test('still routes single-project documents to the project importer', () => {
  const single = '{"project":{"name":"X"},"parts":[{"name":"R","type":"Resistor"}]}';
  assert.match(new ImportParser().parse(single).describe(new Inventory()), /^X: 1 parts/);
});

test('a bundle that references an unknown part is rejected with a clear message', () => {
  const bad = '{"components":[],"projects":[{"id":"p","name":"P","parts":[{"componentId":"ghost","quantity":1}]}]}';
  assert.throws(() => new ImportParser().parse(bad), /unknown component: ghost/);
});
