import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ProjectImport } from '../js/domain/ProjectImport.js';
import { Inventory } from '../js/domain/Inventory.js';
import { Parts } from '../testkit/Parts.js';

const parts = new Parts();
const bom = (overrides = {}) => JSON.stringify({
  project: { name: 'Night Light', description: 'LED on a timer' },
  parts: [
    { id: 'res-10k', name: '10k resistor', type: 'Resistor', value: '10kΩ', quantity: 2 },
    { name: 'Blue LED', type: 'LED', quantity: 1, links: [{ label: 'Shop', url: 'https://shop.example/blue' }] },
  ],
  ...overrides,
});

test('derives ids from names when none are given', () => {
  const project = new ProjectImport(bom()).project();
  assert.equal(project.id, 'night-light');
  assert.deepEqual(project.parts.map((p) => p.componentId), ['res-10k', 'blue-led']);
});

test('adds new parts with zero stock and keeps existing parts untouched', () => {
  const result = new ProjectImport(bom()).applyTo(parts.inventory());
  assert.equal(result.component('blue-led').quantity, 0);
  assert.equal(result.component('res-10k').quantity, 100);
  assert.equal(result.component('blue-led').links[0].url, 'https://shop.example/blue');
});

test('the project quantity is the amount needed, not stock', () => {
  const result = new ProjectImport(bom()).applyTo(parts.inventory());
  assert.equal(result.requirementsFor('night-light')[0].needed, 2);
});

test('merges the same part listed twice', () => {
  const twice = bom({ parts: [{ id: 'r', name: 'R', type: 'Resistor', quantity: 2 }, { id: 'r', name: 'R', type: 'Resistor', quantity: 3 }] });
  assert.equal(new ProjectImport(twice).project().parts[0].quantity, 5);
});

test('defaults a missing quantity to one', () => {
  const single = bom({ parts: [{ name: 'Button', type: 'Switch' }] });
  assert.equal(new ProjectImport(single).project().parts[0].quantity, 1);
});

test('describes a new project and the parts it would add', () => {
  const text = new ProjectImport(bom()).describe(parts.inventory());
  assert.match(text, /^New project "Night Light": 2 part\(s\)\./);
  assert.match(text, /New parts \(added with stock 0\): Blue LED$/);
});

test('re-importing an existing project updates it: adds, changes and removes parts', () => {
  const first = new ProjectImport(bom()).applyTo(parts.inventory());
  const second = bom({ parts: [
    { id: 'res-10k', name: '10k resistor', type: 'Resistor', quantity: 5 },
    { id: 'cap-100nf', name: '100nF capacitor', type: 'Capacitor', quantity: 1 },
  ] });
  const result = new ProjectImport(second).applyTo(first);
  const updated = result.project('night-light');
  assert.deepEqual(updated.parts.map((p) => [p.componentId, p.quantity]), [['res-10k', 5], ['cap-100nf', 1]]);
  assert.equal(result.projects.length, 2);
});

test('parts dropped from a project stay in the inventory with their stock', () => {
  const first = new ProjectImport(bom()).applyTo(parts.inventory()).withQuantity('blue-led', 12);
  const second = bom({ parts: [{ id: 'res-10k', name: '10k resistor', type: 'Resistor', quantity: 2 }] });
  const result = new ProjectImport(second).applyTo(first);
  assert.equal(result.project('night-light').uses('blue-led'), false);
  assert.equal(result.component('blue-led').quantity, 12);
});

test('re-importing never changes the stock of parts you already own', () => {
  const first = new ProjectImport(bom()).applyTo(parts.inventory());
  assert.equal(new ProjectImport(bom()).applyTo(first).component('res-10k').quantity, 100);
});

test('re-importing keeps the old description when the import has none', () => {
  const first = new ProjectImport(bom()).applyTo(parts.inventory());
  const noDescription = bom({ project: { name: 'Night Light' } });
  assert.equal(new ProjectImport(noDescription).applyTo(first).project('night-light').description, 'LED on a timer');
});

test('describes an update with named additions, changes and removals', () => {
  const first = new ProjectImport(bom()).applyTo(parts.inventory());
  const second = bom({ parts: [{ id: 'res-10k', name: '10k resistor', type: 'Resistor', quantity: 5 }, { id: 'new-cap', name: 'New cap', type: 'Capacitor' }] });
  const lines = new ProjectImport(second).describe(first).split('\n');
  assert.equal(lines[0], 'Updating "Night Light": 1 added, 1 quantity changed, 1 removed.');
  assert.deepEqual(lines.slice(1, 4), ['+ New cap ×1', '~ 10k resistor 2 → 5', '− Blue LED']);
});

test('reports invalid JSON and missing fields clearly', () => {
  assert.throws(() => new ProjectImport('{nope'), /Not valid JSON/);
  assert.throws(() => new ProjectImport('{"parts":[{}]}'), /project\.name/);
  assert.throws(() => new ProjectImport('{"project":{"name":"x"},"parts":[]}'), /"parts"/);
});

test('ignores unknown fields on parts', () => {
  const extra = bom({ parts: [{ name: 'Cap', type: 'Capacitor', quantity: 1, surprise: true }] });
  const part = new ProjectImport(extra).components()[0];
  assert.equal('surprise' in part, false);
});

test('knows whether an import would update an existing project', () => {
  const importer = new ProjectImport(bom());
  assert.equal(importer.isUpdate(parts.inventory()), false);
  assert.equal(importer.isUpdate(importer.applyTo(parts.inventory())), true);
});
