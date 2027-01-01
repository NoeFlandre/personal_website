import type { APIRoute } from "astro";
import { readFileSync } from "fs";
import path from "path";
import { markdownResponse } from "../utils/markdownResponse.ts";
import { repoRoot } from "../utils/repoRoot.ts";

const aboutSourcePath = path.join(repoRoot, "src/pages/about.mdx");

export function createAboutMarkdownResponse(
  readSource = () => readFileSync(aboutSourcePath, "utf-8")
) {
  let rawContent: unknown;
  try {
    rawContent = readSource();
  } catch (error) {
    console.error("Failed to read about markdown source:", error);
    return new Response("Not found", { status: 404 });
  }

  if (typeof rawContent !== "string") {
    console.error("About markdown source is not a string:", typeof rawContent);
    return new Response("Not found", { status: 404 });
  }

  return markdownResponse(rawContent);
}

export const GET: APIRoute = async () => createAboutMarkdownResponse();
