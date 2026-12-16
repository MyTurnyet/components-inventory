# Project import format

Use this document to have Claude (or any assistant) turn a bill of materials (BOM) into JSON
that the **Import project** button accepts.

## Quick start

1. In the site, click **Import project → Copy my part IDs** (so Claude can reuse parts you already own).
2. Start a chat with Claude, attach or paste **this file**, then paste your BOM and the part IDs:

   > Using the import format in this document, convert the BOM below into project JSON.
   > Reuse the ids from my existing part list where a part matches. Output only the JSON.
   >
   > My existing parts:
   > _(paste the copied part IDs)_
   >
   > BOM:
   > _(paste your BOM, a shopping cart, a tutorial's parts list, a Fritzing export…)_

3. Copy the JSON Claude returns, click **Import project**, and paste it. A preview shows how
   many parts are new. Click **Import**.

New parts arrive with **quantity 0**, so they show as low stock until you record what you actually
have. Parts you already own keep their stock, location, and notes.

## Format

```json
{
  "project": {
    "id": "temp-display",
    "name": "Temperature Display",
    "description": "Uno reads a DS18B20 and shows the temperature on a 16x2 LCD."
  },
  "parts": [
    {
      "id": "resistor-4k7",
      "name": "4.7kΩ resistor",
      "type": "Resistor",
      "value": "4.7kΩ 1/4W",
      "quantity": 1,
      "notes": "Pull-up for the DS18B20 data line",
      "links": [{ "label": "Mouser", "url": "https://www.mouser.com/..." }]
    }
  ]
}
```

A complete working example is in [`examples/example-project.json`](examples/example-project.json).

### `project`

| Field         | Required | Notes                                                                      |
| ------------- | -------- | -------------------------------------------------------------------------- |
| `name`        | yes      | Display name.                                                              |
| `id`          | no       | Lowercase letters, digits, dashes. Made from `name` if left out. Must not already exist. |
| `description` | no       | One line about what the project is.                                        |

### `parts[]`: one entry per distinct part

| Field          | Required | Notes                                                                                          |
| -------------- | -------- | ---------------------------------------------------------------------------------------------- |
| `name`         | yes      | Human-readable name, e.g. `"100nF ceramic capacitor"`.                                         |
| `type`         | yes      | Category used for the "By type" view: `Resistor`, `Capacitor`, `LED`, `Microcontroller`, `Sensor`, `Display`, `Transistor`, `IC`, `Connector`, `Switch`, `Module`… Singular, capitalised, and consistent. |
| `quantity`     | no       | **How many this project needs** (whole number, default `1`). This is not your stock.           |
| `id`           | no       | Lowercase-dash identifier, e.g. `resistor-10k`. **Use the existing id when the part is already in the inventory.** Made from `name` if left out. |
| `value`        | no       | Electrical value or spec: `10kΩ 1/4W`, `100µF 25V`, `5mm red`, `ATmega328P-PU`.                |
| `notes`        | no       | Anything useful: role in the circuit, part number, datasheet.                                  |
| `location`     | no       | Where it's stored, if known.                                                                   |
| `lowThreshold` | no       | Warn when stock is at or below this. Default `0`.                                              |
| `links`        | no       | `[{ "label": "...", "url": "https://..." }]`. `http(s)` only.                                  |

## Rules for the assistant generating the JSON

- Output **only** a single JSON code block. No commentary inside the JSON (JSON has no comments).
- One entry per distinct part. If a part appears on several BOM lines, either list it once with the
  total, or repeat it with the same `id`. Quantities are added together.
- Match existing parts by `id` from the supplied list. Do not create a near-duplicate such as
  `resistor-10k` and `10k-resistor`. If unsure, prefer the existing id.
- Pick `type` from the types already in use when one fits.
- Put units in `value` with the Ω / µ symbols (`4.7kΩ`, `100µF`), and keep the same value format across
  parts so they sort and search well.
- **Do not invent purchase links.** Include a `links` entry only if the BOM supplies the URL.
- Do not put stock counts anywhere. In the single-project format `quantity` is always "needed by this project".
- Use the single-project format (`project` + `parts`) unless asked for several projects.
- Whole numbers only for quantities.

## Several projects at once (full inventory shape)

The importer also accepts the same shape as `data/inventory.json`, with top-level `components` and
`projects`. Use it when a BOM covers several related boards. Differences from the single-project format:

- `components[].quantity` is **your stock** (use `0` unless the BOM says what you own), and
  `components[].lowThreshold` is the low-stock warning level.
- Each project lists `parts: [{ "componentId": "...", "quantity": N }]`, where `quantity` is how many
  that project needs. Every `componentId` must exist in `components`.
- Parts already in your inventory keep their stock. Only new parts are added.
- Nothing is imported if any project id already exists.

If the single-project format would do, prefer it. It's harder to get wrong.

## What the import does

**New project** (its `id` isn't in the inventory yet):
- Creates the project with the given parts and quantities.
- Adds each part that isn't in the inventory yet, with stock **0**.
- Leaves parts you already have untouched, including their stock, links, and notes.

**Existing project** (same `id`): re-importing **updates the project to match the JSON**.
- Parts in the JSON that the project doesn't have are **added**.
- Parts whose `quantity` differs get the **new quantity**.
- Parts the project has but the JSON no longer lists are **removed from that project**.
- The description is updated if the JSON has one (otherwise it is kept), and the name follows the JSON.
- Removed parts are only detached from the project. They stay in your inventory with their stock.
- Stock, location, notes and links of parts you already own are never changed by an import.

The Import dialog previews every change first (`+` added, `~` quantity changed, `−` removed), and its
button reads **Update project** when it matched an existing one. Nothing is saved until you click it.

To re-import a revised BOM, give Claude the **same project `id`** and the full, current parts list
(not just the changes), because anything missing from the list is removed from the project.

Invalid JSON, or a bundle that references an unknown part, changes nothing.
