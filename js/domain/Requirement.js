export class Requirement {
  constructor(component, needed) {
    this.component = component;
    this.needed = needed;
    Object.freeze(this);
  }

  get shortfall() {
    return Math.max(0, this.needed - this.component.quantity);
  }

  isMet() {
    return this.shortfall === 0;
  }
}
