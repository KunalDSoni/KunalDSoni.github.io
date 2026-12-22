# Lockdown: probes blocked, accounts and domain protected

Follows `2026-12-22-security-and-speed-design.md`, which is live. Approved by Kunal on 2026-12-22 ("Suspicious only").

## Intent
Kunal wants the site hard to probe or hack, with Cloudflare telling humans from bots. Claude's reading, not confirmed: this protects his name with recruiters, so they must not be put off.

## Goals
- Requests hunting for secrets, admin pages or hidden files are blocked at Cloudflare.
- Likely attack tools are blocked or get a human check; floods from one address are slowed.
- Nobody else can publish on the domain through GitHub Pages; only expected issuers can create certificates for it.
- The live branch cannot be deleted or have its history overwritten.
- Outside tools used by the site checks are locked to exact versions, with alerts for unsafe ones.

## Non-goals / anti-goals
- No human check for ordinary visitors.
- Google, LinkedIn previews and AI assistants keep working (`llms.txt` is written for them).
- No change to the look, speed or publishing routine: Kunal still pushes straight to `main`.
- No claim that the site is unhackable. Public page code stays readable.

## Approaches
- **A. Check suspicious visitors only (picked by Kunal).** Ordinary visitors see nothing; a careful bot posing as a browser can still read public pages.
- B. Check every visitor. Stricter, but adds a page before the site and would probably shut out AI assistants.

## Constraints
- Cloudflare free plan: 5 custom rules, 1 rate limiting rule. GitHub Pages stays the host.
- Existing DNS, mail, header and cache settings stay as they are.

## Calls made (Claude's)
- Bot Fight Mode and AI Labyrinth stay off: they act on the whole site, cannot be tuned per rule, and may add code to pages that the script allow-list would block.
- Required checks are not added to `main`, because they would stop direct pushes.
- `/.well-known/` is never blocked: certificate renewal uses it.

## Kunal's part
Add an authenticator app or security key to Cloudflare, and save backup codes.

## Checking it worked
Probe addresses are refused; all pages, the CV, images and `www` still load; search, LinkedIn and AI crawler names still get 200; mail records are unchanged; site checks pass.

## Undo
Each Cloudflare rule and the GitHub branch rule has its own off switch; the certificate records can be deleted.
