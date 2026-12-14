import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Component } from '../js/domain/Component.js';
import { Parts } from '../testkit/Parts.js';

const parts = new Parts();

test('is low when quantity is at or below the threshold', () => {
  assert.equal(parts.resistor({ quantity: 20 }).isLow(), true);
  assert.equal(parts.resistor({ quantity: 21 }).isLow(), false);
});

test('an out-of-stock part with no threshold is still low', () => {
  assert.equal(parts.resistor({ quantity: 0, lowThreshold: 0 }).isLow(), true);
});

test('adjusting returns a new component and never goes below zero', () => {
  const original = parts.led();
  assert.equal(original.adjustedBy(2).quantity, 5);
  assert.equal(original.adjustedBy(-10).quantity, 0);
  assert.equal(original.quantity, 3);
});

test('is immutable', () => {
  assert.throws(() => { 'use strict'; parts.led().quantity = 9; }, TypeError);
});

test('requires id, name and type', () => {
  assert.throws(() => new Component({ id: 'x', name: 'X' }), /type is required/);
});

test('rejects fractional or negative quantities', () => {
  assert.throws(() => parts.led({ quantity: 1.5 }), /whole number/);
  assert.throws(() => parts.led({ quantity: -1 }), /whole number/);
});

test('rejects links that are not http(s)', () => {
  const links = [{ label: 'x', url: 'javascript:alert(1)' }];
  assert.throws(() => parts.led({ links }), /http/);
});

test('uses the url as label when a link has none', () => {
  const led = parts.led({ links: [{ url: 'https://shop.example/led' }] });
  assert.equal(led.links[0].label, 'https://shop.example/led');
});

test('matches a query across name, type, value, location and notes', () => {
  const res = parts.resistor({ location: 'Drawer 3' });
  assert.equal(res.matches('drawer'), true);
  assert.equal(res.matches('10K'), true);
  assert.equal(res.matches('capacitor'), false);
});
