# Kunal D Soni — Personal Site

Personal site of Kunal D Soni - a software engineer. Work first (roles, stack, recommendations, education, Lab), with life (travel, food, books) on the About page and a downloadable CV.

**Live site:** https://kunaldsoni.com/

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

After editing `styles.css`, `script.js` or an inline `<script>`, run `python3 scripts/version-assets.py` so every page links the new version
(`styles.css?v=<hash>`) and visitors don't get a cached copy. It also refreshes each page's
Content-Security-Policy, which lists the inline scripts allowed to run: skip it and an edited one won't run. CI fails if you forget.

## Adding a photo

1. Make web copies with `scripts/photo-sizes.cjs` (setup is in the file's header): full size, a middle size, and a phone copy of 320-400px.
2. List them in `srcset`, smallest first, with each file's real width; the full-screen viewer opens the last one.
3. Run `python3 scripts/photo_metadata.py --strip` to remove camera and location data. CI fails if a photo still says where it was taken.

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

GitHub Pages publishes `main` from the `KunalDSoni.github.io` repo, and the `CNAME` file serves it at
https://kunaldsoni.com/ (DNS on Cloudflare: four A records to GitHub Pages' 185.199.108-111.153 and
`www` as a CNAME to `kunaldsoni.github.io`, all DNS only). Every push to `main` goes live.
All canonical / Open Graph / sitemap URLs use https://kunaldsoni.com/; to move domains, replace it
everywhere and update `CNAME`.
