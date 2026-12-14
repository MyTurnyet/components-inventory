import { InventoryJson } from './InventoryJson.js';

export class BundleImport {
  #incoming;

  constructor(text, json = new InventoryJson()) {
    this.#incoming = json.parse(text);
  }

  newComponents(inventory) {
    return this.#incoming.components.filter((component) => !inventory.has(component.id));
  }

  describe(inventory) {
    const names = this.#incoming.projects.map((project) => project.name).join(', ');
    const added = this.newComponents(inventory).length;
    const existing = this.#incoming.components.length - added;
    return `${this.#incoming.projects.length} project(s) (${names || 'none'}): ${added} new parts, ${existing} already in inventory.`;
  }

  applyTo(inventory) {
    this.#incoming.projects.forEach((project) => this.#requireNew(inventory, project));
    const withParts = this.newComponents(inventory).reduce((next, c) => next.withComponent(c), inventory);
    return this.#incoming.projects.reduce((next, project) => next.withProject(project), withParts);
  }

  #requireNew(inventory, project) {
    if (inventory.hasProject(project.id)) throw new Error(`Project "${project.id}" already exists`);
  }
}
