// The vinext CLI also reads next.config.ts from disk, as an ES module. Hostinger
// rewrites that file as CommonJS, so define the CommonJS globals to let it load.
// The settings the site needs come from next.settings.mjs through vite.config.ts.
import { createRequire } from "node:module";
import { join } from "node:path";

const root = process.cwd();

globalThis.require ??= createRequire(join(root, "package.json"));
globalThis.module ??= { exports: {} };
globalThis.exports ??= globalThis.module.exports;
globalThis.__dirname ??= root;
globalThis.__filename ??= join(root, "next.config.ts");
