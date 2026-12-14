import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Inventory } from '../js/domain/Inventory.js';
import { Project } from '../js/domain/Project.js';
import { Parts } from '../testkit/Parts.js';

const parts = new Parts();

test('lists distinct types alphabetically', () => {
  assert.deepEqual(parts.inventory().types(), ['LED', 'Resistor']);
});

test('finds components of a type', () => {
  const found = parts.inventory().componentsOfType('LED');
  assert.deepEqual(found.map((c) => c.id), ['led-red']);
});

test('lists low stock parts', () => {
  assert.deepEqual(parts.inventory().lowStock().map((c) => c.id), ['led-red']);
});

test('finds projects that use a component', () => {
  assert.deepEqual(parts.inventory().projectsUsing('res-10k').map((p) => p.id), ['blink']);
});

test('reports requirements and shortfalls for a project', () => {
  const led = parts.inventory().requirementsFor('blink')[1];
  assert.equal(led.needed, 1);
  assert.equal(led.shortfall, 0);
  assert.equal(parts.inventory().canBuild('blink'), true);
});

test('cannot build when stock is short', () => {
  const inventory = parts.inventory().withQuantity('led-red', 0);
  assert.equal(inventory.canBuild('blink'), false);
  assert.equal(inventory.requirementsFor('blink')[1].shortfall, 1);
});

test('building deducts the needed quantities and leaves the original untouched', () => {
  const before = parts.inventory();
  const after = before.built('blink');
  assert.equal(after.component('res-10k').quantity, 98);
  assert.equal(after.component('led-red').quantity, 2);
  assert.equal(before.component('res-10k').quantity, 100);
});

test('building refuses when parts are short and names them', () => {
  const inventory = parts.inventory().withQuantity('led-red', 0);
  assert.throws(() => inventory.built('blink'), /Red LED/);
});

test('replacing a component keeps its position', () => {
  const updated = parts.inventory().withComponent(parts.resistor({ quantity: 5 }));
  assert.deepEqual(updated.components.map((c) => c.id), ['res-10k', 'led-red']);
  assert.equal(updated.component('res-10k').quantity, 5);
});

test('refuses to delete a component a project uses', () => {
  assert.throws(() => parts.inventory().withoutComponent('led-red'), /Blink/);
});

test('deletes an unused component once its project is gone', () => {
  const inventory = parts.inventory().withoutProject('blink').withoutComponent('led-red');
  assert.equal(inventory.has('led-red'), false);
});

test('rejects projects that reference unknown components', () => {
  const project = new Project({ id: 'p', name: 'P', parts: [{ componentId: 'ghost', quantity: 1 }] });
  assert.throws(() => new Inventory([], [project]), /unknown component: ghost/);
});

test('rejects duplicate component ids', () => {
  assert.throws(() => new Inventory([parts.led(), parts.led()]), /Duplicate component id: led-red/);
});

test('produces a part list for pasting into a prompt', () => {
  assert.match(parts.inventory().partList(), /^res-10k \| 10k resistor \| Resistor \| 10kΩ\nled-red \| Red LED \| LED$/);
});
