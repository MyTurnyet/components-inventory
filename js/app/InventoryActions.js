import { ImportParser } from '../domain/ImportParser.js';

export class InventoryActions {
  #app;
  #dialogs;
  #toast;
  #confirmer;
  #parser;

  constructor(app, dialogs, toast, confirmer, parser = new ImportParser()) {
    this.#parser = parser;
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
    this.#dialogs.component.open(this.#app.inventory, null, (c, usages) => this.#saveComponent(c, usages));
  }

  edit(id) {
    const existing = this.#app.inventory.component(id);
    this.#dialogs.component.open(this.#app.inventory, existing, (c, usages) => this.#saveComponent(c, usages));
  }

  #saveComponent(component, usages) {
    return this.#app.apply((inv) => inv.withComponent(component).withUsage(component.id, usages));
  }

  merge(id) {
    const inventory = this.#app.inventory;
    this.#dialogs.merge.open(inventory, inventory.component(id), (intoId) => this.#app.apply((inv) => inv.merged(id, intoId)));
  }

  addProject() {
    this.#dialogs.project.open(this.#app.inventory, null, (p) => this.#app.apply((inv) => inv.withProject(p)));
  }

  editProject(id) {
    const existing = this.#app.inventory.project(id);
    this.#dialogs.project.open(this.#app.inventory, existing, (p) => this.#app.apply((inv) => inv.withProject(p)));
  }

  remove(id) {
    if (this.#confirmer.ask(`Delete ${this.#app.inventory.component(id).name}?`)) this.#run((inv) => inv.withoutComponent(id));
  }

  importProject() {
    this.#dialogs.import.open(this.#app.inventory, (text) => this.#app.apply((inv) => this.#parser.parse(text).applyTo(inv)));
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
