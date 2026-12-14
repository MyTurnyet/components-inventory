const FIELDS = ['id', 'name', 'type', 'value', 'quantity', 'lowThreshold', 'location', 'notes', 'links'];
const DEFAULTS = { value: '', quantity: 0, lowThreshold: 0, location: '', notes: '', links: [] };

export class Component {
  constructor(data) {
    for (const key of FIELDS) this[key] = data[key] ?? DEFAULTS[key];
    this.links = Object.freeze(this.links.map((link) => this.#freezeLink(link)));
    this.#validate();
    Object.freeze(this);
  }

  #freezeLink(link) {
    if (!/^https?:\/\//i.test(link.url ?? '')) throw new Error(`${this.name}: link must start with http:// or https://`);
    return Object.freeze({ label: link.label || link.url, url: link.url });
  }

  #validate() {
    for (const key of ['id', 'name', 'type']) this.#requireText(key);
    for (const key of ['quantity', 'lowThreshold']) this.#requireCount(key);
  }

  #requireText(key) {
    if (!String(this[key] ?? '').trim()) throw new Error(`Component ${key} is required`);
  }

  #requireCount(key) {
    if (!Number.isInteger(this[key]) || this[key] < 0) {
      throw new Error(`${this.name}: ${key} must be a whole number, 0 or more`);
    }
  }

  with(changes) {
    return new Component({ ...this, ...changes });
  }

  withQuantity(quantity) {
    return this.with({ quantity });
  }

  adjustedBy(delta) {
    return this.with({ quantity: Math.max(0, this.quantity + delta) });
  }

  isLow() {
    return this.quantity <= this.lowThreshold;
  }

  matches(query) {
    const text = [this.name, this.type, this.value, this.location, this.notes].join(' ');
    return text.toLowerCase().includes(query.trim().toLowerCase());
  }
}
