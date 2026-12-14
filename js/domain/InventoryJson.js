import { Component } from './Component.js';
import { Inventory } from './Inventory.js';
import { Project } from './Project.js';

export class InventoryJson {
  parse(text) {
    const data = JSON.parse(text);
    const components = (data.components ?? []).map((c) => new Component(c));
    const projects = (data.projects ?? []).map((p) => new Project(p));
    return new Inventory(components, projects);
  }

  stringify(inventory) {
    const data = { components: inventory.components, projects: inventory.projects };
    return `${JSON.stringify(data, null, 2)}\n`;
  }
}
