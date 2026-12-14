import { Component } from '../domain/Component.js';
import { LinkText } from '../domain/LinkText.js';
import { Slug } from '../domain/Slug.js';

export class ComponentDialog {
  #h;
  #slug;
  #linkText;

  constructor(html, slug = new Slug(), linkText = new LinkText()) {
    this.#h = html;
    this.#slug = slug;
    this.#linkText = linkText;
  }

  open(inventory, existing, onSave) {
    const form = this.#form(inventory, existing);
    const dialog = this.#h.el('dialog', { className: 'modal' }, form);
    form.addEventListener('submit', (event) => this.#submit(event, { form, dialog, inventory, existing, onSave }));
    this.#h.showModal(dialog);
  }

  #form(inventory, c) {
    const h = this.#h;
    return h.el('form', {}, h.el('h2', {}, c ? 'Edit part' : 'Add part'), this.#fields(inventory, c ?? {}), h.el('p', { className: 'error' }), this.#footer());
  }

  #fields(inventory, c) {
    return [
      this.#text('Name', 'name', c.name, { required: true }),
      this.#typeField(inventory, c),
      this.#text('Value / specs', 'value', c.value, { placeholder: 'e.g. 10kΩ, 100µF 25V' }),
      ...this.#stockFields(c),
      ...this.#detailFields(inventory, c),
    ];
  }

  #detailFields(inventory, c) {
    return [
      this.#area('Notes', 'notes', c.notes ?? ''),
      this.#usageField(inventory, c),
      this.#area('Buy links (one per line: Label | https://…)', 'links', this.#linkText.format(c.links ?? [])),
    ];
  }

  #stockFields(c) {
    return [
      this.#text('Quantity', 'quantity', c.quantity ?? 0, { type: 'number', min: 0 }),
      this.#text('Low at or below', 'lowThreshold', c.lowThreshold ?? 0, { type: 'number', min: 0 }),
      this.#text('Location', 'location', c.location, { placeholder: 'e.g. Drawer 3' }),
    ];
  }

  #usageField(inventory, c) {
    if (!inventory.projects.length) return null;
    const rows = inventory.projects.map((project) => this.#usageRow(project, c));
    return this.#h.el('fieldset', { className: 'usage' }, this.#h.el('legend', {}, 'Used in projects (quantity each needs)'), rows);
  }

  #usageRow(project, c) {
    const needed = project.quantityOf(c.id);
    const check = this.#h.el('input', { type: 'checkbox', name: `use:${project.id}`, checked: needed > 0 });
    const qty = this.#h.el('input', { type: 'number', min: 1, name: `qty:${project.id}`, value: needed || 1, className: 'qty-input', 'aria-label': `${project.name} quantity` });
    return this.#h.el('label', { className: 'usage-row' }, check, this.#h.el('span', {}, project.name), qty);
  }

  #usages(form, inventory) {
    const data = new FormData(form);
    const chosen = inventory.projects.filter((project) => data.has(`use:${project.id}`));
    return chosen.map((project) => ({ projectId: project.id, quantity: Number(data.get(`qty:${project.id}`)) }));
  }

  #text(label, name, value, extra = {}) {
    return this.#field(label, this.#h.el('input', { name, value: value ?? '', ...extra }));
  }

  #typeField(inventory, c) {
    const list = this.#h.el('datalist', { id: 'type-options' }, inventory.types().map((t) => this.#h.el('option', { value: t })));
    const input = this.#h.el('input', { name: 'type', value: c.type ?? '', required: true, list: 'type-options', placeholder: 'e.g. Resistor' });
    return this.#field('Type', [input, list]);
  }

  #area(label, name, value) {
    return this.#field(label, this.#h.el('textarea', { name, rows: 3, value }));
  }

  #field(label, control) {
    return this.#h.el('label', { className: 'field' }, this.#h.el('span', {}, label), control);
  }

  #footer() {
    const cancel = this.#h.el('button', { type: 'button', onClick: (e) => e.target.closest('dialog').close() }, 'Cancel');
    return this.#h.el('div', { className: 'dialog-actions' }, cancel, this.#h.el('button', { className: 'primary', type: 'submit' }, 'Save'));
  }

  async #submit(event, ctx) {
    event.preventDefault();
    try {
      await ctx.onSave(this.#read(ctx), this.#usages(ctx.form, ctx.inventory));
      ctx.dialog.close();
    } catch (error) {
      ctx.form.querySelector('.error').textContent = error.message;
    }
  }

  #read({ form, inventory, existing }) {
    const data = Object.fromEntries(new FormData(form));
    const id = existing?.id ?? this.#slug.of(data.name);
    if (!existing && inventory.has(id)) throw new Error(`A part with id "${id}" already exists`);
    return new Component({ ...data, id, quantity: Number(data.quantity), lowThreshold: Number(data.lowThreshold), links: this.#linkText.parse(data.links) });
  }
}
