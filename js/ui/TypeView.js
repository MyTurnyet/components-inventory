export const ALL_TYPES = 'All';

export class TypeView {
  #h;
  #table;

  constructor(html, table) {
    this.#h = html;
    this.#table = table;
  }

  render(inventory, state, onChange) {
    const shown = this.#visible(inventory, state);
    return this.#h.el('section', {}, this.#chips(inventory, state, onChange), this.#table.render(shown));
  }

  #visible(inventory, state) {
    const all = state.type === ALL_TYPES ? inventory.components : inventory.componentsOfType(state.type);
    return all.filter((component) => component.matches(state.query));
  }

  #chips(inventory, state, onChange) {
    const types = [ALL_TYPES, ...inventory.types()];
    return this.#h.el('div', { className: 'chips' }, types.map((type) => this.#chip(type, state, onChange)));
  }

  #chip(type, state, onChange) {
    const pressed = String(state.type === type);
    return this.#h.el('button', { className: 'chip', 'aria-pressed': pressed, onClick: () => onChange({ type }) }, type);
  }
}
