# Trade Park

Export brand website for **Trade Park** - sourcing, grading and shipping Bangladeshi potatoes to buyers across Asia.

## Pages

A static, multi-page site:

- `index.html` - home
- `about.html` - the company and its founder
- `blog.html` / `article.html` - notes from the field and the port
- `contact.html` - request a quote

Shared styling is in `css/site.css` and behaviour in `js/site.js`. Motion uses GSAP from a CDN and
degrades gracefully when JavaScript or animations are unavailable. Brand imagery lives in `public/images/`.

## Run locally

Serve the folder with any static server, for example:

```
npx serve .
```

Then open the printed local URL.

## Deployment

Published with GitHub Pages from the `main` branch. The quote form delivers submissions by email through
FormSubmit; the owner confirms the service once on the first submission.

## Contact

Fahimur Rashid - 01911399604 - nipunsworldzada@gmail.com
