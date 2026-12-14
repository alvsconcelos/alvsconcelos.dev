# AGENTS.md

Rules for people and agents changing [alvsconcelos.dev](https://alvsconcelos.dev). Reuse what is already here. Do not invent a second layout.

## Stack and commands

Astro 7 static site. Node `>=22.23.4` (`package.json` `engines`). Package manager is **npm** (`package-lock.json`). There is no lint, typecheck, or test script.

```bash
npm install
npm run dev       # astro dev
npm run build     # astro build, then scripts/relativize-urls.mjs
npm run preview   # astro preview, serves dist/
```

`npm run build` is the check that must pass. `playwright-core` is installed, but nothing in `package.json` runs it.

## Layout

English is the default locale, unprefixed (`/`). Portuguese is `/pt/`. `/en/` is a noindex page that points at `/`. Do not add a third locale without updating `astro.config.mjs` (`i18n` and the sitemap) and `src/content/copy.ts`.

```
src/pages/            routes. index.astro and pt/index.astro render HomePage.
src/layouts/          Layout.astro (site chrome), SimplePage.astro (404 and /en/).
src/components/       HomePage, PostCard, BlogIndex, BlogPost, ResumePage.
src/styles/global.css the only stylesheet. Tokens live on :root.
src/content/copy.ts   UI strings for en and pt. Not a content collection.
src/content/blog/     blog posts (the only content collection).
src/content/resume-*.md   resume body, rendered by src/lib/markdown.ts.
src/lib/blog.ts       slugs, paths, draft filter, date format, RSS.
public/               images, PDFs, CNAME, favicons, llms.txt.
```

Page copy (nav, hero, contact, blog labels) goes in `copy.ts` for both locales. Do not hardcode a new English string in a component and leave Portuguese behind.

## Design system

All of this is in `src/styles/global.css`. Use these classes and variables. Do not add inline widths, one-off `max-width` values, or a second button style.

Colors, on `:root`:

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#f6f3ee` | page background |
| `--ink` | `#1c1917` | text |
| `--stone` | `#5c564e` | meta and labels |
| `--accent` | `#3f4a3c` | links, filled buttons |
| `--accent-hover` | `#2c342b` | hover and active |
| `--line` | `#d8d2c8` | borders and rules |

`--stone-brand` (`#7c756c`) is the older gray. Small meta text uses `--stone` so it stays readable. Card panels use `#fffdf8`.

Type: Inter Variable for UI and body, Newsreader Variable for headings (`h1`–`h3` and `.post-card-title`). Both are loaded in `Layout.astro`.

Containers:

- `--max` is `40.5rem`, the text column (resume, and the home text after the portrait gutter).
- `--wide` is that column plus the `5.5rem` portrait and the `1.75rem` gap.
- `.wrap` is `min(var(--wide), calc(100% - 2.5rem))`, centered. Under `640px` the side inset is `1.75rem`.
- Home sections use `.section`, which is indented by `5.5rem + 1.75rem` so text lines up with the hero copy, not the portrait. Under `640px` that indent is `0`.
- New page types that are a reading column should use `max-width: var(--max)` (see `.resume-page`). Do not pick a new rem width.

There is no spacing-token scale. The measures already in the CSS are the scale: `0.7rem` between paired buttons, `1rem` between cards and after a card list, `0.45rem` inside a card body, `1.7rem` before a home section. Reuse those. A paragraph inside `.section` has `margin: 0` from `.section p`, which beats a single class. If a block needs margin, use a `div`, or a selector at least as specific as `.section .contact-text`.

Buttons, class `.btn`:

- `min-height: 2.75rem`, padding `0.55rem 1.05rem`, `border: 1px solid`, radius `2px`, weight 500.
- `.btn-primary`: accent fill, paper text, accent border.
- `.btn-secondary`: transparent, accent text, accent border.
- Hover and active, both variants: background and border `--accent-hover`, text `--paper`. Hover uses a `0.15s` color transition. `prefers-reduced-motion` already turns transitions off.
- Two actions that belong together go in `.cta-pair`: two equal columns, each `minmax(0, 11.75rem)`, gap `0.7rem`, and the buttons are `width: 100%`. One child stays a single `11.75rem` column. Under `640px` a pair is `1fr 1fr` and a single child is `1fr`.
- Hero actions use `.ctas` (hug content, same height and border). Do not restyle one button with a custom width.

Blog cards, `src/components/PostCard.astro` inside `ul.post-cards`:

- Grid: `repeat(auto-fit, minmax(min(100%, 17.5rem), 1fr))`, gap `1rem`. Each `li` is a flex item so the card stretches.
- Card: column flex, `border: 1px solid var(--line)`, radius `4px`, background `#fffdf8`.
- Image: `width: 100%`, `aspect-ratio: 16 / 9`, `object-fit: cover`.
- Excerpt: `-webkit-line-clamp: 3`.
- The action sits at the bottom (`margin: auto 0 0` on `.post-card-actions`) and the button is `width: min(100%, 11.75rem)`, so a short excerpt does not leave its button higher than the card beside it.
- Do not build a second card. Pass `heading="h3"` on the home page (the section already has an `h2`) and leave the default `h2` on the blog index.

Astro strips newlines between an expression and a tag. `By` then a newline then `<a>` renders as `ByAlvaro`. Put the space in the text: `{' '}` or `'By '`.

## Add a blog article

Posts are Markdown in `src/content/blog/`. The filename without `.md` is the URL slug (`postSlug` in `src/lib/blog.ts`). `lang: en` is served at `/blog/<slug>/`. `lang: pt` is served at `/pt/blog/<slug>/`. There is no extra slug field.

1. Add `src/content/blog/<slug>.md`. A translation is a second file with the same `translationKey` and the other `lang`. The existing pair is `byintek-u4-debloat-en.md` (`lang: en`) and `byintek-u4-debloat.md` (`lang: pt`). The `-en` suffix is only that filename, not a requirement.
2. Frontmatter must match the `blog` collection in `src/content.config.ts`:

```yaml
title: 'Short title'
description: 'One or two sentences. Zod max is 200 characters.'
pubDate: 2026-12-13
updatedDate: 2026-12-13   # optional
lang: en                  # en or pt
translationKey: 'my-post' # optional; same value on the other language
tags: ['one', 'two']      # optional, default []; the card shows the first 3
heroImage: '/images/my-post.jpg'  # optional site path
heroAlt: 'What the photo shows'   # optional; write it if you set heroImage
draft: false              # optional, default false
faq:                      # optional, default []; rendered at the end of the article
  - question: 'Question?'
    answer: 'Answer.'
```

Required: `title`, `description` (max 200), `pubDate`, `lang`. Dates are coerced. `formatDate` formats them in UTC, so a date-only value stays on that calendar day.

3. Put the cover in `public/images/` and point `heroImage` at `/images/<file>`. The card frame is 16:9 (`aspect-ratio` and `object-fit: cover`). The current cover is `1280×720`. Use that size so the crop does not cut the subject. `width` and `height` on the card image are `1280` and `720`.
4. `draft: true` is omitted by `getPosts`, so it does not get a route, a card, or an RSS item. Publish by leaving it off or setting `false`.
5. Where it shows up, for that post's `lang` only:
   - Home (`HomePage.astro`) lists the two newest non-draft posts (`getPosts`, then `slice(0, 2)`), newest `pubDate` first. One post: the card has no inner button, and **Read** sits in the `.cta-pair` next to **Browse**. Two posts: each card gets its own Read button (`showAction`), and the pair is only **Browse**.
   - Blog index (`BlogIndex.astro` via `PostCard`) lists every non-draft post for that locale.
   - RSS: `/blog/rss.xml` and `/pt/blog/rss.xml`.
6. Sitemap and indexing, every article, no exceptions: the sitemap is generated at build time by `@astrojs/sitemap` (`astro.config.mjs`), so a non-draft post is included automatically — never hand-edit a sitemap file. After `npm run build`, verify the new URL is in `dist/sitemap-0.xml` before pushing. After deploy, confirm `https://alvsconcelos.dev/sitemap-index.xml` serves the updated index, submit the new article URL(s) to IndexNow (key file in `public/`, POST to `https://api.indexnow.org/indexnow`), and request indexing in Google Search Console and Bing Webmaster Tools when access is available. Do not delete the Google verification file or the IndexNow key file in `public/`.
7. Preview with `npm run dev` and open the new path (`/blog/<slug>/` or `/pt/blog/<slug>/`), the matching index, and the home page in that language.

Body markdown is rendered by Astro (headings, lists, tables, fenced code, images, blockquotes). Article text is justified on wide screens and left-aligned under `640px`. Lists stay left-aligned. An image paragraph followed by a paragraph that is only italics is the caption style. Code blocks are forced to `--ink`, not the Shiki theme background.

## Before you finish

- `npm run build` exits 0.
- Look at the pages you touched at about `1280px` and about `390px`.
- The document does not scroll sideways (`scrollWidth` equals `clientWidth`).
- Buttons in a pair share one height and one width, and share a left edge with the section. Cards in one row share a height, and their actions sit on the same line.
- Both languages still have a string if you changed UI copy.
- New article URLs are present in `dist/sitemap-0.xml`, and IndexNow plus Search Console/Bing indexing were submitted after deploy.
- You did not add a new container width, a new button class, or an inline width.

## Deploy

Pushing `main` runs `.github/workflows/deploy.yml`: `withastro/action@v3` on Node 22, then `actions/deploy-pages`. `public/CNAME` is `alvsconcelos.dev`. The build rewrites root-absolute asset and navigation URLs to paths relative to each file so the site also works on the `https://alvsconcelos.github.io/alvsconcelos.dev/` subpath. Canonical, hreflang, Open Graph, sitemap, and JSON-LD stay absolute `https://alvsconcelos.dev` URLs. Do not "fix" those back to relative paths.
