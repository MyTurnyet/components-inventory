import { BundleImport } from './BundleImport.js';
import { ProjectImport } from './ProjectImport.js';

export class ImportParser {
  parse(text) {
    return this.#isBundle(text) ? new BundleImport(text) : new ProjectImport(text);
  }

  #isBundle(text) {
    try {
      const data = JSON.parse(text);
      return !data.project && (Array.isArray(data.projects) || Array.isArray(data.components));
    } catch {
      return false;
    }
  }
}
