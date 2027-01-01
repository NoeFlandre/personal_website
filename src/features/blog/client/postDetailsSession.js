import { scheduleAbortableTimeout } from "../../../utils/clientLifecycle.js";
import { getYouTubeEmbedSrc } from "../../../utils/youtubeEmbeds.js";

const TEXT_NODE = 3;

function createProgressBar(documentRef, signal) {
  const existingContainer = documentRef.querySelector(".progress-container[data-post-progress]");
  if (existingContainer) return existingContainer.querySelector(".progress-bar");

  const progressContainer = documentRef.createElement("div");
  progressContainer.className = "progress-container fixed top-0 z-10 h-1 w-full bg-background";
  progressContainer.dataset.postProgress = "true";

  const progressBar = documentRef.createElement("div");
  progressBar.className = "progress-bar h-1 w-0 bg-accent";
  progressBar.id = "myBar";

  progressContainer.appendChild(progressBar);
  documentRef.body.appendChild(progressContainer);

  signal.addEventListener("abort", () => progressContainer.remove());
  return progressBar;
}

function updateScrollProgress(progressBar, documentRef, signal) {
  const update = () => {
    const winScroll = documentRef.body.scrollTop || documentRef.documentElement.scrollTop;
    const height =
      documentRef.documentElement.scrollHeight - documentRef.documentElement.clientHeight;
    const scrolled = height > 0 ? Math.min(100, Math.max(0, (winScroll / height) * 100)) : 0;

    if (progressBar) {
      progressBar.style.width = `${scrolled}%`;
    }
  };

  documentRef.addEventListener("scroll", update, { signal });
  update();
}

function addHeadingLinks(article, documentRef, signal) {
  const headings = Array.from(article.querySelectorAll("h2, h3, h4, h5, h6"));
  const groupedHeadings = [];
  const links = [];

  for (const heading of headings) {
    if (!heading.id || heading.querySelector(":scope > .heading-link")) continue;

    heading.classList.add("group");
    groupedHeadings.push(heading);
    const link = documentRef.createElement("a");
    link.className = "heading-link ml-2 opacity-0 group-hover:opacity-100 focus:opacity-100";
    link.href = `#${heading.id}`;
    const headingLabel = heading.textContent?.trim() || heading.id;
    link.setAttribute("aria-label", `Link to ${headingLabel} section`);

    const span = documentRef.createElement("span");
    span.ariaHidden = "true";
    span.innerText = "#";
    link.appendChild(span);
    heading.appendChild(link);
    links.push(link);
  }

  signal.addEventListener("abort", () => {
    links.forEach((link) => {
      link.remove();
    });
    groupedHeadings.forEach((heading) => {
      heading.classList.remove("group");
    });
  });
}

function attachCopyButtons(
  article,
  { clearTimeoutFn, documentRef, navigatorRef, setTimeoutFn, signal }
) {
  const copyButtonLabel = "Copy";
  const codeBlocks = Array.from(article.querySelectorAll("pre"));
  const wrappers = [];

  for (const codeBlock of codeBlocks) {
    if (codeBlock.querySelector(":scope > .copy-code")) continue;

    const wrapper = documentRef.createElement("div");
    wrapper.style.position = "relative";

    const copyButton = documentRef.createElement("button");
    copyButton.className =
      "copy-code absolute right-3 -top-3 rounded bg-muted px-2 py-1 text-xs leading-4 text-foreground font-medium";
    copyButton.textContent = copyButtonLabel;
    codeBlock.setAttribute("tabindex", "0");
    codeBlock.appendChild(copyButton);

    codeBlock.parentNode?.insertBefore(wrapper, codeBlock);
    wrapper.appendChild(codeBlock);
    wrappers.push({ codeBlock, copyButton, wrapper });

    copyButton.addEventListener(
      "click",
      async () => {
        await copyCode(codeBlock, copyButton);
      },
      { signal }
    );
  }

  signal.addEventListener("abort", () => {
    wrappers.forEach(({ codeBlock, copyButton, wrapper }) => {
      if (wrapper.parentNode) wrapper.replaceWith(codeBlock);
      copyButton.remove();
      codeBlock.removeAttribute("tabindex");
    });
  });

  async function copyCode(block, button) {
    const code = block.querySelector("code");
    const text = code?.innerText;
    if (!text) return;

    let label = "Copied";
    try {
      await navigatorRef.clipboard.writeText(text);
    } catch {
      label = "Copy failed";
    }
    if (signal.aborted) return;
    button.innerText = label;

    scheduleAbortableTimeout({
      callback: () => {
        button.innerText = copyButtonLabel;
      },
      clearTimeoutFn,
      delay: 700,
      setTimeoutFn,
      signal,
    });
  }
}

function backToTop(documentRef, signal) {
  documentRef.querySelector("#back-to-top")?.addEventListener(
    "click",
    () => {
      documentRef.body.scrollTop = 0;
      documentRef.documentElement.scrollTop = 0;
    },
    { signal }
  );
}

function addLazyLoading(article) {
  const images = article.querySelectorAll("img:not([loading])");
  images.forEach((img) => {
    img.setAttribute("loading", "lazy");
  });
}

function hasModifierKey(event) {
  return event.ctrlKey || event.metaKey || event.altKey || event.repeat;
}

function isEditableTarget(target) {
  return target.matches("input, textarea") || target.isContentEditable;
}

function getKeyboardNavigationUrl(event, previousUrl, nextUrl) {
  if (hasModifierKey(event) || isEditableTarget(event.target)) return null;
  return { j: nextUrl, k: previousUrl }[event.key] ?? null;
}

function navigateWithKeyboard(windowRef, event, previousUrl, nextUrl) {
  const destination = getKeyboardNavigationUrl(event, previousUrl, nextUrl);
  if (destination) windowRef.location.href = destination;
}

function setupKeyboardNavigation(documentRef, windowRef, signal) {
  const navContainer = documentRef.querySelector("[data-prev-url]");
  if (!navContainer) return;

  const prevUrl = navContainer.getAttribute("data-prev-url");
  const nextUrl = navContainer.getAttribute("data-next-url");

  documentRef.addEventListener(
    "keydown",
    (event) => navigateWithKeyboard(windowRef, event, prevUrl, nextUrl),
    { signal }
  );
}

function createYouTubeEmbed(documentRef, videoId) {
  const container = documentRef.createElement("div");
  container.className = "youtube-embed-container";

  const iframe = documentRef.createElement("iframe");
  iframe.setAttribute("width", "560");
  iframe.setAttribute("height", "315");
  iframe.setAttribute("src", getYouTubeEmbedSrc(videoId));
  iframe.setAttribute("title", "YouTube video player");
  iframe.setAttribute(
    "allow",
    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
  );
  iframe.setAttribute("allowfullscreen", "");

  container.appendChild(iframe);
  return container;
}

function isTextNode(node) {
  return node?.nodeType === TEXT_NODE;
}

function isSplitYouTubeTag(before, after) {
  return (
    isTextNode(before) &&
    isTextNode(after) &&
    before.textContent.endsWith("{% youtube ") &&
    after.textContent.startsWith(" %}")
  );
}

// Markdown turns a URL inside a tag into a link, which splits the tag across nodes.
function joinAutolinkedYouTubeTags(article) {
  for (const link of article.querySelectorAll("a")) {
    const before = link.previousSibling;
    const after = link.nextSibling;
    if (!isSplitYouTubeTag(before, after)) continue;

    before.textContent += link.getAttribute("href") + after.textContent;
    link.remove();
    after.remove();
  }
}

function processEmbeds(article, documentRef, nodeFilterRef) {
  joinAutolinkedYouTubeTags(article);

  const youtubeEmbedRegex = /\{% youtube (https:\/\/[^\s]+|[a-zA-Z0-9_-]+) %\}/g;

  const walker = documentRef.createTreeWalker(article, nodeFilterRef?.SHOW_TEXT, null);
  const textNodes = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    textNodes.push(node);
  }

  textNodes.forEach((textNode) => {
    // split() with a capture group yields [text, videoId, text, ...], so odd indexes are ids.
    const parts = textNode.textContent.split(youtubeEmbedRegex);
    if (parts.length === 1) return;

    const parent = textNode.parentNode;
    parts.forEach((part, index) => {
      if (index % 2 === 1) {
        parent.insertBefore(createYouTubeEmbed(documentRef, part), textNode);
      } else if (part) {
        parent.insertBefore(documentRef.createTextNode(part), textNode);
      }
    });
    parent.removeChild(textNode);
  });
}

export function createPostDetailsSession({
  clearTimeoutFn = globalThis.clearTimeout,
  documentRef = globalThis.document,
  navigatorRef = globalThis.navigator,
  nodeFilterRef = globalThis.NodeFilter,
  setTimeoutFn = globalThis.setTimeout,
  windowRef = globalThis.window,
} = {}) {
  return {
    mount(article, signal) {
      if (!article || !signal || !documentRef) return false;

      const progressBar = createProgressBar(documentRef, signal);
      updateScrollProgress(progressBar, documentRef, signal);
      addHeadingLinks(article, documentRef, signal);
      attachCopyButtons(article, {
        clearTimeoutFn,
        documentRef,
        navigatorRef,
        setTimeoutFn,
        signal,
      });
      backToTop(documentRef, signal);
      addLazyLoading(article);
      setupKeyboardNavigation(documentRef, windowRef, signal);
      processEmbeds(article, documentRef, nodeFilterRef);

      return true;
    },
  };
}
