import assert from "node:assert/strict";
import { mkdir, mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { findRepoRoot, repoRoot } from "../../src/utils/repoRoot.ts";

test("the repository root is found from the source module", () => {
  assert.equal(
    path.resolve(repoRoot),
    path.resolve(fileURLToPath(new URL("../../", import.meta.url)))
  );
});

test("the repository root is found from any bundled module depth", async () => {
  const root = await realpath(await mkdtemp(path.join(tmpdir(), "repo-root-")));

  try {
    const chunks = path.join(root, "dist/.prerender/chunks");
    await mkdir(chunks, { recursive: true });
    await writeFile(path.join(root, "package.json"), "{}");

    assert.equal(findRepoRoot(pathToFileURL(path.join(root, "entry.mjs")).href), root);
    assert.equal(findRepoRoot(pathToFileURL(path.join(chunks, "about.mjs")).href), root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
