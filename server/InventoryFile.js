import { readFile, rename, writeFile } from 'node:fs/promises';
import { InventoryJson } from '../js/domain/InventoryJson.js';

export class InventoryFile {
  #path;
  #json;

  constructor(path, json = new InventoryJson()) {
    this.#path = path;
    this.#json = json;
  }

  read() {
    return readFile(this.#path, 'utf8');
  }

  async write(text) {
    const clean = this.#json.stringify(this.#json.parse(text));
    await writeFile(`${this.#path}.tmp`, clean);
    await rename(`${this.#path}.tmp`, this.#path);
  }
}
