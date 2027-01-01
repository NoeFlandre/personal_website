import assert from "node:assert/strict";
import test from "node:test";
import { readRepoFile } from "../helpers/repo-files.mjs";

test("global.css declares the root view transition name once", () => {
  const css = readRepoFile("src/styles/global.css");

  assert.equal(css.match(/view-transition-name:\s*root;/g)?.length, 1);
});

test("global.css has no animation-duration that the fade shorthand overrides", () => {
  assert.doesNotMatch(readRepoFile("src/styles/global.css"), /animation-duration/);
});
