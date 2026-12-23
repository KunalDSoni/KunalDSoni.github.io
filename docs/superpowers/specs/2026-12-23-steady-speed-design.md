# Steady speed: Cloudflare stores the whole site

Follows `2026-12-22-security-and-speed-design.md` and `2026-12-22-lockdown-design.md`, both live.

## Intent
Kunal wants the site hard to attack and fast on every load. Claude's reading, not confirmed: recruiters opening the link should get a flawless first impression.

## Today (measured 2026-12-23, from one place, through Cloudflare Singapore)
- Lighthouse speed: 97-100 on Home, About and Recommendations, phone and desktop.
- Pages are never stored by Cloudflare. They start in about 0.09s when GitHub's own copy is fresh, about 0.4s when it is not.
- Photos, fonts and the CV are stored, but often show as expired; it appears to follow GitHub's 10-minute limit.
- Home shifts by 0.085 (desktop) and 0.054 (phone) while the city names change language.
- Home, desktop: 46 app screenshots, 526 KB, 300px wide but shown at about 115px.

## Goals
- Pages and files are served from Cloudflare's copy, including after quiet spells.
- A publish shows on the live site within about 2 minutes for a new visitor.
- Home layout shift under 0.02; screenshots at least 250 KB lighter on desktop.
- Lighthouse speed stays at 97 or above on every page.

## Non-goals / anti-goals
- No change to look, wording, animations or the publishing routine.
- No visible loss of sharpness, including on high-density screens.
- No key that could change the site, DNS or security settings.
- Existing security rules, headers and browser cache times stay.

## Approaches
- **A. Store everything, clear on publish (picked by Kunal).** Fast after quiet spells. Needs one limited Cloudflare key in GitHub.
- B. Store everything except pages. No key, but pages keep the 0.4s wait and replaced photos can update later.

## The design
1. **Cloudflare storage.** Store successful pages for 1 day and other files for 1 month; do not store errors. Turn on Smart Tiered Cache so regions share copies. Browsers still recheck pages after 10 minutes.
2. **Clear on publish.** A small GitHub job runs after a successful Pages publish of `main`, clears Cloudflare's copy, and checks that the live home page matches the published one, retrying if not. It fails visibly. If a clear is ever missed, pages correct themselves within a day.
3. **The key.** Permission "Cache Purge" on `kunaldsoni.com` only, saved as a GitHub secret. The job runs no outside code, never checks out pull requests, and has read-only GitHub access. Leaked, it could only slow the site.
4. **City names.** Reserve the space the changed names need, so the lines below stay still. The animation stays.
5. **Screenshots.** Add smaller copies and let the browser pick by screen density. Opening one still shows the full-size file.
6. **Garden photo on About.** Keyboard users can reach it, but it is hidden from screen readers. Make it readable to both.
7. **Security contact.** `/.well-known/security.txt` pointing to `kunal@kunaldsoni.com`, with an expiry date one year out.

## Order
Site changes and the clearing job first, tested by hand. Cloudflare page storage is switched on only once a clear has been seen to work.

## Kunal's part
Create the Cloudflare key and paste it into GitHub (Claude must not handle it); approve publishing; turn on two-step sign-in for Cloudflare if it is off.

## Calls made (Claude's)
- 1 day and 1 month storage times. Free plan minimum is 2 hours.
- The whole store is cleared on each publish: simpler and safer than working out what changed.

## To confirm while building
- The job starts on GitHub's `page_build` event, which other public sites use for this. If it does not start here, run on push to `main` and wait until the new version is live.
- How Cloudflare combines overlapping cache rules, so the existing browser times survive.
- GitHub Pages serves the `.well-known` folder once `_config.yml` includes it (it is left out by default).

## Checking it worked
- Pages and files report a stored copy on the second visit, and again after 30 quiet minutes.
- A test publish appears live within 2 minutes.
- Human checks, blocked addresses, headers, `www` and the 404 page behave as before.
- Lighthouse on the three pages, before and after, one run at a time. Site checks pass.

## Undo
Switch off the page storage rule and clear the store. The site then behaves as it does today; delete the key.

## Left to the builder
Screenshot sizes and quality, how the city-name space is reserved, and the job's retry timing.
