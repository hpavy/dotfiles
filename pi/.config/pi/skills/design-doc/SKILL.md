---
name: design-doc
description: Write or restructure the design of an experiment arm, tool or pipeline as a layered design doc - a very short SUMMARY.md (the proposal, one diagram, the open decisions) linking one one-page doc per part (interface, retriever, ranker, runtime, arms, contract...) - and check it with check_design.py. Use when the user asks for a design doc, to write down a proposed design, to split a design into parts, or to prepare a design discussion before building or launching.
---

# Layered design doc

The sibling of `experiment-report` for work that is not built yet. The reader gets the proposal and what is still
to decide in under a minute; each part fits on one page and can be discussed on its own. The agent drafts, the user
decides: every choice not settled by the user is an open decision, never presented as fact.

## 0. Before writing

- Read the sources (code, prior results, knowledge files). Every fact about existing code gets a `path:line`
  reference; every number from prior results gets its base and a link or path. Don't invent a number. Mark an
  estimate as an estimate.
- Fix with the user if unclear: the question the design answers (one line), the parts, and what is already
  decided.
- Re-read any existing doc right before editing it; the user edits in parallel.

## 1. File layout

```
docs/
  SUMMARY.md     the proposal, one diagram, the open decisions
  <PART>.md      one page per part, in the pipeline's order (e.g. INTERFACE, RETRIEVER, BATTERY, RANKER,
                 ANSWER, RUNTIME, ARMS, CONTRACT)
  PRIOR_ART.md   optional: what was tried before and how this differs
```

Parts follow the system's responsibilities, not the order of the discussion. Keep one current doc per part, updated
in place with a `_Snapshot: <date>. Updated in place._` line.

## 2. SUMMARY.md: very short, hard limit

Budget: **at most about 200 words of prose, 1 table, 1 diagram**. Order:

1. Title: what is designed, in words. Snapshot line, and the status (`Draft, nothing built` / `Decided` ...).
2. **Proposal**: 2 to 4 bullets. Each opens with a bold one-sentence claim. First bullet = what it does; one bullet
   = why it could work where earlier attempts didn't (link `PRIOR_ART.md`); last bullet = the main risk.
3. **Diagram**: one Mermaid flowchart of the pipeline; each node names its part.
4. **Parts**: one line per part, `[<Part>](PART.md): <the proposal in a few words>`.
5. **Open decisions**: the one table, `| # | Decision | Default | Part |`, every `D<n>` of the parts, most
   blocking first.

Nothing else: no evidence, no alternatives, no numbers that are not in a part.

## 3. Part pages: one page each, same skeleton

Budget: **at most about 450 words of prose per part** (tables and code blocks not counted, but keep them short). If
a part does not fit, split it into two parts, not into sub-appendices.

```
# <Part>: <what it decides>
[← Summary](SUMMARY.md)
_Snapshot: ..._

**Proposal: <the design of this part, bold, one sentence>.** <1-2 sentences of why.>

## Design        what it does, concretely: inputs, outputs, parameters, code to reuse (`path:line`)
## Why           the evidence for this choice, each claim with its number, base and source
## Alternatives  a table: option | gain | cost; the default first
## Open          `D<n>` items: the question, the default, what would change it
## Checks        what must be verified before building (feasibility, size, latency), if any
```

`Checks` and `Alternatives` may be omitted when empty. Fold long lists (templates, prompts) under `<details>`.

## 4. Rules

- **Decided vs proposed**: write "Hugo decided (date)" for settled choices; everything else is a proposal or a
  `D<n>`. Never phrase a default as a decision.
- **One `D<n>` per question**, defined in exactly one part, listed in the summary table. Numbers stay stable once
  shared; a settled decision moves to the part's Design with its date and leaves the table.
- **Estimates flagged**: latency, cost, sizes not yet measured say "estimate" and how they were derived.
- **Base next to every number**, as in `experiment-report`.
- **Prior art up front**: if something close was tried, the summary says it in one bullet and `PRIOR_ART.md` has
  the comparison table (what changes, and why it might matter).

## 5. Check before finishing

Run `python3 ~/.pi/agent/skills/design-doc/check_design.py <docs dir>`. It checks the summary and part budgets,
links, back-links, snapshot lines, the part skeleton, and that every `D<n>` is defined in one part and listed in the
summary. Fix or justify each finding, then re-read the summary as a reader who reads nothing else.
