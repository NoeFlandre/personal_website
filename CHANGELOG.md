# Changelog

All notable website architecture changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

### Added
- noeflandre.md domain support for markdown-only viewing (#130, #139)
  - Visit noeflandre.md to automatically see markdown versions of all pages
  - Client-side redirect handles domain detection and .md routing
  - Works around Vercel's limitations with domain-based rewrites for static sites
- Markdown (.md) endpoint support for all pages - append `.md` to any URL to get raw markdown content
  - Blog posts: `/posts/YEAR/post-slug.md`
  - Root pages: `/about.md`
- Raw markdown served with `Content-Type: text/plain` and proper caching headers
- Redirect from noeflandre.com/*.md URLs to noeflandre.md/* (#133)
- Local blog writer (`npm run write`): live preview, autosave, drafts, and image/video uploads. It runs only on your machine and is never part of the deployed site

### Changed
- Blog posts are organized into year folders (`src/content/blog/<year>/`). Posts that sat at the root moved there, so their URLs now include the year; the old `/posts/<slug>` and `/posts/<slug>.md` URLs redirect permanently
- Homepage hero and site description now read "AI Research Engineer"
- Homepage no longer shows the "Featured Work" section

### Removed
- Automatic table of contents in posts (`remark-toc`, `remark-collapse`), which no post used
- Archives page (`/archives`, `/archives.md`), which was switched off and only redirected to the 404 page
- "Jump To Section" outline on the About page, with its client script
- Unused site-wide OG image generator; post pages keep their generated OG images
- PWA setup (`@vite-pwa/astro`, service worker, web app manifest and its icons). No page registered the service worker, so offline mode was never active

### Fixed
- Slow theme switching animation on iPhone Safari (#122)
  - Removed universal CSS transitions that caused performance issues
  - Targeted only elements that actually change during theme switching
  - Added hardware acceleration for iOS Safari using transform3d
- Legacy `/blog` and nested `/blog/*` URLs redirect from `vercel.json`; the middleware copy never ran on the static deploy and was removed

## [2025-01-06]

### Changed
- Updated site email address to noeflandre@gmail.com (#120)

### Added
- Smooth transitions for theme switching with CSS transitions (#119)
- Automatic theme switching based on system preferences (#115)
  - Respects user's OS dark/light mode preference
  - Manual toggle still available and persists user choice

### Improved
- Code block contrast in light mode for better readability (#117)

## [2025-01-05]

### Fixed
- Sitemap trailing slash mismatch issue (#113)
- Multiple SEO and technical issues (#112)
  - Improved meta descriptions
  - Fixed canonical URLs
  - Enhanced Open Graph tags
- Duplicate author name in OG images (#111)

### Added
- Structured data (JSON-LD) for better SEO (#102)
  - Article schema for blog posts
  - WebSite schema for homepage
  - Person schema for author information
- Keyboard navigation improvements (#102)
  - Arrow key navigation between posts
  - Escape key to close mobile menu

### Changed
- Updated tagline from "fork, remix, and ship" to "fork & remix" (#101)

### Fixed
- TypeScript errors in readingTime utility and astro.config (#100)
- Share links sizing and spacing on mobile devices (#99)

## [2025-01-04]

### Technical Infrastructure
- Migrated to noeflandre.com
- Set up modern Astro-based static site architecture
- Implemented automatic builds and deployments via Vercel
- Added PWA support with service worker

### Performance Optimizations
- Implemented lazy loading for images
- Added responsive image sizing
- Optimized font loading with Atkinson Hyperlegible
- Reduced JavaScript bundle size
- Added caching strategies for static assets

### Developer Experience
- Added CLAUDE.md with project-specific instructions
- Set up TypeScript for type safety
- Configured ESLint for code quality
- Implemented hot module replacement for development
- Added comprehensive build scripts
