import { createServer } from 'node:http';

export class InventoryServer {
  #routes;

  constructor(routes) {
    this.#routes = routes;
  }

  listen(port, host = '127.0.0.1') {
    const server = createServer((request, response) => this.#handle(request, response));
    return new Promise((done) => server.listen(port, host, () => done(server)));
  }

  async #handle(request, response) {
    const route = this.#routes.find((candidate) => candidate.matches(request));
    try {
      await route.handle(request, response);
    } catch (error) {
      response.writeHead(500, { 'Content-Type': 'text/plain' }).end(error.message);
    }
  }
}
