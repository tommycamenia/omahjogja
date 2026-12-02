import { cpSync, lstatSync, mkdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const project = new URL("../", import.meta.url);
const output = new URL("dist/", project);
const outputPath = fileURLToPath(output);
const projectPath = fileURLToPath(project);

if (!outputPath.startsWith(projectPath) || outputPath === projectPath
  || lstatSync(outputPath, { throwIfNoEntry: false })?.isSymbolicLink()) {
  throw new Error("Direktori build harus berada di dalam proyek.");
}

rmSync(outputPath, { recursive: true, force: true });
mkdirSync(outputPath, { recursive: true });

for (const asset of ["index.html", "rumah.html", "styles.css", "site.js", "listings.js", "assets"]) {
  cpSync(new URL(asset, project), new URL(asset, output), { recursive: true });
}
