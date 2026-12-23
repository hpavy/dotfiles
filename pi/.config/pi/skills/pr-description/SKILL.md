---
name: pr-description
description: Write a PR description
---

# PR writer

Write a PR title + body matching. Be terse and factual: state what the PR adds, the experimental scope.

## Process

1. Default to the current branch in the current repo unless the user specifies otherwise.
2. Gather context — run in parallel:
   - `git log <base>..HEAD --oneline` (default base: `master` or `main`)
   - `git diff --stat <base>..HEAD`
   - Branch name (often `user/<ticket-slug>`)
3. Read the experiment's README and entry-point script/notebook to extract:
   - Goal — one sentence
   - Scope — N days, date range, variants/strategies, entity types, dataset slices
   - Results — recall@k, coverage, deltas, p-values
4. If results are not committed (no output cells in the notebook), ask the user for the headline numbers in one batched question. Never invent numbers.
5. Generate the title and body, then run `gh pr create --title … --body …` with a HEREDOC.

## Title format

- Sentence case, no trailing period. Aim for ≤70 chars.
- Examples: `Test embeddings on entity search`·

## Body skeleton

Use this exact structure. Skip any section that has nothing to say.

```
## Summary

<1-2 short paragraphs. Open with "This PR adds/introduces/implements …". State what was built or measured.>

<Second paragraph: experimental scope — N days, date range, variants/strategies, entity types, dataset slices. Bold the key scope numbers inline (**7 days**, **5 entity types**).>

---

## Key findings

### <Headline metric or slice name>

<One-line context if needed, else jump straight to the table.>

| <Group> | <Variant A> | <Variant B> | <Headline col> | Delta |
|---|---|---|---|---|
| <row> | <num> | <num> | **<num>** | +X.Xpp |

### <Next slice>

<table>

### Takeaways

- **<Insight 1>** — one short clause.
- **<Insight 2>** — one short clause.
- <Optional unbolded caveat / next step.>

---

## How to review

1. Start with `<path/to/README.md>` — design, data sources, caching, scope.
2. Read `<core_module.py>` — the heart of the logic worth scrutinising.
3. Skim `<entry_point.py>` / `<run_*.py>` — orchestration, no big surprises.
4. Open `<results_notebook.ipynb>` to inspect the tables and plots behind the numbers above.
```

## Formatting rules

- **Bold the headline column** in every comparison table (the "Combined" / "Treatment" / final-decision column). Other columns stay plain.
- **Deltas** as percentage points (`+0.7pp`, `+3.4pp`) when comparing percentages; as relative `+X.X%` only when explicitly a relative change.
- **Inline bold** for headline scope or result numbers: `**~98.1%**`, `**+0.5pp to +3.4pp**`, `**7 days**`.
- **Em dash** `—` for inline subordinate clauses ("Combined strategy — gains of +0.5pp to +3.4pp").
- **Horizontal rule** `---` after Summary, before Key findings. Nowhere else.
- **Headers**: `## Summary`, `## Key findings`, `### <subsection>`. No `####`.
- **No screenshots** unless the user provides them — this format leans on tables.
- **Always include a "How to review" section** — a numbered list giving reviewers the right reading order through the diff (README → core module → entry point → results notebook). Use repo-rooted paths.
- **No "Test plan" or "Checklist" sections** for experiment PRs — these are analytical, not feature PRs.
- **No emojis**.
- **No closing sentence** ("Happy to discuss", "Let me know if …"). End at the last bullet.
