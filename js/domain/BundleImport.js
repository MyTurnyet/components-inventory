import { InventoryJson } from './InventoryJson.js';
import { ProjectSync } from './ProjectSync.js';

export class BundleImport {
  #incoming;
  #sync;

  constructor(text, json = new InventoryJson(), sync = new ProjectSync()) {
    this.#incoming = json.parse(text);
    this.#sync = sync;
  }

  newComponents(inventory) {
    return this.#incoming.components.filter((component) => !inventory.has(component.id));
  }

  isUpdate(inventory) {
    return this.#incoming.projects.some((project) => this.#sync.isUpdate(inventory, project));
  }

  describe(inventory) {
    const names = new Map(this.#incoming.components.map((component) => [component.id, component.name]));
    const projects = this.#incoming.projects.map((project) => this.#sync.describe(inventory, project, names));
    const added = this.newComponents(inventory).length;
    return [...projects, `${added} new parts, ${this.#incoming.components.length - added} already in inventory.`].join('\n');
  }

  applyTo(inventory) {
    const withParts = this.newComponents(inventory).reduce((next, c) => next.withComponent(c), inventory);
    return this.#incoming.projects.reduce((next, project) => this.#sync.apply(next, project), withParts);
  }
}
