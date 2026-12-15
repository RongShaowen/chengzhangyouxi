import { existsSync, mkdirSync, copyFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const nm = join(root, "node_modules");
function ensureDir(p) { mkdirSync(p, { recursive: true }); }

const sqlDest = join(root, "public", "sqljs");
ensureDir(sqlDest);
const sqlDist = join(nm, "sql.js", "dist");
if (existsSync(sqlDist)) {
  for (const name of readdirSync(sqlDist)) {
    if (name.startsWith("sql-wasm") && (name.endsWith(".js") || name.endsWith(".wasm"))) {
      copyFileSync(join(sqlDist, name), join(sqlDest, name));
    }
  }
  console.log("Copied sql.js wasm/js to public/sqljs");
}

const pySrc = join(nm, "pyodide");
const pyDest = join(root, "public", "pyodide");
ensureDir(pyDest);
if (existsSync(pySrc)) {
  for (const name of readdirSync(pySrc)) {
    const from = join(pySrc, name);
    if (!statSync(from).isFile()) continue;
    if (name.endsWith('.js') || name.endsWith('.mjs') || name.endsWith('.wasm') || name.endsWith('.zip') || name.endsWith('.json') || name.endsWith('.ts') || name === 'package.json') {
      copyFileSync(from, join(pyDest, name));
    }
  }
  console.log("Copied pyodide files to public/pyodide");
}
console.log("Assets copied.");
