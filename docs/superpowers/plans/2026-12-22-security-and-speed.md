# Security and Speed Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every visit is HTTPS with full browser protections, About loads fast on phones, and published photos carry no private metadata.

**Architecture:** Static site on GitHub Pages, no build step. Two small Python scripts guard the repo (script allow-list, photo metadata), photos gain a 400px copy, and Cloudflare in front adds headers and caching. Site changes ship before the Cloudflare settings.

**Tech Stack:** HTML, CSS, vanilla JS; Python 3.9+ standard library with `unittest`; Node with sharp 0.34.5 to resize photos by hand (installed outside the repo).

**Spec:** `docs/superpowers/specs/2026-12-22-security-and-speed-design.md`

## Global Constraints

- No change to the look, wording, photo choice or animations. No framework or build step.
- No visible drop in photo quality, including when a photo is opened full size.
- About, phone: Lighthouse 90+, LCP under 2.5s, under 1.5 MB. Home stays at or above 92, Recommendations 100.
- After editing `styles.css` or `script.js`, or any inline script, run `python3 scripts/version-assets.py`.
- Preview at `http://localhost:8123/` (`.claude/launch.json`, config `site`; it attaches to a running server).
- Pushing to `main` publishes the site: ask Kunal first. Kunal signs in to GitHub and Cloudflare; confirm each settings change with them before making it.

## Review Focus

- A photo with a sideways EXIF orientation: still upright after its metadata is stripped (Task 1).
- An inline script edited without re-stamping: CI fails instead of the script silently dying live (Task 2).
- `404.html`, which uses `<base href="/">`, opened at a deep address: styles and scripts still load (Task 2).
- A photo tapped open on a phone: shows the full-size file, not the new 400px copy (Task 3).
- The YouTube player under the new policies: still plays, no referrer error (Tasks 2 and 6).

---

### Task 1: Strip photo metadata and guard against its return

**Files:**
- Create: `scripts/photo_metadata.py`, `tests/test_photo_metadata.py`
- Modify: `.github/workflows/site-checks.yml` (job `guard-content`), all tracked `*.jpg`, `*.png`, `*.webp` that carry metadata

**Interfaces:**
- Produces: `strip(data: bytes) -> bytes`; `has_gps(data: bytes) -> bool`; CLI `python3 scripts/photo_metadata.py --strip | --check` over `git ls-files`, exit 1 and list the files if `--check` finds GPS data.

- [ ] **Step 1: Write failing tests.** Build tiny JPEG, PNG and WebP byte strings in the test (segments and chunks only; no image library). Cases and assertions:
  - `test_jpeg_gps_removed`: `has_gps(src)` is True, `has_gps(strip(src))` is False, for both `II` and `MM` byte orders
  - `test_jpeg_orientation_kept`: orientation 6 in, orientation 6 out, no other EXIF tag left
  - `test_jpeg_colour_profile_kept`: the `ICC_PROFILE` APP2 segment is byte-identical
  - `test_jpeg_scan_data_unchanged`: bytes from SOS onward are identical
  - `test_png_and_webp`: `eXIf`/`tEXt`/`iTXt`/`zTXt` and `EXIF`/`XMP ` chunks go; VP8X EXIF and XMP flags are cleared; the RIFF size is right
  - `test_strip_is_idempotent`: `strip(strip(x)) == strip(x)`
  - `test_mp4_location_detected`: `has_gps` is True for data containing `com.apple.quicktime.location.ISO6709`
- [ ] **Step 2:** Run `python3 -m unittest discover -s tests -v`. Expected: import error for `photo_metadata`.
- [ ] **Step 3: Implement.** Edit containers losslessly; never re-encode. JPEG: drop APP1, APP13, comments and the APP2 `MPF` segment; if orientation is not 1, write a minimal EXIF segment holding only that tag. MP4 is checked, not stripped.
- [ ] **Step 4:** Run the tests again. Expected: all pass.
- [ ] **Step 5:** Run `--check`. Expected: exit 1, listing `museum-of-the-future.jpg` and `museum-of-the-future-700.jpg`.
- [ ] **Step 6:** Run `--strip`, then `--check`. Expected: exit 0. Use `sips -g pixelWidth -g pixelHeight` to confirm no changed image changed size, and look at five of them.
- [ ] **Step 7:** Add the unittest command and `--check` to `guard-content`. Commit.

### Task 2: Script allow-list in every page

**Files:**
- Modify: `scripts/version-assets.py`, all root `*.html`, `.github/workflows/site-checks.yml`
- Test: `tests/test_version_assets.py` (load the hyphenated file with `importlib.util.spec_from_file_location`)

**Interfaces:**
- Produces: `csp_for(html: str) -> str`; `stamp_csp(html: str) -> str`. File writing moves under `if __name__ == "__main__":`, with the existing command and output unchanged.

Policy, in this order, with one `'sha256-…'` per distinct inline script:

```
default-src 'none'; script-src 'self' <hashes>; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src https://noembed.com; frame-src https://www.youtube-nocookie.com; base-uri 'self'; form-action 'none'
```

- [ ] **Step 1: Write failing tests:**
  - `test_hash_matches_browser`: the hash is the base64 SHA-256 of the exact text between the script tags
  - `test_skips_external_and_json_ld`: scripts with `src` or `type="application/ld+json"` add no hash
  - `test_tag_position`: the tag is directly after `<meta charset="utf-8">`, before any script
  - `test_restamp`: stamping twice changes nothing; editing an inline script changes the tag; there is only ever one tag
  - `test_every_page_is_current`: for every root `*.html`, `stamp_csp(text) == text`
- [ ] **Step 2:** Run the tests. Expected: failures on the missing functions.
- [ ] **Step 3:** Implement, then run `python3 scripts/version-assets.py`. Run the tests. Expected: all pass.
- [ ] **Step 4:** Extend `guard-content` to fail if any root page lacks `http-equiv="Content-Security-Policy"`. Run `npx html-validate@9 "*.html"`. Expected: no errors.
- [ ] **Step 5: Check in the browser,** with zero "Refused to" console messages: Home, About, Recommendations and 404; the theme switch, including after a reload; the gallery shuffle; the photo viewer; the YouTube title and player; the redirects `life.html`, `work.html`, `ai-agents.html`, `products.html`, `startups.html`. The local server doesn't serve the 404 page at missing addresses, so open `/404.html` here; deep addresses are checked live in Task 5.
- [ ] **Step 6:** Commit.

### Task 3: Phone-sized photos on About

**Files:**
- Create: `scripts/photo-sizes.cjs`, `assets/life/*-400.webp`, WebP versions of the five JPG photos below, `tests/test_about_photos.py`
- Modify: `about.html`, `README.md` ("adding a photo": run this script, then `photo_metadata.py --strip`)
- Delete: the ten JPG files the new WebP versions replace

**Interfaces:**
- Produces: `node scripts/photo-sizes.cjs <source> <width>...` writes `<name>-<width>.webp` beside the source (no width: full size, `<name>.webp`). WebP quality 80, auto-rotated, no metadata, never enlarged. sharp is found through `NODE_PATH`, pointing at an install outside the repo.

- [ ] **Step 1: Write failing tests** that parse every `<img srcset>` in `about.html`:
  - `test_files_exist_and_widths_match`: each file exists and its real pixel width equals its `w` value
  - `test_smallest_is_phone_sized`: the first entry is at most 400w
  - `test_largest_is_last`: widths ascend (the photo viewer opens the last entry)
  - `test_no_jpg_photos`: no `<img>` uses `.jpg`
- [ ] **Step 2:** Run the tests. Expected: failures on size and JPG.
- [ ] **Step 3:** Generate a 400px copy of every About photo that has a `srcset`, from its largest file. Convert `wework-desk`, `novo-office-devices`, `novo-office-desk`, `poha` and `garden-path` to WebP at full and middle size. Update `about.html`.
- [ ] **Step 4: Correct `sizes`.** Photos are cropped to fill their frame, so at 390px and 1280px wide the needed width is `max(frame width, frame height × photo width ÷ photo height)`. Measure it for every photo in the browser and set `sizes` to the smallest value that covers it at both, allowing different values for upright and wide photos in one gallery. Expected: at 2x density no photo is served below its needed pixels, unless its largest file is already smaller.
- [ ] **Step 5:** Run the tests. Expected: all pass. Compare About before and after at 390px and 1280px, and open a gallery photo at 390px. Expected: no visible difference, and the viewer shows the full-size file.
- [ ] **Step 6:** Commit.

### Task 4: First screen and accessibility

**Files:**
- Modify: `about.html` (gallery shuffle script, rain video), `index.html`, `styles.css`

- [ ] **Step 1: Gallery.** In the shuffle script, after shuffling and before duplicating, set `loading = 'eager'` on the first three photos of the Louvre track only (the first `.photo-marquee__track`). The copies made for the endless scroll stay lazy.
- [ ] **Step 2: Rain video.** Change `preload="metadata"` to `preload="none"`; its poster already shows. (Claude's call: saves about 130 KB.)
- [ ] **Step 3: Menu names on phones.** In the phone rule at `styles.css:2321`, hide `.nav__full` visually (the clip pattern `.visually-hidden` uses) instead of `display:none`. Expected: the links read "Recommendations" and "Education" in the accessibility tree, and the menu looks the same.
- [ ] **Step 4: Novo links.** Make `.app__stores--grid a` at least 24px tall, with the text vertically centred.
- [ ] **Step 5: nmap icon.** Add `object-fit:contain` to `.project-link__icon`. The `--afs` variant keeps `cover`.
- [ ] **Step 6: Labels.** Where Lighthouse reports `label-content-name-mismatch`, start the label with the visible text in reading order: `Ahmedabad en.wikipedia.org, opens in a new tab`. The Netflix poster becomes `A Netflix documentary: The New Yorker at 100 (opens in a new tab)`.
- [ ] **Step 7:** Run `python3 scripts/version-assets.py`, all unit tests and html-validate. Expected: clean.
- [ ] **Step 8:** Run Lighthouse locally on the three pages, phone preset. Expected: no `link-name`, `target-size`, `image-aspect-ratio`, `label-content-name-mismatch` or `lcp-lazy-loaded` failures. Commit.

### Task 5: Publish the site changes

- [ ] **Step 1:** Show Kunal the before and after, and ask to merge `site-hardening` into `main` and push.
- [ ] **Step 2:** After their yes, merge and push. Confirm all three CI jobs pass and the live pages carry the policy tag.
- [ ] **Step 3:** Open `https://kunaldsoni.com/no/such/page`. Expected: the styled 404 page, no console errors.
- [ ] **Step 4:** Run Lighthouse live three times per page, phone preset, and take the median. Expected: the targets in Global Constraints. If one is missed, report the numbers and the cause before changing anything further.

### Task 6: GitHub and Cloudflare settings

Confirm each step with Kunal first. After each, check that `/`, `/about.html` and `https://www.kunaldsoni.com/` still work.

- [ ] **Step 1: GitHub** Settings → Pages → Enforce HTTPS. Expected: `curl -sI http://kunaldsoni.com/` gives 301 to `https://`.
- [ ] **Step 2: Record the current DNS records,** so they can be restored.
- [ ] **Step 3: Cloudflare, before proxying:** SSL mode Full; Always Use HTTPS on; minimum TLS 1.2; Rocket Loader, Email Obfuscation and Web Analytics auto-injection off.
- [ ] **Step 4: Response header rule** for all requests:

```
Strict-Transport-Security: max-age=604800
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Content-Security-Policy: frame-ancestors 'none'
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

- [ ] **Step 5: Cache rules, browser time only.** One year for `/assets/fonts/*`, and for `/styles.css`, `/script.js` and `/Kunal-D-Soni-CV.pdf` when the query contains `v=`. One week for the rest of `/assets/*`. Everything else keeps GitHub's 10 minutes.
- [ ] **Step 6: Proxy on** for the four A records and `www`. Leave MX and TXT alone. Expected: `server: cloudflare`, every header above present, the cache times from Step 5, and `dig` returning the same MX, SPF and DMARC records as before.
- [ ] **Step 7:** Check live on phone and desktop sizes: console clean, theme switch, gallery, photo viewer, videos, YouTube playback. Re-run Lighthouse as in Task 5.
- [ ] **Step 8:** Tell Kunal how to undo it (records back to "DNS only"). Offer a reminder for one week later to raise HSTS to `max-age=31536000`.
- [ ] **Step 9:** Update the README's DNS paragraph to describe the proxy. Commit; push only with Kunal's yes.
