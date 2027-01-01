import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import test from "node:test";

const repoRoot = new URL("../../", import.meta.url);

// One tsc run covers every file in tests/typechecks: post-layout-metadata.ts (nullable
// modDatetime from content entries) and js-helpers.ts (typed parameters in JS helpers).
test("the typecheck fixtures compile against the generated content types", () => {
  execFileSync("npx", ["astro", "sync"], { cwd: repoRoot, stdio: "pipe" });

  const { status, stdout, stderr } = spawnSync(
    "npx",
    ["tsc", "--noEmit", "--project", "tests/typechecks/tsconfig.json"],
    { cwd: repoRoot, encoding: "utf8" }
  );
  assert.equal(status, 0, `${stdout}${stderr}`);
});
