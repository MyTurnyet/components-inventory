import { Requirement } from './Requirement.js';

export class Inventory {
  constructor(components = [], projects = []) {
    this.components = Object.freeze([...components]);
    this.projects = Object.freeze([...projects]);
    this.#checkUnique(this.components, 'component');
    this.#checkUnique(this.projects, 'project');
    this.projects.forEach((project) => this.#checkReferences(project));
    Object.freeze(this);
  }

  #checkUnique(items, label) {
    const ids = items.map((item) => item.id);
    const duplicate = ids.find((id, index) => ids.indexOf(id) !== index);
    if (duplicate) throw new Error(`Duplicate ${label} id: ${duplicate}`);
  }

  #checkReferences(project) {
    const unknown = project.parts.find((part) => !this.has(part.componentId));
    if (unknown) throw new Error(`${project.name} uses unknown component: ${unknown.componentId}`);
  }

  has(id) {
    return this.components.some((component) => component.id === id);
  }

  hasProject(id) {
    return this.projects.some((project) => project.id === id);
  }

  component(id) {
    const found = this.components.find((component) => component.id === id);
    if (!found) throw new Error(`Unknown component: ${id}`);
    return found;
  }

  project(id) {
    const found = this.projects.find((project) => project.id === id);
    if (!found) throw new Error(`Unknown project: ${id}`);
    return found;
  }

  types() {
    return [...new Set(this.components.map((component) => component.type))].sort();
  }

  componentsOfType(type) {
    return this.components.filter((component) => component.type === type);
  }

  lowStock() {
    return this.components.filter((component) => component.isLow());
  }

  projectsUsing(componentId) {
    return this.projects.filter((project) => project.uses(componentId));
  }

  requirementsFor(projectId) {
    const parts = this.project(projectId).parts;
    return parts.map((part) => new Requirement(this.component(part.componentId), part.quantity));
  }

  canBuild(projectId) {
    return this.requirementsFor(projectId).every((requirement) => requirement.isMet());
  }

  partList() {
    return this.components
      .map((c) => `${c.id} | ${c.name} | ${c.type}${c.value ? ` | ${c.value}` : ''}`)
      .join('\n');
  }

  withComponent(component) {
    return new Inventory(this.#upsert(this.components, component), this.projects);
  }

  withProject(project) {
    return new Inventory(this.components, this.#upsert(this.projects, project));
  }

  #upsert(items, item) {
    const index = items.findIndex((existing) => existing.id === item.id);
    return index < 0 ? [...items, item] : items.with(index, item);
  }

  withoutComponent(id) {
    const users = this.projectsUsing(id);
    if (users.length) throw new Error(`${id} is used by: ${users.map((p) => p.name).join(', ')}`);
    return new Inventory(this.components.filter((c) => c.id !== id), this.projects);
  }

  withoutProject(id) {
    return new Inventory(this.components, this.projects.filter((p) => p.id !== id));
  }

  withQuantity(id, quantity) {
    return this.withComponent(this.component(id).withQuantity(quantity));
  }

  adjusted(id, delta) {
    return this.withComponent(this.component(id).adjustedBy(delta));
  }

  built(projectId) {
    const requirements = this.requirementsFor(projectId);
    const short = requirements.filter((requirement) => !requirement.isMet());
    if (short.length) throw new Error(`Not enough: ${short.map((r) => r.component.name).join(', ')}`);
    return requirements.reduce((inventory, r) => inventory.adjusted(r.component.id, -r.needed), this);
  }
}
