import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ApiRoute } from './ApiRoute.js';
import { InventoryFile } from './InventoryFile.js';
import { InventoryServer } from './InventoryServer.js';
import { StaticRoute } from './StaticRoute.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = new InventoryFile(join(root, 'data', 'inventory.json'));
const server = new InventoryServer([new ApiRoute(file), new StaticRoute(root)]);
const port = Number(process.env.PORT ?? 3000);

await server.listen(port);
console.log(`Inventory running at http://localhost:${port}  (Ctrl+C to stop)`);
console.log('Edits are saved to data/inventory.json. Commit and push it to update the GitHub Pages view.');
