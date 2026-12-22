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
`www` as a CNAME to `kunaldsoni.github.io`, all proxied; mail records stay DNS only). Every push to
`main` goes live.
All canonical / Open Graph / sitemap URLs use https://kunaldsoni.com/; to move domains, replace it
everywhere and update `CNAME`.

Cloudflare sits in front of GitHub Pages and adds what Pages can't:

- **HTTPS:** Always Use HTTPS on, TLS 1.2 or newer, encryption mode Full. Not Full (strict): GitHub can
  fail to renew its certificate behind the proxy, and strict would then take the site down.
- **Headers** (Transform Rule "Security headers"): HSTS, `nosniff`, no framing, referrer and permissions
  policies. The rest of the content policy is the meta tag stamped by `scripts/version-assets.py`.
- **Browser caching** (Cache Rules): one year for fonts and for the CSS, JS and CV links with `?v=`; one
  week for everything else in `assets/`; GitHub's 10 minutes for the rest. If you replace a photo, give
  it a new file name, or returning visitors may see the old one for up to a week.
- **No analytics script** (Configuration Rule): Cloudflare adds one by default, and the content policy
  would block it.

To take Cloudflare out of the path, set the four A records and `www` back to "DNS only". Visitors'
browsers will still insist on HTTPS for as long as the HSTS `max-age` says.
