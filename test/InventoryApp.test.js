import { test } from 'node:test';
import assert from 'node:assert/strict';
import { InventoryApp } from '../js/app/InventoryApp.js';
import { MemoryInventoryStore } from '../js/store/MemoryInventoryStore.js';
import { StaticInventoryStore } from '../js/store/StaticInventoryStore.js';
import { Parts } from '../testkit/Parts.js';

const parts = new Parts();

test('applies a change, saves it and notifies listeners', async () => {
  const store = new MemoryInventoryStore(parts.inventory());
  const app = new InventoryApp(store, await store.load());
  let notified = 0;
  app.subscribe(() => notified++);
  await app.apply((inventory) => inventory.withQuantity('led-red', 9));
  assert.equal(app.inventory.component('led-red').quantity, 9);
  assert.equal((await store.load()).component('led-red').quantity, 9);
  assert.equal(notified, 1);
});

test('keeps the old inventory when saving fails', async () => {
  const readOnly = new StaticInventoryStore(async () => ({ ok: true, text: async () => '{}' }));
  const app = new InventoryApp(readOnly, parts.inventory());
  await assert.rejects(app.apply((inventory) => inventory.withQuantity('led-red', 9)), /read-only/);
  assert.equal(app.inventory.component('led-red').quantity, 3);
});
