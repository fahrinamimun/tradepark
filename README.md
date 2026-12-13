# Trade Park

Export brand website for Trade Park - sourcing, grading and shipping Bangladeshi potatoes to buyers across Asia.

Static multi-page site (`index.html`, `about.html`, `blog.html`, `article.html`, `contact.html`) with a shared
stylesheet (`css/site.css`) and script (`js/site.js`). GSAP (from CDN) drives the motion, with a full no-JS and
reduced-motion fallback. Built to be hosted on GitHub Pages.

## Local preview

Any static server works, for example:

```
npx serve .
```

## Images

Brand imagery is generated locally with Cloudflare Workers AI and saved under `public/images/`. See `CLAUDE.md`
for the generation command. Credentials live in `.env` (git-ignored).

Contact: Fahimur Rashid - 01911399604 - nipunsworldzada@gmail.com
