import { LinkList } from './LinkList.js';

export class ProjectView {
  #h;
  #app;
  #actions;
  #links;

  constructor(html, app, actions) {
    this.#h = html;
    this.#app = app;
    this.#actions = actions;
    this.#links = new LinkList(html);
  }

  render(inventory, projectId, onPick) {
    if (!inventory.projects.length) return this.#h.el('p', { className: 'empty' }, 'No projects yet. Use “Import project” to add one.');
    const project = inventory.hasProject(projectId) ? inventory.project(projectId) : inventory.projects[0];
    const needs = inventory.requirementsFor(project.id);
    return this.#h.el('section', {}, this.#picker(inventory, project, onPick), this.#status(project, needs), this.#table(needs));
  }

  #picker(inventory, project, onPick) {
    const options = inventory.projects.map((p) => this.#h.el('option', { value: p.id, selected: p.id === project.id }, p.name));
    return this.#h.el('label', { className: 'picker' }, 'Project ', this.#h.el('select', { onChange: (e) => onPick(e.target.value) }, options));
  }

  #status(project, needs) {
    const short = needs.filter((need) => !need.isMet());
    const text = short.length ? `Short on ${short.length} part(s)` : 'You have everything needed';
    return this.#h.el('div', { className: 'project-head' }, this.#h.el('p', {}, project.description), this.#h.el('strong', { className: short.length ? 'bad' : 'good' }, text), this.#buttons(project, short));
  }

  #buttons(project, short) {
    if (!this.#app.editable) return null;
    const build = this.#h.el('button', { className: 'primary', disabled: short.length > 0, onClick: () => this.#actions.build(project.id) }, 'Build (use parts)');
    return this.#h.el('span', { className: 'row-actions' }, build, this.#h.el('button', { onClick: () => this.#actions.removeProject(project.id) }, 'Delete project'));
  }

  #table(needs) {
    const head = this.#h.el('thead', {}, this.#h.el('tr', {}, ['Part', 'Need', 'Have', 'Short', 'Buy'].map((n) => this.#h.el('th', {}, n))));
    return this.#h.el('div', { className: 'table-wrap' }, this.#h.el('table', {}, head, this.#h.el('tbody', {}, needs.map((n) => this.#row(n)))));
  }

  #row(need) {
    const c = need.component;
    const cells = [`${c.name}${c.value ? ` (${c.value})` : ''}`, String(need.needed), String(c.quantity), need.shortfall ? String(need.shortfall) : '', this.#links.render(c.links)];
    return this.#h.el('tr', { className: need.isMet() ? '' : 'low' }, cells.map((cell) => this.#h.el('td', {}, cell)));
  }
}
