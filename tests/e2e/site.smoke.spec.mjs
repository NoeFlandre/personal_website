import { expect, test } from "@playwright/test";

const mobileViewport = { width: 390, height: 844 };

async function assertNoHorizontalOverflow(page) {
  const fitsViewport = await page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth <= root.clientWidth + 1;
  });

  expect(fitsViewport).toBe(true);
}

test("the mobile homepage menu navigates to the posts archive without overflow", async ({
  page,
}) => {
  await page.setViewportSize(mobileViewport);
  await page.goto("/");

  await expect(page).toHaveTitle(/Noé Flandre/);
  await expect(page.locator("#main-content")).toBeVisible();
  await assertNoHorizontalOverflow(page);

  await page.getByRole("button", { name: "Open Menu" }).click();
  await expect(page.getByRole("button", { name: "Close Menu" })).toBeVisible();
  await page.getByRole("link", { name: "Posts", exact: true }).click();

  await expect(page).toHaveURL(/\/posts$/);
  await expect(page.getByRole("heading", { name: "All Posts" })).toBeVisible();
  await assertNoHorizontalOverflow(page);
});

test("a post route mounts its browser enhancements and supports copy feedback", async ({
  page,
}) => {
  await page.goto("/posts/2026/georeasoner");

  await expect(page.locator("#article")).toBeVisible();
  await expect(page.locator(".progress-container[data-post-progress]")).toBeAttached();

  const copyButton = page.locator("#article .copy-code").first();
  await expect(copyButton).toHaveText("Copy");
  await copyButton.click();
  await expect(copyButton).toHaveText("Copied");
});

test("article headings receive in-page anchor links", async ({ page }) => {
  await page.goto("/posts/2026/attention-pooling");

  await expect(page.locator("#article .heading-link").first()).toBeAttached();
});

test("the mobile article stays inside the viewport and the theme control toggles", async ({
  page,
}) => {
  await page.setViewportSize(mobileViewport);
  await page.goto("/posts/2026/georeasoner");

  await assertNoHorizontalOverflow(page);

  await page.goto("/");
  await page.getByRole("button", { name: "Open Menu" }).click();
  const themeButton = page.locator("#theme-btn");
  await expect(themeButton).toHaveAttribute("aria-label", "dark");
  await themeButton.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

for (const { slug, videoId } of [
  { slug: "what-is-openstreetmap", videoId: "dfuhwi1-KHk" },
  { slug: "new-youtube-video", videoId: "42CoSIxwYio" },
  { slug: "starter-pack-learning-ai", videoId: "46-M7Ln-Xvg" },
]) {
  test(`the ${slug} post shows its YouTube video instead of the raw tag`, async ({ page }) => {
    await page.route("https://www.youtube.com/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "" })
    );
    await page.goto(`/posts/2026/${slug}`);

    const iframe = page.locator("#article iframe");
    await expect(iframe).toHaveCount(1);
    await expect(iframe).toHaveAttribute("src", `https://www.youtube.com/embed/${videoId}`);
    await expect(page.locator("#article")).not.toContainText("{%");

    const article = await page.locator("#article").boundingBox();
    const video = await iframe.boundingBox();
    expect(video.width).toBeCloseTo(article.width, 0);
    expect(video.width / video.height).toBeCloseTo(16 / 9, 1);
  });
}

test("the sitemap gives the home page top priority", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap-0.xml")).text();
  const home = sitemap.match(/<url><loc>https:\/\/noeflandre\.com\/<\/loc>.*?<\/url>/)?.[0];

  expect(home).toContain("<changefreq>daily</changefreq><priority>1.0</priority>");
  expect(sitemap.match(/<priority>1\.0<\/priority>/g)).toHaveLength(1);
});

test("the homepage lists the selected featured posts newest first", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("#featured h3")).toHaveText([
    "I am looking for my next career opportunity!",
    "Breaking down the maths behind Masked Image Modeling",
    "How to describe a place on Earth using text? Part 1: wikidata",
  ]);
});

test("the built about markdown contains the page source", async ({ request }) => {
  const response = await request.get("/about.md");

  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('title: "About"');
});
