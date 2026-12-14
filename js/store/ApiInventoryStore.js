import { InventoryJson } from '../domain/InventoryJson.js';

export class ApiInventoryStore {
  writable = true;
  #fetch;
  #json;
  #url;

  constructor(fetchFn, url = 'api/inventory', json = new InventoryJson()) {
    this.#fetch = fetchFn;
    this.#url = url;
    this.#json = json;
  }

  async available() {
    try {
      const response = await this.#fetch(this.#url);
      return response.ok && (response.headers.get('content-type') ?? '').includes('json');
    } catch {
      return false;
    }
  }

  async load() {
    const response = await this.#fetch(this.#url);
    if (!response.ok) throw new Error(`Could not load inventory (${response.status})`);
    return this.#json.parse(await response.text());
  }

  async save(inventory) {
    const body = this.#json.stringify(inventory);
    const response = await this.#fetch(this.#url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body });
    if (!response.ok) throw new Error((await response.json()).error ?? 'Save failed');
  }
}
