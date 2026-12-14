const ATTRIBUTE_ONLY = new Set(['list', 'form']);

export class Html {
  #document;

  constructor(document) {
    this.#document = document;
  }

  el(tag, props = {}, ...children) {
    const node = this.#document.createElement(tag);
    for (const [key, value] of Object.entries(props)) this.#apply(node, key, value);
    node.append(...children.flat().filter((child) => child != null && child !== false));
    return node;
  }

  #apply(node, key, value) {
    if (key.startsWith('on')) node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key in node && !ATTRIBUTE_ONLY.has(key)) node[key] = value;
    else node.setAttribute(key, value);
  }

  showModal(dialog) {
    this.#document.body.append(dialog);
    dialog.addEventListener('close', () => dialog.remove());
    dialog.showModal();
  }

  showToast(toast, milliseconds = 4000) {
    this.#document.body.append(toast);
    setTimeout(() => toast.remove(), milliseconds);
  }
}
