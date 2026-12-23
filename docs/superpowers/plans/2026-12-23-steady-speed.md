# Steady Speed Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every page and file loads from Cloudflare's copy, even after quiet spells, and Home no longer jumps while it loads.

**Architecture:** Site fixes ship first. A GitHub job then clears Cloudflare's copy after each publish; page storage is switched on only once a clear has been seen to work. Cloudflare changes are two added cache rules, made in Kunal's signed-in Chrome.

**Tech Stack:** Plain HTML/CSS/JS, Python `unittest`, GitHub Actions, Cloudflare free plan, sharp and puppeteer-core (installed outside the repo).

**Spec:** `docs/superpowers/specs/2026-12-23-steady-speed-design.md`

## Global Constraints

- Work only in this worktree, branch `site-speed`. Another session uses the main folder: never switch its branch.
- Pushing to `main` publishes the site, and Cloudflare or GitHub settings affect it at once: ask Kunal first, each time.
- Kunal creates and pastes the Cloudflare key. Claude never sees or types it.
- No change to look, wording, animations or publishing routine. Home layout shift under 0.02; Lighthouse speed 97 or above.
- Existing security rules, headers and browser cache times stay. No build step.
- After editing `styles.css`, `script.js` or an inline script, run `python3 scripts/version-assets.py` before committing.
- Run Lighthouse one page at a time; run other independent checks side by side.

## Review Focus

- Window resized or phone turned during or after the city animation: text wraps normally, nothing is cut off (Task 1).
- Two publishes close together: the older job stops and the newer version is confirmed (Task 4).
- Certificate renewal under `/.well-known/acme-challenge/`: never stored (Task 5).
- A missing page visited just before it is published: the "not found" answer is not stored (Task 5).
- A photo stored at Cloudflare for longer than its one-week browser time: browsers may recheck it each visit; it must not download again (Task 5).

---

### Task 1: Home stays still while loading

Measured causes: city names push words onto other lines while their widths change; the hero assumes an 81px header but it is 64px; the menu moves 58px when the light/dark switch is added.

**Files:**
- Create: `scripts/layout-shift.cjs`
- Modify: `script.js` (city names, from line 929), `styles.css:2122`, `styles.css:2232`

**Interfaces:**
- Produces: `node scripts/layout-shift.cjs <url>`. Loads the page at 390×844, 768×1024, 1280×800 and 1440×900 together, waits 11s, prints the total shift and three largest causes per size, exits 1 if any total is 0.02 or more. Finds puppeteer-core through `NODE_PATH`, like `photo-sizes.cjs`.

- [ ] **Step 1:** Write the script. Serve the worktree with `python3 -m http.server 8124` and run it on `http://localhost:8124/`. Expected: exit 1, totals roughly 0.05 to 0.12.
- [ ] **Step 2: Header and menu.** In `.swim`, change both `--nav-h` fallbacks from `81px` to `64px`. Change `.nav:has(.mode-switch) .nav__menu` to `.nav .nav__menu`, keeping any phone rule that overrides it in force. Re-run: no `swim__inner` or `nav__menu` causes.
- [ ] **Step 3: City names.** Before the first swap, set every box to the wider of its two words, record where lines break, then restore the starting widths and put a `<br class="city-break">` at each recorded break. Words then glide within their own line. Do it once `document.fonts.ready` resolves.
- [ ] **Step 4: Resizing.** On the first width change, remove every `.city-break`. Test at 1280px: resize to 390px mid-animation and again after it. Expected: no `.city-break` left, `document.documentElement.scrollWidth <= innerWidth`, all names readable.
- [ ] **Step 5:** Re-run the script. Expected: exit 0. With reduced motion emulated, every name still ends in its own script. Compare screenshots before and after at 390px and 1280px: same look, apart from line breaks.
- [ ] **Step 6:** Stamp versions, run `python3 -m unittest discover -s tests`, commit.

### Task 2: Smaller app screenshots

Shown at about 140px wide. High-density screens need the existing 300px copy, so the saving is on ordinary-density screens.

**Files:**
- Create: `assets/apps/*-160.webp` (one per screenshot shown on Home), `tests/test_app_screenshots.py`
- Modify: `index.html`

- [ ] **Step 1: Write failing tests** over every `<img>` in `index.html` with `data-full`:
  - `test_count`: there are 46
  - `test_offers_small_copy`: `srcset` is `<name>-160.webp 160w, <name>.webp 300w` and `sizes` is `140px`
  - `test_widths_are_real`: each file's pixel width equals its `w` value (move `webp_width` from `test_about_photos.py` into `tests/webp.py` and import it in both)
  - `test_full_size_kept`: `src` is still `<name>.webp` and the `data-full` file exists
- [ ] **Step 2:** Run them. Expected: FAIL on the missing `srcset`.
- [ ] **Step 3:** Make the copies with `scripts/photo-sizes.cjs <name>.webp 160` and update the page. Run the tests. Expected: PASS.
- [ ] **Step 4:** In a browser at density 1 and 2, check `currentSrc`: the 160 copy at 1, the 300 copy at 2. Opening a screenshot shows the full-size file. Total `/assets/apps` bytes on desktop at density 1: at least 250 KB below today's 526 KB. Commit.

### Task 3: Garden photo and security contact

**Files:**
- Create: `.well-known/security.txt`, `_config.yml`, `tests/test_site_files.py`
- Modify: `about.html:551`

- [ ] **Step 1: Write failing tests:**
  - `test_no_photo_hidden_from_screen_readers`: no `aria-hidden="true"` on any `.book-link` in `about.html`
  - `test_security_contact`: the file has `Contact: mailto:kunal@kunaldsoni.com`, `Canonical: https://kunaldsoni.com/.well-known/security.txt`, and an `Expires` date more than 30 days away; the failure message says to move the date forward a year
  - `test_well_known_is_published`: `_config.yml` contains `include: [".well-known"]`
- [ ] **Step 2:** Run them. Expected: FAIL.
- [ ] **Step 3:** Remove `aria-hidden` from the garden link, keeping `tabindex="-1"` so there is still one keyboard stop. Create the two files with `Expires: 2027-12-22T00:00:00Z`. GitHub's site builder skips folders starting with a dot, hence `_config.yml`.
- [ ] **Step 4:** Run the tests: PASS. Lighthouse on About: no `aria-hidden-focus`. Commit.

### Task 4: Clear Cloudflare after each publish

**Files:**
- Create: `.github/workflows/clear-cache.yml`, `tests/test_clear_cache.py`

**Interfaces:**
- Consumes: GitHub environment `cloudflare`, limited to `main`, holding secret `CLOUDFLARE_PURGE_TOKEN` and variable `CLOUDFLARE_ZONE_ID`.

The job:
- Triggers: `page_build` and `workflow_dispatch`. Not `workflow_run`: public run histories show it never fires for GitHub's own Pages publish. Runs only on `main`; skipped when `github.event.build.status` is `errored`. The published commit is `github.event.build.commit`, or `github.sha` when run by hand.
- `page_build` can fire slightly before the new version is live, so the retries below matter.
- `permissions: contents: read`; no `uses:` lines; `concurrency` group `clear-cache` with `cancel-in-progress: true`; `timeout-minutes: 5`.
- One shell step. Up to 8 tries, 15 seconds apart: POST `{"purge_everything":true}` to `/client/v4/zones/$ZONE_ID/purge_cache`, wait 5 seconds, then compare `index.html`, `about.html`, `recommendations.html`, `styles.css` and `script.js` on the live site with the same files at the published commit on `raw.githubusercontent.com`. All equal: succeed. Out of tries: fail, naming the files that differ.
- Commit, token and zone reach the shell through `env:` only, and the token is never printed. The live requests use the user agent `kunaldsoni-publish-check`, which names itself and is not on the human-check list.

- [ ] **Step 1: Write failing tests** that read the workflow text, and run its shell step with fake `curl` and `sleep` commands placed first on `PATH`:
  - `test_no_outside_code`: no `uses:`; permissions are exactly `contents: read`
  - `test_trigger`: `page_build` and `workflow_dispatch` are present, `workflow_run` is not
  - `test_no_expressions_in_shell`: the shell step contains no `${{`
  - `test_succeeds_when_live_matches`: exit 0 after one clear
  - `test_retries_until_live_matches`: old content twice, then new: exit 0 after three clears
  - `test_fails_when_never_updated`: exit 1 after 8 clears, output names the file
  - `test_fails_when_clear_refused`: Cloudflare answers 403: exit 1, and the token is not in the output
- [ ] **Step 2:** Run them (FAIL), write the workflow, run them again (PASS). Commit.
- [ ] **Step 3: Publish Tasks 1 to 4.** First, with Kunal's yes, create the GitHub environment `cloudflare` limited to `main`: otherwise the first run creates it without that limit. Run all tests, `npx --yes html-validate@9.7.2 "*.html"` and `scripts/photo_metadata.py --check` side by side. Rebase on `origin/main`. Show Kunal before and after, ask to publish, then push to `main`.
- [ ] **Step 4: Key.** Check the environment is still limited to `main`, then add the zone variable. Kunal creates a Cloudflare token (Zone, Cache Purge, Purge; `kunaldsoni.com` only) and saves it as the secret.
- [ ] **Step 5: See it work.** Run the job by hand. Expected: success, and a photo that reported `HIT` reports `MISS` next. Confirm at the next publish that it starts by itself. If it does not, replace `page_build` with `push` on `main` and raise the tries to 16 and the timeout to 8 minutes, then test again.

### Task 5: Turn on storage at Cloudflare

Start only after Task 4 Step 5 passes. Confirm each step with Kunal.

- [ ] **Step 1:** Record the existing cache rules, the zone's Browser Cache TTL setting, and the headers of `/`, `/about.html`, `/styles.css?v=…`, one photo, one font, the CV, `/no-such-page` and `www`.
- [ ] **Step 2:** Add two cache rules after the existing ones, setting only eligibility and edge time. When rules overlap, Cloudflare applies all of them and the last one wins for the same setting.
  1. `Store pages`: hostname `kunaldsoni.com` and path not starting `/.well-known/`. Eligible for cache; edge time 1 day, ignoring GitHub's; status codes 300 to 599: do not store.
  2. `Store files`: path starts `/assets/`, or path is `/styles.css`, `/script.js` or `/Kunal-D-Soni-CV.pdf` with `v=` in the query. The same, with 1 month.
- [ ] **Step 3:** Turn on Smart Tiered Cache.
- [ ] **Step 4: Check in a real browser.** Expected:
  - second request to each page and file: `cf-cache-status: HIT`; the same after 30 quiet minutes, with pages starting in under 0.15s from here
  - `/no-such-page` and `/.well-known/acme-challenge/x`: 404 and never `HIT`
  - every `cache-control` and security header as recorded in Step 1
  - a photo with `age` above its `max-age`: a repeat visit gets 304, not a new download. If it downloads again, lower `Store files` to 1 week
  - blocked addresses, the human check and `www` behave as before
- [ ] **Step 5: Publish test.** At the next real publish, or with a harmless change Kunal approves: the new version is live within 2 minutes and the job is green.
- [ ] **Step 6:** Lighthouse three times per page, phone and desktop, taking the median. Run `layout-shift.cjs` on the live site. Report the numbers against the spec, including any miss.
- [ ] **Step 7:** Tell Kunal how to undo it (switch off both rules, clear the cache, delete the key), and remind them about two-step sign-in and saved backup codes at Cloudflare.
