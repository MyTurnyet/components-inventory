export class Banner {
  #h;

  constructor(html) {
    this.#h = html;
  }

  render(inventory) {
    const low = inventory.lowStock();
    if (!low.length) return this.#h.el('div');
    return this.#h.el('div', { className: 'banner', role: 'status' }, `Running low (${low.length}): `, this.#names(low));
  }

  #names(low) {
    return low.map((c) => `${c.name} (${c.quantity})`).join(' · ');
  }
}
