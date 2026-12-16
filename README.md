# Arduino Parts Inventory

Track electronic components and the Arduino projects that use them: see what's running low,
update counts as you use parts, and check whether you have everything for a build.

- **By type** shows resistors, capacitors, LEDs and so on, with a type filter and search.
- **By project** shows what each project needs against what you have, what's short, and where to buy it.
- A banner lists parts at or below their low-stock threshold.
- **Build** subtracts a project's parts from stock (with a confirmation).
- Everything lives in one file, [`data/inventory.json`](data/inventory.json).

## Using it

You need [Node.js](https://nodejs.org) 20 or newer. There is nothing to install.

```bash
npm start
```

Open <http://localhost:3000>. Changes are written straight to `data/inventory.json`.
Commit and push that file when you want the published view to update:

```bash
git add data/inventory.json && git commit -m "Update inventory" && git push
```

The server listens on `127.0.0.1` only. Set `PORT` to use another port.

## Publishing to GitHub Pages (read-only view)

1. Push this repository to GitHub.
2. **Settings → Pages → Build and deployment → Deploy from a branch**, then pick `main` and `/ (root)`.
3. Open the published URL. It loads `data/inventory.json` and shows a read-only view
   (browse, filter, search, low-stock banner), which is handy for checking stock in a shop from your phone.

GitHub Pages can't write files, so editing only works through `npm start`. The page detects this itself.

## Adding parts

- **Add part** on the site, or edit `data/inventory.json` directly.
- **Import project** takes a BOM converted to JSON. See [IMPORT_FORMAT.md](IMPORT_FORMAT.md): give that file to
  Claude along with your BOM and it will produce the JSON. Try [`examples/example-project.json`](examples/example-project.json).
  Importing a project whose `id` already exists **updates** it: parts are added, quantities changed, and parts no longer
  listed are removed from that project (they stay in your inventory). The dialog previews the changes first.
- **New project / Edit project** on the By project tab, and **Edit** on a part to choose which projects use it.
- **Merge** folds a duplicate part into the one you keep (stock is added, projects are re-pointed).

## Data format

```json
{
  "components": [
    { "id": "resistor-10k", "name": "10k resistor", "type": "Resistor", "value": "10kΩ 1/4W",
      "quantity": 120, "lowThreshold": 25, "location": "Drawer 2", "notes": "",
      "links": [{ "label": "Digi-Key", "url": "https://www.digikey.com/..." }] }
  ],
  "projects": [
    { "id": "blink", "name": "Blink", "description": "",
      "parts": [{ "componentId": "resistor-10k", "quantity": 1 }] }
  ]
}
```

The server validates every save, so a bad edit can't corrupt the file. Which projects use a part is derived
from the project lists, so it never needs entering twice.

## Development

```bash
npm test
```

Plain `node:test`, no dependencies and no mocking library. The domain model (`js/domain`) is immutable and shared by the
browser and the server. Storage sits behind a small interface (`load`, `save`, `writable`, `available`) with API,
static-file and in-memory implementations.

```
index.html, css/        page and styles
js/domain/              Component, Project, Inventory, ProjectImport, …  (pure, tested)
js/store/               where the inventory comes from / goes to
js/app/                 InventoryApp (state) and InventoryActions (user intents)
js/ui/                  views and dialogs
server/                 local server that saves data/inventory.json
data/inventory.json     your data
```
