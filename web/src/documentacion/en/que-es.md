# What it is and what it answers

Statfish is a Claude Code plugin that simulates the users of your product from its code. It answers one concrete question: **who fails to do what, at which step and why, and what changes if you fix it.**

It needs no data about your users. It reads the repository, builds a population of people consistent with your product and walks them through its flows. Every friction in the report cites the `archivo:línea` that causes it.

## Who does what

| Part | What it does | What it does not do |
|---|---|---|
| Claude Code | Reads the code, gathers the evidence, proposes probability ranges and writes the reading | Does not draw people or decide what they do |
| The `statfish` engine | Draws the population with a seed, computes the outcomes and writes the report | Uses no language model and no network |
| The renderer, optional | Opens your product at several screen sizes and measures what is visible | Does not browse or submit forms on its own |

That split is what makes the result reproducible: the same inputs and the same seed give the same bytes.

## What you can claim with a report

- **Yes:** which frictions exist, in what order they weigh, who suffers them and how much the model changes if you change the code.
- **With care:** the levels, such as “47 out of every 100 succeed”. They come from assumptions with a range, so they always go with their interval.
- **No:** sales or traffic forecasts. The figures describe the model, not the market.

The details are in [Privacy and limits](limites.md) and in [The method](../../../plugins/statfish/referencias/metodo.md).
