import assert from "node:assert/strict";
import test from "node:test";

import { slugifyAll, slugifyStr } from "../../src/utils/slugify.ts";

test("slugifyStr converts a label to kebab case", () => {
  assert.equal(slugifyStr("Machine Learning"), "machine-learning");
});

test("slugifyAll converts every label in order", () => {
  assert.deepEqual(slugifyAll(["Machine Learning", "GIS"]), ["machine-learning", "gis"]);
});
