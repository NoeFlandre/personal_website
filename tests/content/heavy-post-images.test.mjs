import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { readRepoFile } from "../helpers/repo-files.mjs";

const PUBLIC_DIR = fileURLToPath(new URL("../../public", import.meta.url));
const MAX_WIDTH = 1600;
const MAX_POST_BYTES = 1.5 * 1024 * 1024;

const getLocalImages = (source) => [
  ...new Set(source.match(/\/assets\/img\/[^\s"')\]]+\.(?:avif|gif|jpe?g|png|webp)/gi) ?? []),
];

for (const slug of [
  "survival_guide_in_ai",
  "describe-place-on-earth-part1-wikidata",
  "starting-youtube-channel",
  "giving-agents-hands",
]) {
  test(`${slug} serves web-sized WebP images`, async () => {
    const images = getLocalImages(readRepoFile(`src/content/blog/2026/${slug}.md`));
    assert.ok(images.length > 0, "no local images found");

    let totalBytes = 0;
    for (const image of images) {
      const file = path.join(PUBLIC_DIR, image);
      assert.ok(existsSync(file), `${image} does not exist`);

      const { format, width } = await sharp(file).metadata();
      assert.equal(format, "webp", `${image} is not WebP`);
      assert.ok(width <= MAX_WIDTH, `${image} is ${width}px wide`);
      totalBytes += statSync(file).size;
    }
    assert.ok(totalBytes <= MAX_POST_BYTES, `images weigh ${totalBytes} bytes`);
  });
}

test("image-specific style rules point at images that exist", () => {
  const images = getLocalImages(readRepoFile("src/styles/typography.css"));
  assert.ok(images.length > 0, "no image rules found");
  for (const image of images) {
    assert.ok(existsSync(path.join(PUBLIC_DIR, image)), `${image} does not exist`);
  }
});
