import { Project } from '../domain/Project.js';
import { Slug } from '../domain/Slug.js';

export class ProjectDialog {
  #h;
  #slug;

  constructor(html, slug = new Slug()) {
    this.#h = html;
    this.#slug = slug;
  }

  open(inventory, existing, onSave) {
    const editor = this.#h.el('div', { className: 'parts-editor' });
    const form = this.#form(inventory, existing, editor);
    (existing?.parts ?? []).forEach((part) => this.#addRow(editor, inventory, part));
    const dialog = this.#h.el('dialog', { className: 'modal' }, form);
    form.addEventListener('submit', (event) => this.#submit(event, { form, dialog, editor, inventory, existing, onSave }));
    this.#h.showModal(dialog);
  }

  #form(inventory, project, editor) {
    const h = this.#h;
    const name = h.el('input', { name: 'name', value: project?.name ?? '', required: true });
    const description = h.el('textarea', { name: 'description', rows: 2, value: project?.description ?? '' });
    return h.el('form', {}, h.el('h2', {}, project ? 'Edit project' : 'New project'), this.#field('Name', name), this.#field('Description', description),
      h.el('h3', {}, 'Parts needed'), editor, this.#addButton(editor, inventory), h.el('p', { className: 'error' }), this.#footer());
  }

  #field(label, control) {
    return this.#h.el('label', { className: 'field' }, this.#h.el('span', {}, label), control);
  }

  #addButton(editor, inventory) {
    const disabled = inventory.components.length === 0;
    return this.#h.el('button', { type: 'button', disabled, onClick: () => this.#addRow(editor, inventory) }, 'Add a part');
  }

  #addRow(editor, inventory, part = {}) {
    const options = inventory.components.map((c) => this.#option(c, part.componentId));
    const select = this.#h.el('select', { className: 'part-select' }, options);
    const qty = this.#h.el('input', { type: 'number', min: 1, value: part.quantity ?? 1, className: 'qty-input', 'aria-label': 'Quantity needed' });
    const row = this.#h.el('div', { className: 'part-row' }, select, qty);
    row.append(this.#h.el('button', { type: 'button', onClick: () => row.remove() }, 'Remove'));
    editor.append(row);
  }

  #option(component, selectedId) {
    const label = component.value ? `${component.name} — ${component.value}` : component.name;
    return this.#h.el('option', { value: component.id, selected: component.id === selectedId }, label);
  }

  #footer() {
    const cancel = this.#h.el('button', { type: 'button', onClick: (e) => e.target.closest('dialog').close() }, 'Cancel');
    return this.#h.el('div', { className: 'dialog-actions' }, cancel, this.#h.el('button', { className: 'primary', type: 'submit' }, 'Save'));
  }

  async #submit(event, ctx) {
    event.preventDefault();
    try {
      await ctx.onSave(this.#read(ctx));
      ctx.dialog.close();
    } catch (error) {
      ctx.form.querySelector('.error').textContent = error.message;
    }
  }

  #read({ form, editor, inventory, existing }) {
    const data = Object.fromEntries(new FormData(form));
    const id = existing?.id ?? this.#slug.of(data.name);
    if (!existing && inventory.hasProject(id)) throw new Error(`A project with id "${id}" already exists`);
    return new Project({ id, name: data.name, description: data.description, parts: this.#parts(editor) });
  }

  #parts(editor) {
    const totals = new Map();
    for (const row of editor.querySelectorAll('.part-row')) this.#tally(totals, row);
    return [...totals].map(([componentId, quantity]) => ({ componentId, quantity }));
  }

  #tally(totals, row) {
    const id = row.querySelector('select').value;
    totals.set(id, (totals.get(id) ?? 0) + row.querySelector('input').valueAsNumber);
  }
}
