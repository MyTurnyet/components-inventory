import { Component } from './Component.js';
import { Project } from './Project.js';
import { Slug } from './Slug.js';

export class ProjectImport {
  #slug;
  #data;

  constructor(text, slug = new Slug()) {
    this.#slug = slug;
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

  summary(inventory) {
    const added = this.newComponents(inventory);
    const total = this.components().length;
    return { projectName: this.project().name, total, added: added.map((c) => c.name), existing: total - added.length };
  }

  describe(inventory) {
    const s = this.summary(inventory);
    return `${s.projectName}: ${s.total} parts — ${s.added.length} new (${s.added.join(', ') || 'none'}), ${s.existing} already in inventory.`;
  }

  applyTo(inventory) {
    const project = this.project();
    if (inventory.hasProject(project.id)) throw new Error(`Project "${project.id}" already exists`);
    const withParts = this.newComponents(inventory).reduce((next, c) => next.withComponent(c), inventory);
    return withParts.withProject(project);
  }
}
