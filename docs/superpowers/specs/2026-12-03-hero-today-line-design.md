# Hero "Today" line: design

## Intent
Readers (hiring managers, founders) should come away believing Kunal is an exceptional engineer and product person. The hero already tells the past ("Built 4 Fintechs & Edtech from scratch. Started my journey by writing the {code}."). A present-tense line completes the arc and shows how he works now: from idea to customer, with AI agents in the delivery chain.

## The line (approved copy)
> Today: whiteboard → Jira → AI agents → live → customers.

Added as the fourth line of the hero title, directly after "Started my journey by writing the {code}."

## Goals
- Read as a pipeline: one idea travelling from thinking to shipping.
- Belong to the hero: same size, weight and colour as the other title lines.

## Non-goals / anti-goals
- No superlatives ("world-class", "best").
- Don't repeat "250+ releases" or "Led … teams", which sit just below.
- Don't break the hero's one-line-per-sentence look on desktop.

## Approaches considered
- A: callback "Today, I build the whole {product}." Short, but explains little.
- **B (picked): own it end to end.** Kunal wrote the chain himself; the tighter cut keeps the line short enough for the non-wrapping hero.
- C: outcome line ("products people trust with their money"). Narrows him to fintech.

## Decided
- Arrows (→) in the accent blue, like the `{ }` braces; stage words in ink.
- On load the arrows fade in one after another, left to right (the idea "travels"). Reduced motion: shown at once.
- Screen readers hear "Today: whiteboard, Jira, AI agents, live, customers." rather than "right arrow".
- At phone width the line may wrap, only after an arrow, never inside a stage.

## Left to the builder
- Exact fade timing (short; must finish before the city-name swap starts at ~1.6s).
- Arrow spacing and weight so it reads cleanly at the hero size.
