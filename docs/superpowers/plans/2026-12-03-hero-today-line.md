# Hero "Today" Line Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a fourth hero line, "Today: whiteboard → Jira → AI agents → live → customers.", whose blue arrows fade in left to right on load.

**Architecture:** Static site, no build step. Markup goes in `index.html` (hero `h2.swim__title`), styles at the end of `styles.css`, the arrow stagger as one small IIFE at the end of `script.js`. After any CSS/JS edit, `python3 scripts/version-assets.py` re-stamps cache-busting hashes.

**Tech Stack:** Plain HTML/CSS/JS; checks are `npx html-validate@9 "*.html"` (same as CI) plus measurements in the local preview (http://localhost:8123).

**Spec:** `docs/superpowers/specs/2026-12-03-hero-today-line-design.md`

## Global Constraints

- Copy, exactly: `Today: whiteboard → Jira → AI agents → live → customers.`
- Arrows `→` use `var(--accent)` (#2222EE); stage words use the title's ink colour, size and weight.
- Screen readers hear: "Today: whiteboard, Jira, AI agents, live, customers." (arrows `aria-hidden`).
- Arrow fade finishes before the city-name swap starts (1600 ms after load).
- `prefers-reduced-motion: reduce`: arrows visible at once, no fade.
- Desktop: the line stays on one line like the other three. Phone (≤760px): may wrap only after an arrow, never inside a stage ("AI agents" stays together).
- Do not commit or push: the user has said "not yet" for this session's work.

## Review Focus

1. Desktop width 1024–1440px: the new line must not overflow the hero or push past the swimming-fish canvas; it should not be wider than the longest existing line by enough to look off-balance.
2. Phone 375px: the hero sets `.swim__title{white-space:nowrap}` and scales type to `4.9vw` so the longest line fits; the new, longer line must wrap after an arrow instead of shrinking every hero line.
3. Dark mode: arrow blue and stage ink must stay readable on the night background.
4. JavaScript off: the full line, arrows included, is visible (arrows only start hidden when JS adds a class).
5. Screen reader output reads the stages as a list, not "right arrow".

---

### Task 1: The line, its arrows and their fade

**Files:**
- Modify: `index.html:50` (the `h2.swim__title`, after `…writing the <code class="code-word">…</code>.`)
- Modify: `styles.css` (append a "Hero: Today pipeline line" block)
- Modify: `script.js` (append one IIFE)

**Interfaces:**
- Produces: `.today-line` (wrapper span), `.today-line__stage` (each stage, `white-space:nowrap`), `.today-line__arrow` (`aria-hidden="true"`), class `is-flowing` on `.today-line` added by JS to start hidden arrows, `is-in` on each arrow when it fades in.

- [ ] **Step 1: Add the markup**
  After the `{code}` sentence's closing `.` add `<br>` then a `span.today-line` containing: `Today: `, then the five stages each in `span.today-line__stage`, separated by ` <span class="today-line__arrow" aria-hidden="true">→</span> `, ending with `.`. Add a `span.visually-hidden` sibling inside `.today-line` reading `Today: whiteboard, Jira, AI agents, live, customers.` and mark the visual stages+arrows wrapper `aria-hidden="true"`.

- [ ] **Step 2: Validate HTML**
  Run: `npx --yes html-validate@9 index.html`
  Expected: no errors.

- [ ] **Step 3: Style it**
  Arrows: `color:var(--accent); font-weight:400; margin:0 .12em`. With `.today-line.is-flowing .today-line__arrow{opacity:0; transform:translateX(-.25em)}` and `.is-in{opacity:1; transform:none}` with a `.35s` transition. Phone (`max-width:760px`): `.today-line{white-space:normal}` so it wraps only at the spaces around arrows (stages stay `nowrap`). Reduced motion: no transition.

- [ ] **Step 4: Stagger the arrows**
  IIFE: if `.today-line` exists and motion is allowed, add `is-flowing`, then add `is-in` to arrow *i* at `250 + i * 220` ms (last arrow in at ~1130 ms, done by ~1.5 s, before the city swap at 1.6 s). Then run `python3 scripts/version-assets.py` and `node --check script.js`.

- [ ] **Step 5: Verify in the preview**
  At 1024px: measure `.today-line` width vs. the widest other hero line (JS `getBoundingClientRect`) and screenshot; arrows appear one by one. At 375px (resize_window mobile): screenshot; the line wraps after an arrow, other hero lines keep their size. Toggle dark mode: arrows readable. Check console for errors.
  Expected: all five Review Focus items hold.

- [ ] **Step 6: Report, no commit**
  Tell the user what changed and what was checked; leave everything uncommitted until they say push.
