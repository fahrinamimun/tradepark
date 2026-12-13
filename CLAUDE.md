# Trade Park website - project instructions

Static export brand site for Trade Park (Bangladesh potatoes, bound for Asia).
Pages: `index.html`, `about.html`, `blog.html`, `article.html`, `contact.html`. They all share
`css/site.css` and `js/site.js` (GSAP loaded from CDN), so the theme stays consistent. Warm-premium
palette (olive green, rich brown, cream-beige, muted gold), Fraunces + Inter.

There is no build step: the nav (`<header class="nav">`) and footer (`<footer class="site-footer">`)
are duplicated in each HTML file. A change to either, or to owner contact details, must be made in
every page. Owner: Fahimur Rashid, 01911399604, nipunsworldzada@gmail.com. Real logo in `logo/`
(mark-only copied to `public/images/logo-mark.jpg`); owner photo at `public/images/owner.jpg`.

`js/site.js` guards every feature on the elements it needs, so one file runs on all pages. Home sets
`<body data-page="home">` (clicking the logo scrolls to top; sub-pages navigate home). The scroll
progress bar, the scroll-to-top button with its percentage ring, and the demo forms all work without
GSAP. Images load into `data-slot` placeholders via the `siteSlots({...})` helper, or are set directly
as `<img>` inside a slot or section.

## Images and visual assets

When a page, hero, card, background, or custom graphic needs a raster image, generate it
locally with Cloudflare Workers AI and save it under `public/images/`. Reference the saved
file from the page (drop it into the matching `data-slot`, or set it as `<img>`). Do not use
external placeholder URLs.

Command:

```
node --env-file=.env scripts/generate-image.mjs --prompt "<detailed visual prompt>" --out "public/images/<name>.png" [--width 1024 --height 1024]
```

- `scripts/generate-image.mjs` auto-appends a unified art-direction suffix (`STYLE`) to every
  prompt so all assets share one look. If the brand palette changes, update `STYLE` in that
  file - it is the single source of truth, so prompts stay consistent without repeating it.
- Pipeline check without credentials: `node scripts/generate-image.mjs --self-test`.

### Icons vs generated art

- UI icons (arrows, menu, social, checkmarks, chevrons): use crisp inline SVG. This is a static
  site, not React, so there is no `lucide-react`; copy Lucide SVG paths inline if you want its
  icon set. Vectors stay sharp at any size and add no network cost.
- Reserve Cloudflare Workers AI for custom illustrated brand badges, feature illustrations, hero
  visuals, product mockups, and background textures - not for flat UI icons.

## Secrets

`CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` live in `.env` (git-ignored). Never commit
`.env` or print the token in output.

## Style

No em dashes (use hyphens or rewrite). Plain, human copy - no AI-sounding filler, disclaimers,
or invented facts (no fabricated metrics, testimonials, certifications, or logos).
