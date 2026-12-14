export class MemoryInventoryStore {
  writable = true;
  #inventory;

  constructor(inventory) {
    this.#inventory = inventory;
  }

  async available() {
    return true;
  }

  async load() {
    return this.#inventory;
  }

  async save(inventory) {
    this.#inventory = inventory;
  }
}
