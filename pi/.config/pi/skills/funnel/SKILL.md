---
name: funnel
description: Draw a results funnel (successive filters with counts, drop-offs and outcomes) as a Mermaid sankey diagram plus a fallback table, and check that it renders. Use when the user asks for a funnel, a Sankey, or a breakdown of how many cases survive each step of a pipeline or evaluation (scope, ground truth, candidates, served, hit, precision / recall).
---

# Funnel

Mermaid has no funnel type. Use `sankey-beta`: band width = count, so drop-offs are visible at a glance.

## 1. Get exact counts first

- Sankey needs integers. Compute them from the data (one run); never type ranges. If several runs exist, draw one
  and say "the other runs are within +-N at every step".
- Every node's inflow must equal its outflow. Check that the leaves sum to the root.
- A node may receive from several parents (e.g. "Wrong items served" from both "RC in candidates" and "no RC").
- Keep the categories disjoint. Overlapping facts (e.g. "new to Bits" within "hits") go in the text, not the bands.

## 2. Write the diagram

```mermaid
---
config:
  sankey:
    showValues: true
    nodeAlignment: left
    width: 900
    height: 380
---
sankey-beta
Scenarios evaluated,Root cause in the candidates,16
Scenarios evaluated,No root cause in the candidates,13
Root cause in the candidates,Hit: root cause served (high),11
Root cause in the candidates,Picked at medium or low only,4
Root cause in the candidates,Wrong items served,1
No root cause in the candidates,Wrong items served,3
No root cause in the candidates,Silent,10
```

Rules that make it readable:
- `nodeAlignment: left`: each node at its own depth. The default (`justify`) pushes every leaf to the right edge and
  the labels collide.
- At most 3-4 levels and ~10 nodes. Start at the evaluated base. Put the upstream steps (scope -> ground truth -> base)
  in the table instead of the diagram.
- Short labels, no numbers in them (`showValues` appends the count; "29 scenarios 29" looks silly), no commas (CSV).
- Name outcomes for what they mean ("Hit", "Silent", "Wrong items served"), not as codes.

## 3. Add the fallback table and the reading

Under the diagram:
- One table: step, count, share of the base (and ranges across runs if any). It carries the numbers where Mermaid
  sankey does not render.
- Two or three sentences of reading, in recall / precision terms with the base stated: "we speak up in 15 scenarios
  and are right in 11 (precision 73% at scenario level); recall 11 / 29". Keep item-level precision separate from
  scenario-level hit rate.

## 4. Check that it renders

```bash
awk '/^```mermaid/{f=1;n++;next} /^```/{f=0} f&&n==<k>' <file>.md > /tmp/funnel.mmd   # k = index of the block
npx -y @mermaid-js/mermaid-cli -i /tmp/funnel.mmd -o /tmp/funnel.png -s 2
```

Then read `/tmp/funnel.png` and fix overlaps (shorten labels, drop a level). The png can take a second to appear
after the command returns. Mention that `sankey-beta` needs a recent Mermaid: other renderers (GitHub, Confluence) may not support it, which is
why the table is there.
