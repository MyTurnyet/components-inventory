export class ProjectDiff {
  constructor(current, incoming) {
    this.added = Object.freeze(incoming.parts.filter((part) => !current.uses(part.componentId)));
    this.removed = Object.freeze(current.parts.filter((part) => !incoming.uses(part.componentId)));
    this.changed = Object.freeze(this.#changes(current, incoming));
    Object.freeze(this);
  }

  #changes(current, incoming) {
    const kept = incoming.parts.filter((part) => current.uses(part.componentId));
    const changed = kept.filter((part) => current.quantityOf(part.componentId) !== part.quantity);
    return changed.map((part) => ({ componentId: part.componentId, from: current.quantityOf(part.componentId), to: part.quantity }));
  }

  isEmpty() {
    return !this.added.length && !this.changed.length && !this.removed.length;
  }

  summary() {
    if (this.isEmpty()) return 'no changes to parts';
    return `${this.added.length} added, ${this.changed.length} quantity changed, ${this.removed.length} removed`;
  }

  lines(nameOf) {
    return [
      ...this.added.map((part) => `+ ${nameOf(part.componentId)} ×${part.quantity}`),
      ...this.changed.map((change) => `~ ${nameOf(change.componentId)} ${change.from} → ${change.to}`),
      ...this.removed.map((part) => `− ${nameOf(part.componentId)}`),
    ];
  }
}
