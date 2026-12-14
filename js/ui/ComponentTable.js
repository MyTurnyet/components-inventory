import { LinkList } from './LinkList.js';

export class ComponentTable {
  #h;
  #app;
  #actions;
  #links;

  constructor(html, app, actions) {
    this.#h = html;
    this.#app = app;
    this.#actions = actions;
    this.#links = new LinkList(html);
  }

  render(components) {
    if (!components.length) return this.#h.el('p', { className: 'empty' }, 'No parts to show.');
    const body = this.#h.el('tbody', {}, components.map((c) => this.#row(c)));
    return this.#h.el('div', { className: 'table-wrap' }, this.#h.el('table', {}, this.#head(), body));
  }

  #head() {
    const names = ['Part', 'Value', 'Qty', 'Low at', 'Location', 'Used in', 'Buy', ''];
    return this.#h.el('thead', {}, this.#h.el('tr', {}, names.map((name) => this.#h.el('th', {}, name))));
  }

  #row(c) {
    const cells = [this.#name(c), c.value, this.#quantity(c), String(c.lowThreshold), c.location, this.#usedIn(c), this.#links.render(c.links), this.#controls(c)];
    return this.#h.el('tr', { className: c.isLow() ? 'low' : '' }, cells.map((cell) => this.#h.el('td', {}, cell)));
  }

  #name(c) {
    return [this.#h.el('strong', {}, c.name), this.#h.el('div', { className: 'muted' }, c.notes || c.type)];
  }

  #usedIn(c) {
    return this.#app.inventory.projectsUsing(c.id).map((project) => project.name).join(', ');
  }

  #quantity(c) {
    if (!this.#app.editable) return this.#h.el('span', { className: 'qty' }, String(c.quantity));
    return this.#h.el('span', { className: 'qty-edit' }, this.#step(c, -1), this.#input(c), this.#step(c, 1));
  }

  #step(c, delta) {
    const label = delta > 0 ? `Add one ${c.name}` : `Remove one ${c.name}`;
    return this.#h.el('button', { className: 'step', 'aria-label': label, onClick: () => this.#actions.adjust(c.id, delta) }, delta > 0 ? '+' : '−');
  }

  #input(c) {
    return this.#h.el('input', {
      type: 'number', min: 0, value: c.quantity, className: 'qty-input', 'aria-label': `${c.name} quantity`,
      onChange: (event) => this.#actions.setQuantity(c.id, event.target.valueAsNumber),
    });
  }

  #controls(c) {
    if (!this.#app.editable) return null;
    return this.#h.el('span', { className: 'row-actions' }, this.#button('Edit', () => this.#actions.edit(c.id)), this.#button('Merge', () => this.#actions.merge(c.id)), this.#button('Delete', () => this.#actions.remove(c.id)));
  }

  #button(label, onClick) {
    return this.#h.el('button', { className: 'link-button', onClick }, label);
  }
}
