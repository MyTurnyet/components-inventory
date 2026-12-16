import { ImportParser } from '../domain/ImportParser.js';

export class ImportDialog {
  #h;
  #clipboard;
  #parser;

  constructor(html, clipboard, parser = new ImportParser()) {
    this.#h = html;
    this.#clipboard = clipboard;
    this.#parser = parser;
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
    return this.#h.el('div', {}, this.#h.el('h2', {}, 'Import project'), this.#h.el('p', { className: 'muted' }, 'Paste JSON in the format described in IMPORT_FORMAT.md. Parts you already own keep their stock. Pasting a project that already exists updates it to match: new parts are added, quantities changed, and parts it no longer lists are removed from that project (they stay in your inventory).'), copy);
  }

  #footer(submit) {
    const cancel = this.#h.el('button', { type: 'button', onClick: (e) => e.target.closest('dialog').close() }, 'Cancel');
    return this.#h.el('div', { className: 'dialog-actions' }, cancel, submit);
  }

  #preview(inventory, text, preview, submit) {
    try {
      this.#show(this.#parser.parse(text), inventory, preview, submit);
    } catch (error) {
      preview.textContent = text.trim() ? error.message : '';
      submit.textContent = 'Import';
      this.#state(preview, submit, true);
    }
  }

  #show(importer, inventory, preview, submit) {
    preview.textContent = importer.describe(inventory);
    submit.textContent = importer.isUpdate(inventory) ? 'Update project' : 'Import';
    this.#state(preview, submit, false);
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
