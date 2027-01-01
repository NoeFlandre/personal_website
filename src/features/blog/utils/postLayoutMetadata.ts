import type { CollectionEntry } from "astro:content";
import { toAbsoluteUrl } from "../../../utils/url.ts";
import { getPath } from "./getPath.ts";

type PostLike = Pick<CollectionEntry<"blog">, "id" | "filePath" | "data">;

type BuildPostLayoutMetadataInput = {
  post: PostLike;
  siteTitle: string;
  siteBase?: string | URL;
  currentOrigin: string | URL;
};

function resolveOgImagePath(initialOgImage: PostLike["data"]["ogImage"], post: PostLike) {
  if (typeof initialOgImage === "string") return initialOgImage;
  if (initialOgImage?.src) return initialOgImage.src;
  return `${getPath(post.id, post.filePath)}/og.png?v=noeflandre-com-3`;
}

export function buildPostLayoutMetadata({
  post,
  siteTitle,
  siteBase,
  currentOrigin,
}: BuildPostLayoutMetadataInput) {
  const {
    title,
    author,
    description,
    ogImage: initOgImage,
    canonicalURL,
    pubDatetime,
    modDatetime,
  } = post.data;

  const postPath = getPath(post.id, post.filePath, true);
  const baseUrl = siteBase ?? currentOrigin;
  const ogImage = toAbsoluteUrl(resolveOgImagePath(initOgImage, post), baseUrl);
  const resolvedCanonicalURL = canonicalURL || toAbsoluteUrl(postPath, baseUrl);

  return {
    postPath,
    canonicalURL: resolvedCanonicalURL,
    ogImage,
    layoutProps: {
      title: `${title} | ${siteTitle}`,
      author,
      description,
      pubDatetime,
      modDatetime,
      canonicalURL: resolvedCanonicalURL,
      ogImage,
    },
  };
}
