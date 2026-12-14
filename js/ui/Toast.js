export class Toast {
  #h;

  constructor(html) {
    this.#h = html;
  }

  show(message, isError = false) {
    const toast = this.#h.el('div', { className: `toast${isError ? ' error' : ''}`, role: 'status' }, message);
    this.#h.showToast(toast);
  }
}
