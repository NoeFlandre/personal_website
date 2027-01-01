import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { visit } from "unist-util-visit";

const PUBLIC_DIR = fileURLToPath(new URL("../../public", import.meta.url));
const RAW_IMAGE = /<img\s[^>]*>/gi;
const LOADING_OR_SIZE = /\s(?:loading|width|height)\s*=/i;
const LOCAL_SOURCE = /\ssrc="(\/[^"]+)"/i;

/**
 * Lazy-loads a raw HTML image and reserves its space, so that links to a heading below it still
 * land on that heading. Images with an unknown size, or with their own settings, stay as written.
 */
async function lazyLoadRawImage(tag, publicDir) {
  const source = tag.match(LOCAL_SOURCE)?.[1];
  if (!source || LOADING_OR_SIZE.test(tag)) return tag;

  try {
    const { format, width, height } = await sharp(path.join(publicDir, source)).metadata();
    // sharp reads SVG points as pixels, so the reserved size would be wrong.
    if (format === "svg") return tag;
    return `<img loading="lazy" width="${width}" height="${height}"${tag.slice("<img".length)}`;
  } catch {
    return tag;
  }
}

export function remarkLazyLoadImages({ publicDir = PUBLIC_DIR } = {}) {
  return async (tree) => {
    visit(tree, "image", (node) => {
      node.data = node.data || {};
      node.data.hProperties = node.data.hProperties || {};
      node.data.hProperties.loading = "lazy";
    });

    const htmlNodes = [];
    visit(tree, "html", (node) => {
      htmlNodes.push(node);
    });
    for (const node of htmlNodes) {
      const tags = node.value.match(RAW_IMAGE) ?? [];
      const lazyTags = await Promise.all(tags.map((tag) => lazyLoadRawImage(tag, publicDir)));
      node.value = node.value.replace(RAW_IMAGE, () => lazyTags.shift());
    }
  };
}
