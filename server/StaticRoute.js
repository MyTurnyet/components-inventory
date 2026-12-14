import { readFile } from 'node:fs/promises';
import { extname, join, relative, resolve, sep } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};
const PUBLIC = /^(index\.html|css\/|js\/|data\/|examples\/)/;

export class StaticRoute {
  #root;

  constructor(root) {
    this.#root = resolve(root);
  }

  matches(request) {
    return request.method === 'GET';
  }

  async handle(request, response) {
    const file = this.#locate(request.url);
    try {
      this.#send(response, file, await readFile(file));
    } catch {
      response.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
    }
  }

  #locate(url) {
    const path = decodeURIComponent(new URL(url, 'http://local').pathname);
    const full = resolve(join(this.#root, path === '/' ? '/index.html' : path));
    return this.#isPublic(full) ? full : null;
  }

  #isPublic(full) {
    const inside = relative(this.#root, full).split(sep).join('/');
    return PUBLIC.test(inside);
  }

  #send(response, file, content) {
    const type = TYPES[extname(file)] ?? 'application/octet-stream';
    response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' }).end(content);
  }
}
