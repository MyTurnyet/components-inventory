import { ProjectImport } from '../domain/ProjectImport.js';

export class ImportDialog {
  #h;
  #clipboard;

  constructor(html, clipboard) {
    this.#h = html;
    this.#clipboard = clipboard;
  }

  open(inventory, onImport) {
    const area = this.#h.el('textarea', { name: 'json', rows: 12, placeholder: 'Paste the project JSON here', spellcheck: false });
    const preview = this.#h.el('p', { className: 'preview' });
    const submit = this.#h.el('button', { className: 'primary', type: 'submit', disabled: true }, 'Import');
    const form = this.#h.el('form', {}, this.#intro(inventory), area, preview, this.#footer(submit));
    area.addEventListener('input', () => this.#preview(inventory, area.value, preview, submit));
    form.addEventListener('submit', (event) => this.#submit(event, form, area.value, onImport, preview));
    this.#h.showModal(this.#h.el('dialog', { className: 'modal' }, form));
  }

  #intro(inventory) {
    const copy = this.#h.el('button', { type: 'button', onClick: () => this.#clipboard.writeText(inventory.partList()) }, 'Copy my part IDs');
    return this.#h.el('div', {}, this.#h.el('h2', {}, 'Import project'), this.#h.el('p', { className: 'muted' }, 'Paste JSON in the format described in IMPORT_FORMAT.md. Parts you already have are matched by id; new parts are added with quantity 0.'), copy);
  }

  #footer(submit) {
    const cancel = this.#h.el('button', { type: 'button', onClick: (e) => e.target.closest('dialog').close() }, 'Cancel');
    return this.#h.el('div', { className: 'dialog-actions' }, cancel, submit);
  }

  #preview(inventory, text, preview, submit) {
    try {
      const s = new ProjectImport(text).summary(inventory);
      preview.textContent = `${s.projectName}: ${s.total} parts — ${s.added.length} new (${s.added.join(', ') || 'none'}), ${s.existing} already in inventory.`;
      this.#state(preview, submit, false);
    } catch (error) {
      preview.textContent = text.trim() ? error.message : '';
      this.#state(preview, submit, true);
    }
  }

  #state(preview, submit, failed) {
    preview.classList.toggle('error', failed);
    submit.disabled = failed;
  }

  async #submit(event, form, text, onImport, preview) {
    event.preventDefault();
    try {
      await onImport(text);
      form.closest('dialog').close();
    } catch (error) {
      preview.textContent = error.message;
      preview.classList.add('error');
    }
  }
}
