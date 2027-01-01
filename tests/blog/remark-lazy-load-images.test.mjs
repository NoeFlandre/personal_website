import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { after } from "node:test";
import sharp from "sharp";

import { remarkLazyLoadImages } from "../../src/utils/remarkLazyLoadImages.mjs";

test("remarkLazyLoadImages marks markdown images as loading=lazy", async () => {
  const tree = {
    type: "root",
    children: [
      {
        type: "paragraph",
        children: [
          {
            type: "image",
            url: "/hero.png",
            alt: "hero",
          },
        ],
      },
    ],
  };

  const transform = remarkLazyLoadImages({ publicDir });
  await transform(tree);

  const imageNode = tree.children[0].children[0];
  assert.equal(imageNode.data.hProperties.loading, "lazy");
});

test("remarkLazyLoadImages preserves existing image hProperties", async () => {
  const tree = {
    type: "root",
    children: [
      {
        type: "image",
        url: "/avatar.png",
        alt: "avatar",
        data: {
          hProperties: {
            decoding: "async",
          },
        },
      },
    ],
  };

  const transform = remarkLazyLoadImages({ publicDir });
  await transform(tree);

  const imageNode = tree.children[0];
  assert.equal(imageNode.data.hProperties.loading, "lazy");
  assert.equal(imageNode.data.hProperties.decoding, "async");
});

test("remarkLazyLoadImages leaves non-image nodes untouched", async () => {
  const tree = {
    type: "root",
    children: [
      { type: "paragraph", children: [{ type: "text", value: "Intro" }] },
      { type: "image", url: "/hero.png", alt: "hero" },
    ],
  };

  const transform = remarkLazyLoadImages({ publicDir });
  await transform(tree);

  assert.equal(tree.data, undefined);
  assert.equal(tree.children[0].data, undefined);
  assert.equal(tree.children[0].children[0].data, undefined);
  assert.equal(tree.children[1].data.hProperties.loading, "lazy");
});

const publicDir = mkdtempSync(path.join(tmpdir(), "lazy-images-"));
const writeImage = (name, width, height) =>
  sharp({ create: { width, height, channels: 3, background: "white" } }).toFile(
    path.join(publicDir, name)
  );
await writeImage("a.png", 40, 20);
await writeImage("b.webp", 30, 60);
writeFileSync(
  path.join(publicDir, "c.svg"),
  '<svg xmlns="http://www.w3.org/2000/svg" width="30pt" height="60pt"></svg>'
);
after(() => rmSync(publicDir, { recursive: true, force: true }));

async function transformHtml(value) {
  const tree = { type: "root", children: [{ type: "html", value }] };
  await remarkLazyLoadImages({ publicDir })(tree);
  return tree.children[0].value;
}

test("remarkLazyLoadImages lazy-loads raw HTML images and reserves their space", async () => {
  assert.equal(
    await transformHtml(
      '<figure>\n  <img src="/a.png" alt="a" />\n  <IMG src="/b.webp">\n</figure>'
    ),
    '<figure>\n  <img loading="lazy" width="40" height="20" src="/a.png" alt="a" />\n  <img loading="lazy" width="30" height="60" src="/b.webp">\n</figure>'
  );
});

test("remarkLazyLoadImages keeps raw HTML images it should not change", async () => {
  for (const html of [
    '<img src="/a.png"\n  loading = "eager" alt="a">',
    '<img src="/a.png" width="10">',
    '<img src="/a.png" height="10">',
    '<img src="/missing.png">',
    '<img src="/c.svg">',
    '<img src="https://example.com/a.png">',
    '<p data-src="/a.png">img</p>',
  ]) {
    assert.equal(await transformHtml(html), html);
  }
});
