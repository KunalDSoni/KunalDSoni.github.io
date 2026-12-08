# Kunal D Soni — Personal Site

Personal site of Kunal D Soni - a software engineer. Work first (roles, stack, recommendations, education, Lab), with life (travel, food, books) on the About page and a downloadable CV.

**Live site:** https://kunaldsoni.github.io/

## Structure

| File | Page |
| --- | --- |
| `index.html` | Home: roles at Astratech/BOTIM, Dopay, Mintoak, Novo, Pedagogy, plus Stack, Recommendations, Education and Lab |
| `about.html` | Travel, food, books, documentaries |
| `recommendations.html` | Recommendations from LinkedIn |
| `Kunal-D-Soni-CV.pdf` | Two-page A4 CV, built by `scripts/build-cv.py` |
| `work.html`, `life.html`, `startups.html`, `products.html`, `impact.html`, `ai-agents.html`, `case-*.html` | Redirects so old links keep working (`philosophy.html` is an unlisted, noindex page) |
| `404.html` | Not-found page (GitHub Pages serves it automatically) |
| `styles.css`, `script.js` | Shared styles and scripts |
| `assets/` | Web-optimised images, logos and MP4 videos |
| `sitemap.xml`, `robots.txt`, `llms.txt`, `og-image.jpg`, `favicon.svg` | SEO / sharing |

Plain HTML/CSS/JS, no build step.

## Run locally

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Updating CSS or JS

After editing `styles.css` or `script.js`, run `python3 scripts/version-assets.py` so every page links the new version
(`styles.css?v=<hash>`) and visitors don't get a cached copy. CI fails if you forget.

## Checks

`.github/workflows/site-checks.yml` runs on every push: HTML validation (`html-validate`),
an offline link/asset check (`lychee`), and a guard that fails if key sections (the
time-of-day script, canonical/og tags, sitemap) disappear. Run the validator locally with:

```bash
npx html-validate "*.html"
```

## Light and dark mode

A tiny script in each page's `<head>` sets `<html data-time="...">`: the visitor's own pick from the sun/moon switch
(saved in `localStorage`) wins; otherwise it follows `prefers-color-scheme` - `night` (dark) or `morning` (light, the default).

## Changing the site URL

The repo is named `KunalDSoni.github.io`, so GitHub Pages serves it at the root:
https://kunaldsoni.github.io/. All canonical / Open Graph / sitemap URLs use that address.
If you add a custom domain, replace `https://kunaldsoni.github.io/` everywhere and add a `CNAME` file.
