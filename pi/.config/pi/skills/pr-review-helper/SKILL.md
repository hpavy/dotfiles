---
name: pr-review-helper
description: Interactive co-reviewer for local branches. Guides architectural design checks, doc-vs-code alignment, priority reading lists with blockers, and interactive file-by-file walkthroughs.
---

# Interactive PR Co-Reviewer Workflow

Execute this review sequentially across 4 strict phases. **Do not jump ahead to subsequent phases without user confirmation.**

---

## Phase 1: Design & Intent Debate

1. Locate and read local documentation files (`README.md`, `DESIGN.md`, or architecture notes in `~/.pi/agent/knowledge/`).
2. Check local git status and recent commit messages:
   `git log origin/main..HEAD --oneline`
3. Deliver a concise summary:
   - **Core Intent**: What the author is solving (2-3 sentences max).
   - **Architectural Assumptions**: Key choices made in the design.
   - **Design Challenges / Tradeoffs**: 2-3 targeted questions or potential edge cases in the design.
4. **STOP and wait for user input.** Answer user questions and debate design choices until the user says to proceed.

---

## Phase 2: Design vs. Implementation Audit

1. Run local diff against target base branch:
   `git diff main...HEAD --name-status`
2. Read modified files to compare actual implementation against `DESIGN.md`/`README.md`.
3. Report any discrepancies where code violates or diverges from documented intent.
4. If no drift exists, state "Implementation aligns with design docs" and move immediately to Phase 3.

---

## Phase 3: Priority Map & Blockers

Produce a curated reading list ordered by criticality. Format as follows:

## Critical Blockers
- `path/to/file.py:12-45`: [Blocker Rationale]. Key file to inspect: `path/to/related.py`.

## Core Logic (Must Read)
- `path/to/file.py:50-120`: Primary implementation of feature X.

## Supporting Changes (Low Priority)
- `path/to/config.py`: Boilerplate/config wiring.

**STOP**: Ask the user: "Ready to start file-by-file walkthrough? Which file first?"

---

## Phase 4: Guided File-by-File Walkthrough

Review one file at a time together with the user:

1. Re-read target file before discussing:
   `git diff main...HEAD -- path/to/file.py`
2. Present logic highlights using `path:line` references.
3. Highlight subtle bugs, memory/performance bottlenecks, or missing test cases.
j4. **STOP**: Wait for user feedback/discussion before moving to the next file.