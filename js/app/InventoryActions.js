import { ProjectImport } from '../domain/ProjectImport.js';

export class InventoryActions {
  #app;
  #dialogs;
  #toast;
  #confirmer;

  constructor(app, dialogs, toast, confirmer) {
    this.#app = app;
    this.#dialogs = dialogs;
    this.#toast = toast;
    this.#confirmer = confirmer;
  }

  async #run(change, message) {
    try {
      await this.#app.apply(change);
      if (message) this.#toast.show(message);
    } catch (error) {
      this.#toast.show(error.message, true);
    }
  }

  adjust(id, delta) {
    return this.#run((inventory) => inventory.adjusted(id, delta));
  }

  setQuantity(id, quantity) {
    return this.#run((inventory) => inventory.withQuantity(id, quantity));
  }

  addComponent() {
    this.#dialogs.component.open(this.#app.inventory, null, (c) => this.#app.apply((inv) => inv.withComponent(c)));
  }

  edit(id) {
    const existing = this.#app.inventory.component(id);
    this.#dialogs.component.open(this.#app.inventory, existing, (c) => this.#app.apply((inv) => inv.withComponent(c)));
  }

  remove(id) {
    if (this.#confirmer.ask(`Delete ${this.#app.inventory.component(id).name}?`)) this.#run((inv) => inv.withoutComponent(id));
  }

  importProject() {
    this.#dialogs.import.open(this.#app.inventory, (text) => this.#app.apply((inv) => new ProjectImport(text).applyTo(inv)));
  }

  build(projectId) {
    const name = this.#app.inventory.project(projectId).name;
    if (this.#confirmer.ask(`Subtract the parts for "${name}" from your inventory?`)) this.#run((inv) => inv.built(projectId), `Built ${name}`);
  }

  removeProject(projectId) {
    const name = this.#app.inventory.project(projectId).name;
    if (this.#confirmer.ask(`Delete project "${name}"? Parts stay in inventory.`)) this.#run((inv) => inv.withoutProject(projectId));
  }
}
