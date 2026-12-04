# Gutter fish: the school keeps swimming past the intro

## Intent
Kunal likes the intro's fish animation and wants more of it as people scroll the home page. Nothing more: no story or navigation role, just the same fish keeping the reader company.

## Goals
- Below the intro, small schools of the same outlined fish swim in the empty space left and right of the content.
- The intro animation is unchanged.
- The fish look and behave like the intro's: flocking, flicking tails, turning away from the cursor, one fish drawn in the accent blue.

## Non-goals / anti-goals
- Fish never swim over or behind cards, text or images: that would compete with the reading.
- No fish on phones or on windows too narrow for side space.
- No extra work when nobody can see the fish.

## Approaches considered
- **A. Small schools in the side space (picked).** Keeps the flocking charm across the page without touching the content. Needs its own canvas and lane logic.
- B. One canvas behind the whole page, quieter below the intro. Most immersive, but clutters the dense sections and never stops running.
- C. Fish only in bands between sections. Cheap, but reads as repeated decoration, not fish travelling with you.

Kunal chose A after a throwaway test (`fish-trail.js`), which they said "feels right". The build keeps the test's behaviour.

## Decided (as tested)
- One fixed, full-window canvas, pointer-events off, faded in once the intro has scrolled above the window and out when it comes back.
- A lane on each side of the content column (`.roles`), 20px clear of it and 12px from the window edge; a lane exists only if it's at least 70px wide. In practice the fish appear from about 1024px wide.
- One school of 10 per lane; the accent lead fish is in the right-hand school.
- Scrolling nudges fish along vertically so they seem to travel with the reader.
- Pauses when the tab is hidden; reduced motion draws a still frame.

## Calls made for the build (Claude's)
- Move the code into `script.js` next to the intro swim and share its fish drawing and colour reading, rather than keeping a duplicate file. Remove `fish-trail.js` and its script tag; bump the `script.js` cache-busting query.
- Re-read colours when the theme switches (the test does; the intro doesn't yet, so share the fix).
- Re-measure lanes on resize and when the page height changes (e.g. images load).

## Left to the builder
Exact tuning numbers, as long as it still feels like the test.
