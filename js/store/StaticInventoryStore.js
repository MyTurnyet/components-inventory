import { InventoryJson } from '../domain/InventoryJson.js';

export class StaticInventoryStore {
  writable = false;
  #fetch;
  #json;
  #url;

  constructor(fetchFn, url = 'data/inventory.json', json = new InventoryJson()) {
    this.#fetch = fetchFn;
    this.#url = url;
    this.#json = json;
  }

  async available() {
    return true;
  }

  async load() {
    const response = await this.#fetch(this.#url, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Could not load ${this.#url} (${response.status})`);
    return this.#json.parse(await response.text());
  }

  async save() {
    throw new Error('This is a read-only view. Run the local server to make changes.');
  }
}
