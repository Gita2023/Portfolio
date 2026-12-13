# ORMITA portfolio — maintenance guide

Static site (no build step). Hosted on Netlify, deployed from GitHub.

## Files
- `index.html`, `data analysis.html`, `data labeling.html`, `CV.html` — pages (EN/AR in the same file via `data-en` / `data-ar`)
- `404.html` — not-found page
- `styles.css` → `modern.css` → `pages.css` — styles, loaded in that order
- `motion.js` (animations), `player.js` (video modal), `site.js` (contact form, floating button, theme toggle, menu)
- `netlify.toml` — security headers, caching, short URLs (/analysis, /labeling, /cv)
- `sitemap.xml`, `robots.txt`, `og.png` — SEO / sharing
- `Last full.pdf` — the CV download

## New in this version
- `case-*.html` — one case-study page per Power BI project (generated, see below)
- `privacy.html` — privacy & cookies policy (draft: review before relying on it)
- `consent.js` — cookie banner; Google Tag Manager loads only after the visitor accepts
- `faq.html` — services, project steps, **packages** (prices show "Custom quote": edit the `.pkg-price` text), FAQ

## Regenerating case-study pages
Outside this folder, `build-tools/` holds `projects.json` and `build_cases.py`.
Edit the numbers/text in `projects.json`, run `python3 build_cases.py ../Portfolio-main`, upload the changed `case-*.html`.
Also update the same text inside the `projects` array of `data analysis.html`.

## Common edits
- **Add a Power BI project:** edit the `projects` array at the top of `data analysis.html` (title, en, ar, rec_en, rec_ar, category, video).
- **Add an annotation task / video:** edit the `labels` array in `data labeling.html`; add a `"video": "https://www.youtube-nocookie.com/embed/<ID>?enablejsapi=1"`.
- **Contact form:** uses Netlify Forms (form name `contact`). Read messages in Netlify → Forms. Set an email notification there.
- **Theme:** the sun/moon button switches light/dark; the choice is saved in the browser.

## Deploying
Upload changed files to the GitHub repo (same names replace the old ones) → Netlify publishes automatically. Hard-refresh (Ctrl+Shift+R) to see changes.

## Notes
- CSS/JS are cached for 1 hour (see `netlify.toml`).
- Videos need the page to be served over http(s); they do not play from a double-clicked local file.
