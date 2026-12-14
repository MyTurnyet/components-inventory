import { ViewState } from './ViewState.js';

export class Page {
  #h;
  #app;
  #actions;
  #views;
  #state = new ViewState();
  #banner;
  #tabs;
  #content;

  constructor(html, app, actions, views) {
    this.#h = html;
    this.#app = app;
    this.#actions = actions;
    this.#views = views;
    [this.#banner, this.#tabs, this.#content] = ['banner', 'tabs', 'content'].map((name) => html.el('div', { className: `slot-${name}` }));
    app.subscribe(() => this.refresh());
  }

  mount(root) {
    root.append(this.#header(), this.#search(), this.#banner, this.#tabs, this.#content);
    this.refresh();
  }

  refresh() {
    this.#banner.replaceChildren(this.#views.banner.render(this.#app.inventory));
    this.#tabs.replaceChildren(...this.#tabButtons());
    this.#content.replaceChildren(this.#currentView());
  }

  #header() {
    const mode = this.#app.editable ? 'Editing — saves to data/inventory.json' : 'Read-only view';
    return this.#h.el('header', {}, this.#h.el('h1', {}, 'Arduino Parts Inventory'), this.#h.el('span', { className: 'mode' }, mode), this.#toolbar());
  }

  #toolbar() {
    if (!this.#app.editable) return null;
    const add = this.#h.el('button', { className: 'primary', onClick: () => this.#actions.addComponent() }, 'Add part');
    return this.#h.el('span', { className: 'row-actions' }, add, this.#h.el('button', { onClick: () => this.#actions.importProject() }, 'Import project'));
  }

  #search() {
    const input = this.#h.el('input', { type: 'search', placeholder: 'Search parts…', 'aria-label': 'Search parts', onInput: (e) => this.#set({ query: e.target.value }) });
    return this.#h.el('div', { className: 'search' }, input);
  }

  #tabButtons() {
    return [['type', 'By type'], ['project', 'By project']].map(([view, label]) => {
      const pressed = String(this.#state.view === view);
      return this.#h.el('button', { className: 'tab', 'aria-pressed': pressed, onClick: () => this.#set({ view }) }, label);
    });
  }

  #currentView() {
    const inventory = this.#app.inventory;
    if (this.#state.view === 'project') return this.#views.project.render(inventory, this.#state.projectId, (projectId) => this.#set({ projectId }));
    return this.#views.type.render(inventory, this.#state, (changes) => this.#set(changes));
  }

  #set(changes) {
    this.#state = this.#state.with(changes);
    this.refresh();
  }
}
