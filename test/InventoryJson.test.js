import { test } from 'node:test';
import assert from 'node:assert/strict';
import { InventoryJson } from '../js/domain/InventoryJson.js';
import { LinkText } from '../js/domain/LinkText.js';
import { Slug } from '../js/domain/Slug.js';
import { Parts } from '../testkit/Parts.js';

const json = new InventoryJson();

test('round-trips an inventory through JSON text', () => {
  const original = new Parts().inventory();
  const copy = json.parse(json.stringify(original));
  assert.deepEqual(copy.components, original.components);
  assert.deepEqual(copy.projects, original.projects);
});

test('accepts an empty document', () => {
  assert.equal(json.parse('{}').components.length, 0);
});

test('rejects data that breaks the domain rules', () => {
  const bad = '{"components":[{"id":"a","name":"A","type":"T","quantity":-1}]}';
  assert.throws(() => json.parse(bad), /whole number/);
});

test('slugs are lowercase and dash separated', () => {
  assert.equal(new Slug().of('  10kΩ Resistor (1/4W)! '), '10k-resistor-1-4w');
});

test('link text round-trips', () => {
  const links = [{ label: 'Adafruit', url: 'https://adafruit.com/x' }];
  const text = new LinkText().format(links);
  assert.deepEqual(new LinkText().parse(text), links);
});

test('link text lines without a label become bare urls', () => {
  assert.deepEqual(new LinkText().parse('https://a.example\n\n'), [{ label: '', url: 'https://a.example' }]);
});
