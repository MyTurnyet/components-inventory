export class MergeDialog {
  #h;

  constructor(html) {
    this.#h = html;
  }

  open(inventory, from, onMerge) {
    const select = this.#h.el('select', { name: 'into' }, this.#candidates(inventory, from).map((c) => this.#option(c)));
    const error = this.#h.el('p', { className: 'error' });
    const form = this.#h.el('form', {}, this.#intro(from), this.#field(select), error, this.#footer());
    form.addEventListener('submit', (event) => this.#submit(event, form, select, error, onMerge));
    this.#h.showModal(this.#h.el('dialog', { className: 'modal' }, form));
  }

  #candidates(inventory, from) {
    const others = inventory.components.filter((component) => component.id !== from.id);
    return others.sort((a, b) => Number(b.type === from.type) - Number(a.type === from.type));
  }

  #option(component) {
    return this.#h.el('option', { value: component.id }, `${component.name}${component.value ? ` — ${component.value}` : ''} (${component.type})`);
  }

  #intro(from) {
    const text = `Everything about “${from.name}” moves into the part you pick: its stock is added, projects that use it switch over, then it is deleted.`;
    return this.#h.el('div', {}, this.#h.el('h2', {}, 'Merge duplicate part'), this.#h.el('p', { className: 'muted' }, text));
  }

  #field(select) {
    return this.#h.el('label', { className: 'field' }, this.#h.el('span', {}, 'Keep this part'), select);
  }

  #footer() {
    const cancel = this.#h.el('button', { type: 'button', onClick: (e) => e.target.closest('dialog').close() }, 'Cancel');
    return this.#h.el('div', { className: 'dialog-actions' }, cancel, this.#h.el('button', { className: 'primary', type: 'submit' }, 'Merge'));
  }

  async #submit(event, form, select, error, onMerge) {
    event.preventDefault();
    try {
      await onMerge(select.value);
      form.closest('dialog').close();
    } catch (failure) {
      error.textContent = failure.message;
    }
  }
}
