# Security and speed: Cloudflare in front, lighter pages

## Intent
Kunal wants the site secure and top notch in loading. Assumed audience (Claude's reading, not confirmed): recruiters and hiring managers opening the link, often on a phone.

## Goals
- Every visit is over HTTPS, with full browser protections.
- About, phone: Lighthouse 90+, main content under 2.5s, under 1.5 MB on first load (today: 81, 4.7s, 4.1 MB). Home and Recommendations stay at or above today's 92 and 100.
- Returning visitors reuse saved files for longer than 10 minutes.
- Published photos carry no camera or location metadata.

## Non-goals / anti-goals
- No change to the look, wording, photo choice or animations.
- No framework, build step or move away from GitHub Pages.
- No visible drop in photo quality, including when a photo is opened full size.
- Visitors never see a stale page after a push.

## Approaches considered
- **A. Cloudflare in front of GitHub Pages (picked by Kunal).** Real security headers and longer caching. One more service to look after.
- B. GitHub Pages only. Nothing new to manage, but no custom headers and a fixed 10-minute cache.

## Cloudflare and GitHub settings
In this order, checking the live site after each step:
1. GitHub Pages: turn on "Enforce HTTPS".
2. Cloudflare: SSL mode Full; Always Use HTTPS on; minimum TLS 1.2.
3. Cloudflare: proxy on for the four A records and `www`. Mail records stay untouched.
4. Response headers: HSTS (one week first, one year once stable; no preload or subdomains), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Content-Security-Policy: frame-ancestors 'none'`, `Referrer-Policy: strict-origin-when-cross-origin`, and a `Permissions-Policy` switching off camera, microphone and location.
5. Browser caching: one year for fonts and for CSS, JS and CV links with `?v=`; one week for images and video; pages keep 10 minutes.
6. Off, because they rewrite pages or inject scripts: Rocket Loader, Email Obfuscation, Web Analytics auto-injection.

Undo: switch the records back to "DNS only". HSTS keeps browsers on HTTPS, which GitHub Pages serves by itself.

## Site changes
- **Script allow-list:** a Content-Security-Policy meta tag in each page. Inline scripts are allowed by hash, stamped by `scripts/version-assets.py`, so the existing CI check catches stale ones. Inline styles stay allowed. Outside connections: only `noembed.com` (video title) and `www.youtube-nocookie.com` (player).
- **Photos:** strip metadata from every published image, keeping orientation and colour. Add a phone-sized copy (about 400px) for About photos, use WebP for the five still shown as JPG, and correct `sizes` to match what is displayed.
- **First screen of About:** photos visible on arrival are not lazy-loaded; the rest are. The gallery's random order stays.
- **Accessibility:** names for the Recommendations and Education menu links on phones; larger tap areas for the four Novo links; labels that start with their visible text; correct proportions for the nmap icon.
- **CI:** fail if a published image contains GPS data or a page lacks the policy tag.

## Calls made (Claude's)
- SSL mode Full, not Full (strict): a delayed GitHub certificate renewal behind the proxy would otherwise take the site down. Trade-off: Cloudflare does not verify GitHub's certificate.
- One week for images, because photos are sometimes replaced under the same filename.
- Minifying CSS/JS is skipped: it saves about 11 KB and would add a build step.

## Checking it worked
Lighthouse on all three pages before and after; headers, redirects and `www` checked live; no blocked-script errors in the console; theme switch, gallery, photo viewer, videos and YouTube player tried on phone and desktop sizes.

## Left to the builder
Exact image sizes and quality, the image tool, and how the hashes are generated.
