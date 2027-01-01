import { expect, test } from "@playwright/test";

const POST_PATH = /^\/posts\/\d{4}\/[^/]+\/?$/;

// Walks a paginated listing with its Next link and returns the post paths shown on each page.
async function collectPagedPosts(page, startUrl, postLinkSelector) {
  await page.goto(startUrl);
  const pagination = page.getByRole("navigation", { name: "Pagination" });
  const pages = [];

  for (;;) {
    const position = pages.length + 1;
    await expect(pagination).toContainText(new RegExp(`\\b${position} / \\d+`));
    const paths = await page
      .locator(postLinkSelector)
      .evaluateAll((links) => links.map((link) => new URL(link.href).pathname));
    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) expect(path).toMatch(POST_PATH);
    pages.push(paths);

    const next = pagination.getByRole("link", { name: "Next" });
    if ((await next.count()) === 0) break;
    await next.click();
  }

  await expect(pagination).toContainText(`${pages.length} / ${pages.length}`);
  return pages;
}

test("the latest posts pages paginate through every post once", async ({ page }) => {
  const pages = await collectPagedPosts(page, "/page/1", "#main-content article h2 a");
  const paths = pages.flat();

  expect(pages.length).toBeGreaterThan(1);
  expect(new Set(paths).size).toBe(paths.length);

  await page.goto("/posts");
  const listed = await page
    .locator('#main-content a[href^="/posts/"]')
    .evaluateAll((links) => links.map((link) => new URL(link.href).pathname));
  expect([...new Set(listed)].sort()).toEqual([...paths].sort());
});

test("pagination links back to the previous page and stops at the first", async ({ page }) => {
  await page.goto("/page/2");
  const pagination = page.getByRole("navigation", { name: "Pagination" });

  await pagination.getByRole("link", { name: "Previous" }).click();
  await expect(page).toHaveURL(/\/page\/1$/);
  await expect(pagination.getByRole("link", { name: "Previous" })).toHaveCount(0);
});

test("the tags index leads to tag pages that list only posts with that tag", async ({ page }) => {
  await page.goto("/tags");
  const tagPaths = await page
    .locator('#main-content a[href^="/tags/"]')
    .evaluateAll((links) => links.map((link) => new URL(link.href).pathname));
  expect(tagPaths.length).toBeGreaterThan(0);

  for (const tagPath of tagPaths) {
    await page.goto(tagPath);
    const activeFilter = page
      .getByRole("navigation", { name: "Post filters" })
      .locator('[aria-current="page"]');
    // The active filter links back to /posts, so clicking it again clears the filter.
    await expect(activeFilter).toHaveAttribute("href", "/posts");
    const tagName = (await activeFilter.textContent()).trim();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Tag: ${tagName}`);

    const cards = page.locator("#main-content ul > li:has(h2)");
    const cardCount = await cards.count();
    expect(cardCount).toBeGreaterThan(0);
    await expect(cards.filter({ has: page.locator(`a[href="${tagPath}"]`) })).toHaveCount(
      cardCount
    );
  }
});

test("a tag with several pages lists each post once", async ({ page }) => {
  const pages = await collectPagedPosts(page, "/tags/post", "#main-content li a:has(h2)");
  const paths = pages.flat();

  expect(pages.length).toBeGreaterThan(1);
  expect(new Set(paths).size).toBe(paths.length);
});

test("the RSS feed is valid XML and links to every listed post", async ({ page, request }) => {
  const response = await request.get("/rss.xml");
  expect(response.status()).toBe(200);
  const xml = await response.text();

  await page.goto("/posts");
  const { parseError, items, listed } = await page.evaluate((source) => {
    const feed = new DOMParser().parseFromString(source, "application/xml");
    const text = (item, name) => item.querySelector(name)?.textContent ?? "";
    return {
      parseError: feed.querySelector("parsererror") !== null,
      items: [...feed.querySelectorAll("channel > item")].map((item) => ({
        title: text(item, "title"),
        guid: text(item, "guid"),
        path: new URL(text(item, "link")).pathname.replace(/\/$/, ""),
        date: Date.parse(text(item, "pubDate")),
      })),
      listed: [...document.querySelectorAll('#main-content a[href^="/posts/"]')].map(
        (link) => new URL(link.href).pathname
      ),
    };
  }, xml);

  expect(parseError).toBe(false);
  expect(items.map((item) => item.path).sort()).toEqual([...new Set(listed)].sort());
  expect(new Set(items.map((item) => item.guid)).size).toBe(items.length);
  for (const item of items) {
    expect(item.title).not.toBe("");
    expect(Number.isNaN(item.date), item.title).toBe(false);
    expect((await request.get(item.path)).status(), item.path).toBe(200);
  }
});
