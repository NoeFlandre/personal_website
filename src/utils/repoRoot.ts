import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Finds the repository root by walking up from a module to package.json.
 * The build bundles modules at a depth that depends on the Astro version, so a
 * fixed relative path is not reliable, and process.cwd() may be another folder.
 */
export function findRepoRoot(moduleUrl: string): string {
  let directory = path.dirname(fileURLToPath(moduleUrl));
  while (!existsSync(path.join(directory, "package.json"))) {
    directory = path.dirname(directory);
  }
  return directory;
}

export const repoRoot = findRepoRoot(import.meta.url);
