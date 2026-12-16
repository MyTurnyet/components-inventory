import { Component } from './Component.js';
import { Project } from './Project.js';
import { ProjectSync } from './ProjectSync.js';
import { Slug } from './Slug.js';

export class ProjectImport {
  #slug;
  #sync;
  #data;

  constructor(text, slug = new Slug(), sync = new ProjectSync()) {
    this.#slug = slug;
    this.#sync = sync;
    this.#data = this.#parse(text);
  }

  #parse(text) {
    const data = this.#json(text);
    if (!data.project?.name) throw new Error('Import needs project.name');
    if (!Array.isArray(data.parts) || !data.parts.length) throw new Error('Import needs a non-empty "parts" list');
    return data;
  }

  #json(text) {
    try {
      return JSON.parse(text);
    } catch (error) {
      throw new Error(`Not valid JSON: ${error.message}`);
    }
  }

  #partId(part) {
    return part.id || this.#slug.of(part.name);
  }

  project() {
    const { project } = this.#data;
    const id = project.id || this.#slug.of(project.name);
    return new Project({ id, name: project.name, description: project.description, parts: this.#projectParts() });
  }

  #projectParts() {
    const totals = new Map();
    for (const part of this.#data.parts) this.#tally(totals, part);
    return [...totals].map(([componentId, quantity]) => ({ componentId, quantity }));
  }

  #tally(totals, part) {
    const id = this.#partId(part);
    totals.set(id, (totals.get(id) ?? 0) + (part.quantity ?? 1));
  }

  components() {
    const byId = new Map();
    for (const part of this.#data.parts) this.#remember(byId, part);
    return [...byId.values()];
  }

  #remember(byId, part) {
    const id = this.#partId(part);
    if (!byId.has(id)) byId.set(id, new Component({ ...part, id, quantity: 0 }));
  }

  newComponents(inventory) {
    return this.components().filter((component) => !inventory.has(component.id));
  }

  isUpdate(inventory) {
    return this.#sync.isUpdate(inventory, this.project());
  }

  describe(inventory) {
    const names = new Map(this.components().map((component) => [component.id, component.name]));
    const added = this.newComponents(inventory).map((component) => component.name);
    const parts = added.length ? `New parts (added with stock 0): ${added.join(', ')}` : '';
    return [this.#sync.describe(inventory, this.project(), names), parts].filter(Boolean).join('\n');
  }

  applyTo(inventory) {
    const withParts = this.newComponents(inventory).reduce((next, c) => next.withComponent(c), inventory);
    return this.#sync.apply(withParts, this.project());
  }
}
