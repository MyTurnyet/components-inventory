export class Project {
  constructor({ id, name, description = '', parts = [] }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.parts = Object.freeze(parts.map((part) => this.#freezePart(part)));
    this.#validate();
    Object.freeze(this);
  }

  #freezePart({ componentId, quantity }) {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error(`${this.name}: ${componentId} needs a quantity of 1 or more`);
    }
    return Object.freeze({ componentId, quantity });
  }

  #validate() {
    for (const key of ['id', 'name']) {
      if (!String(this[key] ?? '').trim()) throw new Error(`Project ${key} is required`);
    }
  }

  uses(componentId) {
    return this.parts.some((part) => part.componentId === componentId);
  }
}
