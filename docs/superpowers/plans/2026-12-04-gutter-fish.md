# Gutter Fish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** After the home intro scrolls away, two small schools of the intro's fish keep swimming in the empty space left and right of the content.

**Architecture:** Static site, vanilla JS in one `script.js` made of self-contained IIFEs. Pull the intro's fish drawing and colour reading into small shared helpers, re-read colours when the theme changes, then add a second IIFE that owns a fixed full-window canvas with one lane per side. The throwaway `fish-trail.js` already has the agreed behaviour; it is the reference and gets deleted.

**Tech Stack:** HTML, CSS, vanilla JS, Canvas 2D. No build step, no test runner: checks are run in the Browser pane against `http://localhost:8123/` (`.claude/launch.json` config `site`) with `javascript_tool`.

**Spec:** `docs/superpowers/specs/2026-12-04-gutter-fish-design.md`

## Global Constraints

- The intro animation's look and behaviour do not change.
- Fish never enter the content column (the `.roles` element's box plus 20px).
- A lane exists only if it is at least 70px wide; lanes sit 12px from the window edge.
- 10 fish per lane; the accent lead fish is in the right-hand lane only.
- Reduced motion: one still frame, no animation loop.
- No animation frames while the tab is hidden or while the intro is on screen.
- The theme lives on `<html data-time="morning|night">` (set by the mode switch in `script.js:~100`).
- After editing `script.js`, run `python3 scripts/version-assets.py` so pages load the new file.

## Review Focus

1. **Theme switch while fish are showing:** strokes and fills must change to the new theme at once, for both intro and gutter fish. Test in Task 1 step 4 and Task 2 step 4.
2. **Window narrowed below the lane width after load:** gutter fish must disappear, not stay drawn over the content. Test in Task 2 step 4.
3. **Window widened from narrow to wide while scrolled down:** gutter fish must appear without needing a scroll. Test in Task 2 step 4.
4. **Scrolling back up into the intro:** the gutter canvas fades out and its loop stops. Test in Task 2 step 4.
5. **Fast scroll / jump links (Work, Lab in the nav):** fish stay inside their lanes, never off-lane or overlapping content. Test in Task 2 step 4.

---

### Task 1: Shared fish helpers and theme-aware colours

**Files:**
- Modify: `script.js` (intro swim IIFE, ~lines 634–750)

**Interfaces:**
- Produces, at top level of `script.js` just above the intro swim IIFE:
  - `function fishColours(host: Element): { ink: string, paper: string, accent: string }`: resolves `var(--muted)`, `var(--paper)`, `var(--accent)` to computed colours through a probe span appended to `host`.
  - `function drawFish(ctx: CanvasRenderingContext2D, f: {x, y, vx, vy, size, tail, lead}, c: {ink, paper, accent}): void`: the intro's existing drawing, unchanged in look.
  - `function onThemeChange(cb: () => void): void`: calls `cb` whenever `data-time` on `<html>` changes (MutationObserver).

- [ ] **Step 1: Record the before state.** In the Browser pane, at 1440×900 on `/`, run `getComputedStyle(document.querySelector('.swim__canvas')).zIndex` and take a screenshot of the intro. Keep it for comparison.
- [ ] **Step 2: Move drawing and colour reading into the three helpers.** The intro IIFE keeps its own `let c = fishColours(area)` and calls `drawFish(ctx, f, c)`; it subscribes with `onThemeChange(() => { c = fishColours(area); if (still) step(); })`.
- [ ] **Step 3: Check the intro looks the same.** Reload, screenshot at 1440×900; schools and the blue lead fish look as in step 1. `read_console_messages` with `onlyErrors: true` → none.
- [ ] **Step 4: Check theme switching.** Click the mode switch (`.mode-switch`), wait 300ms, screenshot: the intro fish's outlines use the dark theme's muted colour and fills match the dark paper (no white fish bodies on the dark background).
- [ ] **Step 5: Commit.**
```bash
git add script.js
git commit -m "Home intro fish: shared drawing helpers, colours follow the theme switch"
```

### Task 2: Gutter schools, spike removed

**Files:**
- Modify: `script.js` (new IIFE directly after the intro swim IIFE)
- Modify: `styles.css` (two rules next to `.swim__canvas`, ~line 2016)
- Modify: `index.html` (remove the `fish-trail.js` script tag and its comment)
- Delete: `fish-trail.js`
- Modify: all `*.html` cache-busting queries via `scripts/version-assets.py`

**Interfaces:**
- Consumes: `fishColours`, `drawFish`, `onThemeChange` from Task 1.
- Produces: one `<canvas class="swim-trail" aria-hidden="true">` appended to `<body>` on the home page only (bail out when `.swim` is absent).

- [ ] **Step 1: Port the spike into a new IIFE.** Behaviour and numbers as in `fish-trail.js` (`MAX 1.3, MIN 0.5, VIEW 46, SEP 14, PAD 20, MIN_GUTTER 70, PER 10`, edge 12px, scroll nudge `dy * 0.012` with `dy` clamped to ±40). Differences from the spike:
  - Canvas styling moves to `styles.css` as `.swim-trail{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:0;opacity:0;transition:opacity .6s ease}` and `.swim-trail.is-on{opacity:1}`.
  - Colours from `fishColours(document.body)` and `onThemeChange`; drawing via `drawFish`.
  - Re-measure lanes and re-seed on window resize (debounced 150ms) and on a `ResizeObserver` on `#main` (page height changes as images load); after re-measuring, recompute whether it should be on (`intro.getBoundingClientRect().bottom < 0 && lanes.length > 0`), and stop the loop and hide the canvas when there are no lanes.
- [ ] **Step 2: Remove the spike.** Delete `fish-trail.js`; remove its `<script>` line from `index.html`. Run `python3 scripts/version-assets.py`.
- [ ] **Step 3: Check it renders.** Reload `/` at 1440×900, scroll to `#novo`, wait 1.5s. `document.querySelector('.swim-trail').classList.contains('is-on')` → `true`; `document.querySelectorAll('script[src*="fish-trail"]').length` → `0`; screenshot shows a school in each gutter, the blue fish on the right, none over a card. No console errors.
- [ ] **Step 4: Check the Review Focus cases.**
  - Switch to dark mode while scrolled to `#novo`: gutter fish change colour at once (screenshot).
  - Resize to 1024×800 while scrolled: `.swim-trail` loses `is-on` within 500ms. Resize back to 1440×900 without scrolling: it regains `is-on`.
  - `window.scrollTo(0,0)`, wait 800ms: `is-on` is `false`.
  - Click the nav's `Lab` link, wait 1s, screenshot: fish are in the gutters, none overlap the Lab list.
  - Resize to mobile preset (375×812), scroll down: `is-on` is `false`.
  - Reset the viewport to the `desktop` preset.
- [ ] **Step 5: Commit.**
```bash
git add script.js styles.css *.html   # fish-trail.js was never committed, so it is just deleted
git commit -m "Home: fish keep swimming in the side space after the intro"
```
