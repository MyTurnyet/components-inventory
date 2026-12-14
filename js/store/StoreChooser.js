export class StoreChooser {
  #candidates;

  constructor(candidates) {
    this.#candidates = candidates;
  }

  async choose() {
    for (const candidate of this.#candidates) {
      if (await candidate.available()) return candidate;
    }
    throw new Error('No inventory source is available');
  }
}
