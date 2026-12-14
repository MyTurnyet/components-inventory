export class ApiRoute {
  #file;

  constructor(file) {
    this.#file = file;
  }

  matches(request) {
    return new URL(request.url, 'http://local').pathname === '/api/inventory';
  }

  async handle(request, response) {
    if (request.method === 'GET') return this.#reply(response, 200, await this.#file.read());
    if (request.method === 'PUT') return this.#store(request, response);
    return this.#reply(response, 405, this.#error('Method not allowed'));
  }

  async #store(request, response) {
    try {
      await this.#file.write(await this.#body(request));
      this.#reply(response, 200, '{"ok":true}');
    } catch (error) {
      this.#reply(response, 400, this.#error(error.message));
    }
  }

  async #body(request) {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    return Buffer.concat(chunks).toString('utf8');
  }

  #error(message) {
    return JSON.stringify({ error: message });
  }

  #reply(response, status, body) {
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(body);
  }
}
