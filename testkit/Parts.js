import { Component } from '../js/domain/Component.js';
import { Inventory } from '../js/domain/Inventory.js';
import { Project } from '../js/domain/Project.js';

export class Parts {
  resistor(overrides = {}) {
    return new Component({ id: 'res-10k', name: '10k resistor', type: 'Resistor', value: '10kΩ', quantity: 100, lowThreshold: 20, ...overrides });
  }

  led(overrides = {}) {
    return new Component({ id: 'led-red', name: 'Red LED', type: 'LED', quantity: 3, lowThreshold: 5, ...overrides });
  }

  blink(overrides = {}) {
    const parts = [{ componentId: 'res-10k', quantity: 2 }, { componentId: 'led-red', quantity: 1 }];
    return new Project({ id: 'blink', name: 'Blink', parts, ...overrides });
  }

  inventory() {
    return new Inventory([this.resistor(), this.led()], [this.blink()]);
  }
}
