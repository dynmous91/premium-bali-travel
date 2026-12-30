// vinext loads next.config.ts as an ES module, where `require` does not exist.
// Some hosts add a require() call to that file at build time, so provide one.
import { createRequire } from "node:module";
import { join } from "node:path";

globalThis.require ??= createRequire(join(process.cwd(), "package.json"));
