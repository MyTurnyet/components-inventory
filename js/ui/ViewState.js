export class ViewState {
  constructor({ view = 'type', type = 'All', projectId = null, query = '' } = {}) {
    Object.assign(this, { view, type, projectId, query });
    Object.freeze(this);
  }

  with(changes) {
    return new ViewState({ ...this, ...changes });
  }
}
