// @ts-check
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import sitemap, { ChangeFreqEnum } from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import rehypeKatex from "rehype-katex";
import remarkCollapse from "remark-collapse";
import remarkMath from "remark-math";
import remarkToc from "remark-toc";
import { SITE } from "./src/site-config.js";
import { remarkLazyLoadImages } from "./src/utils/remarkLazyLoadImages.mjs";
import { removeStylesheetLinksFromStaticRedirect } from "./src/utils/removeStylesheetLinksFromStaticRedirect.mjs";

/** @type {import("astro").AstroIntegration} */
const stripStaticRedirectStylesheet = {
  name: "strip-static-redirect-stylesheet",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      if (SITE.showArchives) return;

      const archiveRedirectPath = new URL("./archives/index.html", dir);
      const source = await readFile(archiveRedirectPath, "utf8");
      const cleaned = removeStylesheetLinksFromStaticRedirect(source);

      if (source !== cleaned) {
        await writeFile(archiveRedirectPath, cleaned);
      }
    },
  },
};

// https://astro.build/config
export default defineConfig({
  site: SITE.website,
  trailingSlash: "never",
  // Keep the spacing between inline elements that the site was designed with.
  compressHTML: true,
  markdown: {
    processor: unified({
      remarkPlugins: [
        remarkMath,
        remarkToc,
        [remarkCollapse, { test: "Table of contents" }],
        [remarkLazyLoadImages, { publicDir: fileURLToPath(new URL("./public", import.meta.url)) }],
      ],
      rehypePlugins: [rehypeKatex],
    }),
    shikiConfig: {
      // For more themes, visit https://shiki.style/themes
      themes: { light: "min-light", dark: "night-owl" },
      wrap: true,
    },
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        // Always exclude archives if not showing them
        if (!SITE.showArchives && page.endsWith("/archives")) return false;

        return true;
      },
      serialize: (item) => {
        // Remove trailing slash from URL if present (except for root)
        if (item.url.endsWith("/") && item.url !== SITE.website + "/") {
          item.url = item.url.slice(0, -1);
        }

        const url = item.url;

        // Set defaults
        item.changefreq = ChangeFreqEnum.MONTHLY;
        item.priority = 0.5;

        // Homepage - highest priority, frequent updates
        if (url === SITE.website || url === SITE.website + "/") {
          item.priority = 1.0;
          item.changefreq = ChangeFreqEnum.DAILY;
          item.lastmod = new Date().toISOString();
        }
        // Main section pages
        else if (url.endsWith("/posts") || url.endsWith("/about")) {
          item.priority = 0.9;
          item.changefreq = ChangeFreqEnum.WEEKLY;
        }
        // Tag pages - low priority
        else if (url.includes("/tags/")) {
          item.priority = 0.1;
          item.changefreq = ChangeFreqEnum.YEARLY;
        }
        // Pagination pages
        else if (url.match(/\/page\/\d+$/)) {
          item.priority = 0.4;
          item.changefreq = ChangeFreqEnum.WEEKLY;
        }

        return item;
      },
    }),
    stripStaticRedirectStylesheet,
  ],
  vite: {
    resolve: {
      alias: {
        "@": "/src",
      },
    },
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ["leaflet"],
      exclude: ["@resvg/resvg-js"],
    },
  },
});
