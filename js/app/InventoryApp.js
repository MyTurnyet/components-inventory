export class InventoryApp {
  #store;
  #listeners = [];

  constructor(store, inventory) {
    this.#store = store;
    this.inventory = inventory;
  }

  get editable() {
    return this.#store.writable;
  }

  subscribe(listener) {
    this.#listeners.push(listener);
  }

  async apply(change) {
    const next = change(this.inventory);
    await this.#store.save(next);
    this.inventory = next;
    this.#listeners.forEach((listener) => listener());
  }
}
