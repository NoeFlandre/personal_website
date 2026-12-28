import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("astro config prebundles leaflet for the about map", () => {
  const source = readFileSync(new URL("../../astro.config.mjs", import.meta.url), "utf8");

  assert.match(source, /optimizeDeps:\s*\{[\s\S]*include:\s*\[\s*"leaflet"\s*\]/);
});

test("remark-collapse configuration uses a typed plugin without compiler suppressions", () => {
  const config = readFileSync(new URL("../../astro.config.mjs", import.meta.url), "utf8");
  const declarations = readFileSync(new URL("../../src/types.d.ts", import.meta.url), "utf8");

  assert.doesNotMatch(config, /@ts-(?:expect-error|ignore|nocheck)/);
  assert.match(
    declarations,
    /remarkCollapse:\s*import\("unified"\)\.Plugin<\[CollapseOptions\],\s*import\("mdast"\)\.Root>/
  );
});

test("sitemap priority config has no post-year buckets", () => {
  const source = readFileSync(new URL("../../astro.config.mjs", import.meta.url), "utf8");

  assert.doesNotMatch(source, /\/posts\/20\d/);
  assert.doesNotMatch(source, /Recent blog posts \(2024-2025\)/);
});
