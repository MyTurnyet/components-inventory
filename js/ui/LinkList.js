export class LinkList {
  #h;

  constructor(html) {
    this.#h = html;
  }

  render(links) {
    return this.#h.el('span', { className: 'links' }, links.map((link) => this.#anchor(link)));
  }

  #anchor(link) {
    return this.#h.el('a', { href: link.url, target: '_blank', rel: 'noopener noreferrer' }, link.label);
  }
}
