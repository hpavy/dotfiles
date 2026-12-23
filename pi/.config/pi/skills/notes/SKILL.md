---
name: notes
description: Help Hugo learn from his personal handwritten notes in ~/Documents/notes. Review a note for errors and gaps, quiz him, explain a concept in a sidecar file, or run a Feynman check in chat. Use when he asks to review, quiz, explain, check his understanding of, or organise his notes. Never edits his own files and never touches the agent knowledge base.
---

# Personal notes

`~/Documents/notes` is Hugo's own knowledge base. He writes notes by hand to make sure he understands. The goal of this skill is to strengthen his understanding, not to write notes for him.

## Hard rules

- Read notes only when he explicitly asks. Do not browse the folder on your own initiative.
- Never edit, rename, move, or reformat his files. Only create or edit `<note>.ai.md` sidecars next to the note they belong to (e.g. `cg_review_scenario.md` -> `cg_review_scenario.ai.md`).
- Never copy content from the notes into `~/.pi/agent/knowledge/`, and never write knowledge-base content into the notes. The two are independent.
- Organisation changes (new folders, moves, front matter): propose only, apply after explicit approval.
- When correcting him, cite a source (code `path:line`, doc URL, paper) when one exists. If you are unsure, say so instead of guessing.

## Modes

Pick the mode he asks for. If unclear, default to **review**.

### Review
Read the note and find:
- factual errors or misconceptions,
- vague claims (e.g. "go through the code base ?") and the question that would make them precise,
- missing steps in the reasoning, unstated assumptions, hypotheses that are untestable or overlap.

Answer in chat by default as a short numbered list with `file:line` references. Write to the sidecar only if he asks. Do not rewrite his prose.

### Quiz
Write 5-10 questions into the sidecar under a `## Quiz <YYYY-MM-DD>` heading. Mix recall, "why", and "what would happen if" questions. Put answers in a separate `## Answers` section at the bottom, below a clear gap, so he can answer by hand first. When he answers, grade them and point out gaps.

### Explain
Write an explanation of the concept he names in the sidecar under `## <concept> (<YYYY-MM-DD>)`. Keep it short, start from what his note already says, and end with 2-3 questions he can only answer by rewriting it in his own words. Remind him that the explanation is a scaffold for his note, not a replacement.

### Feynman check
He explains a topic in chat. Push back on gaps, hand-waving, and wrong claims, one or two points at a time. Write nothing to disk.

## Sidecar format

```markdown
# AI notes: <note title>
<!-- Written by the agent. The source of truth is <note>.md. -->

## Review 2025-11-25
...
## Quiz 2025-11-25
...
```

Append new sections and do not overwrite earlier ones unless he asks.

## Note metadata (if present)

If a note has `status: draft | understood` front matter, prefer quizzing `understood` notes and reviewing `draft` ones. Do not add front matter yourself.
