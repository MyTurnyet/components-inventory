import { InventoryActions } from './app/InventoryActions.js';
import { InventoryApp } from './app/InventoryApp.js';
import { ApiInventoryStore } from './store/ApiInventoryStore.js';
import { StaticInventoryStore } from './store/StaticInventoryStore.js';
import { StoreChooser } from './store/StoreChooser.js';
import { Banner } from './ui/Banner.js';
import { ComponentDialog } from './ui/ComponentDialog.js';
import { ComponentTable } from './ui/ComponentTable.js';
import { Html } from './ui/Html.js';
import { ImportDialog } from './ui/ImportDialog.js';
import { MergeDialog } from './ui/MergeDialog.js';
import { Page } from './ui/Page.js';
import { ProjectDialog } from './ui/ProjectDialog.js';
import { ProjectView } from './ui/ProjectView.js';
import { Toast } from './ui/Toast.js';
import { TypeView } from './ui/TypeView.js';

class BrowserConfirmer {
  ask(message) {
    return window.confirm(message);
  }
}

const html = new Html(document);
const request = window.fetch.bind(window);
const store = await new StoreChooser([new ApiInventoryStore(request), new StaticInventoryStore(request)]).choose();
const app = new InventoryApp(store, await store.load());
const dialogs = { component: new ComponentDialog(html), project: new ProjectDialog(html), merge: new MergeDialog(html), import: new ImportDialog(html, navigator.clipboard) };
const actions = new InventoryActions(app, dialogs, new Toast(html), new BrowserConfirmer());
const table = new ComponentTable(html, app, actions);
const views = { banner: new Banner(html), type: new TypeView(html, table), project: new ProjectView(html, app, actions) };

new Page(html, app, actions, views).mount(document.getElementById('app'));
