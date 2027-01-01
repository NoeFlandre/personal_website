import type { CollectionEntry } from "astro:content";
import getSortedPosts from "./getSortedPosts.ts";
import { groupBy } from "./groupBy.ts";
import { getPostPath } from "./postPath.ts";
import { formatSiteMonthDay, getSiteDateParts } from "./siteDate.ts";

export interface PostsByYear {
  year: number;
  posts: CollectionEntry<"blog">[];
}

export function getPostsByYear(posts: CollectionEntry<"blog">[]): PostsByYear[] {
  const postsByYear = groupBy(
    getSortedPosts(posts),
    (post) => getSiteDateParts(new Date(post.data.pubDatetime)).year
  );

  return Array.from(postsByYear, ([year, yearPosts]) => ({ year, posts: yearPosts })).sort(
    (a, b) => b.year - a.year
  );
}

export function buildPostsMarkdown(posts: CollectionEntry<"blog">[]) {
  const postsByYear = getPostsByYear(posts);
  let markdownContent = "# All Posts\n\n";

  for (const { year, posts: postsInYear } of postsByYear) {
    markdownContent += `## ${year}\n\n`;

    for (const post of postsInYear) {
      const date = formatSiteMonthDay(new Date(post.data.pubDatetime));
      markdownContent += `- ${date}: [${post.data.title}](${getPostPath(post)})\n`;
    }

    markdownContent += "\n";
  }

  markdownContent += "---\n\n[Back to Home](/index.md)";
  return markdownContent;
}
