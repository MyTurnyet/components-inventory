import { ProjectDiff } from './ProjectDiff.js';

export class ProjectSync {
  isUpdate(inventory, project) {
    return inventory.hasProject(project.id);
  }

  apply(inventory, project) {
    if (!this.isUpdate(inventory, project)) return inventory.withProject(project);
    return inventory.withProject(inventory.project(project.id).syncedWith(project));
  }

  describe(inventory, project, importedNames = new Map()) {
    if (!this.isUpdate(inventory, project)) return `New project "${project.name}": ${project.parts.length} part(s).`;
    const diff = new ProjectDiff(inventory.project(project.id), project);
    const header = `Updating "${project.name}": ${diff.summary()}.`;
    return [header, ...diff.lines((id) => this.#nameOf(inventory, importedNames, id))].join('\n');
  }

  #nameOf(inventory, importedNames, id) {
    if (inventory.has(id)) return inventory.component(id).name;
    return importedNames.get(id) ?? id;
  }
}
