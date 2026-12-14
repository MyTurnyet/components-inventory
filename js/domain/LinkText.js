export class LinkText {
  parse(text) {
    const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);
    return lines.map((line) => this.#parseLine(line));
  }

  #parseLine(line) {
    const [first, ...rest] = line.split('|').map((part) => part.trim());
    return rest.length ? { label: first, url: rest.join('|') } : { label: '', url: first };
  }

  format(links) {
    return links.map((link) => `${link.label} | ${link.url}`).join('\n');
  }
}
