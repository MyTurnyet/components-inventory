import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ApiRoute } from '../server/ApiRoute.js';
import { InventoryFile } from '../server/InventoryFile.js';
import { InventoryServer } from '../server/InventoryServer.js';
import { StaticRoute } from '../server/StaticRoute.js';
import { ApiInventoryStore } from '../js/store/ApiInventoryStore.js';
import { StaticInventoryStore } from '../js/store/StaticInventoryStore.js';
import { StoreChooser } from '../js/store/StoreChooser.js';
import { InventoryJson } from '../js/domain/InventoryJson.js';
import { Parts } from '../testkit/Parts.js';

let dir, server, base;
const json = new InventoryJson();

before(async () => {
  dir = await mkdtemp(join(tmpdir(), 'inv-'));
  await mkdir(join(dir, 'data'));
  await writeFile(join(dir, 'index.html'), '<h1>hi</h1>');
  await writeFile(join(dir, 'secret.txt'), 'nope');
  await writeFile(join(dir, 'data', 'inventory.json'), json.stringify(new Parts().inventory()));
  const file = new InventoryFile(join(dir, 'data', 'inventory.json'));
  server = await new InventoryServer([new ApiRoute(file), new StaticRoute(dir)]).listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.close();
  await rm(dir, { recursive: true });
});

test('serves the inventory over the API', async () => {
  const store = new ApiInventoryStore(fetch, `${base}/api/inventory`);
  assert.equal((await store.load()).components.length, 2);
});

test('saves edits to the JSON file on disk', async () => {
  const store = new ApiInventoryStore(fetch, `${base}/api/inventory`);
  await store.save((await store.load()).withQuantity('led-red', 42));
  const onDisk = json.parse(await readFile(join(dir, 'data', 'inventory.json'), 'utf8'));
  assert.equal(onDisk.component('led-red').quantity, 42);
});

test('rejects invalid inventories without touching the file', async () => {
  const before = await readFile(join(dir, 'data', 'inventory.json'), 'utf8');
  const response = await fetch(`${base}/api/inventory`, { method: 'PUT', body: '{"components":[{"id":"x"}]}' });
  assert.equal(response.status, 400);
  assert.equal(await readFile(join(dir, 'data', 'inventory.json'), 'utf8'), before);
});

test('serves public static files and hides everything else', async () => {
  assert.equal((await fetch(`${base}/`)).status, 200);
  assert.equal((await fetch(`${base}/secret.txt`)).status, 404);
  assert.equal((await fetch(`${base}/data/../secret.txt`)).status, 404);
  assert.equal((await fetch(`${base}/%2e%2e/secret.txt`)).status, 404);
  assert.equal((await fetch(`${base}/js/../secret.txt`)).status, 404);
});

test('the chooser prefers the API and falls back to the read-only file', async () => {
  const api = new ApiInventoryStore(fetch, `${base}/api/inventory`);
  const staticStore = new StaticInventoryStore(fetch, `${base}/data/inventory.json`);
  assert.equal((await new StoreChooser([api, staticStore]).choose()).writable, true);
  const missing = new ApiInventoryStore(fetch, `${base}/nothing-here`);
  assert.equal((await new StoreChooser([missing, staticStore]).choose()).writable, false);
});

test('the read-only store refuses to save', async () => {
  const store = new StaticInventoryStore(fetch, `${base}/data/inventory.json`);
  await assert.rejects(store.save(), /read-only/);
});
