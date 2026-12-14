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

test('summarises what will be added', () => {
  const summary = new ProjectImport(bom()).summary(parts.inventory());
  assert.deepEqual(summary, { projectName: 'Night Light', total: 2, added: ['Blue LED'], existing: 1 });
});

test('refuses to import a project that already exists', () => {
  const once = new ProjectImport(bom()).applyTo(new Inventory());
  assert.throws(() => new ProjectImport(bom()).applyTo(once), /already exists/);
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
