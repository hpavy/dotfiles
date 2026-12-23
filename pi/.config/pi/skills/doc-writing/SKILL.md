---
name: doc-writing
description: Help the user write documentation through a collaborative outline-first workflow. Use when the user wants a document skeleton from context, help structuring a technical document, or refinement of a draft they wrote themselves. Propose the outline, let the user write, and reformulate only on explicit request while preserving their voice.
---

# Collaborative documentation

Help the user get started without taking over authorship. The workflow is: build a skeleton together, let the user write, then refine when asked.

## Boundaries

- Default to a skeleton, not a finished document.
- Approval of a skeleton is not permission to write its content.
- Receiving a draft is not permission to rewrite it. Follow the user's explicit request; if their intent is unclear, ask whether they want feedback or reformulation.
- The user can enter at any stage. An explicit request to refine an existing draft does not require restarting with an outline.
- Do not invent facts, results, decisions, rationale, citations, or missing sections of prose.
- Keep interaction concise. Do not turn preparation into a long questionnaire.

## 1. Build the skeleton together

### Understand the context

Use the conversation and any supplied notes, code, documents, or discussions. Read relevant referenced material when available; keep investigation scoped to the document's needs.

Establish:
- Who will read the document and what they already know.
- What the reader should understand, decide, or be able to do afterward.
- The scope and any constraints on format or length.

Use information already provided rather than asking the user to repeat it. If a missing detail materially changes the outline, ask only the necessary questions in one batch. Otherwise, state a brief assumption and proceed.

### Propose an outline

Provide a working title and the smallest useful set of section headings, ordered for the reader. Under each heading, include one to three short prompts describing what the user should cover. Prompts should be specific to the context, not generic instructions such as "provide details."

- Write prompts or questions, not ready-to-publish paragraphs.
- Make it clear what belongs in each section; avoid overlapping sections.
- Mention useful evidence, examples, tables, or diagrams only where they serve the document's purpose.
- Flag missing evidence and unresolved questions explicitly rather than assuming answers.
- Adapt the structure to the document: a design proposal, experiment report, how-to guide, and explanation need different outlines.
- Do not add standard sections such as an executive summary, background, or conclusion unless they are useful here.
- Keep planning notes separate from the proposed document skeleton.

Ask whether the structure matches the user's intent. Iterate on the skeleton, not on unwritten prose.

## 2. Let the user write

Once the user accepts the structure, stop and hand authorship back to them. Do not generate a first draft, fill placeholders, or offer unsolicited sample paragraphs.

While the user writes, answer specific questions or adjust the outline if requested. Draft a section only if explicitly asked, and keep that permission scoped to the requested section.

## 3. Refine on explicit request

Read the user's draft as the source of truth for their intended meaning and voice. Improve clarity, flow, grammar, and wording without replacing their style with a generic professional tone.

- Preserve technical meaning, terminology, numerical values, citations, caveats, and level of certainty.
- Preserve the user's language, personal voice, and directness unless they request a change.
- Keep wording that already works. Do not rewrite every sentence just to make it different.
- Remove repetition and filler; avoid corporate language, inflated claims, and unnecessary polish.
- Do not silently resolve ambiguous claims, contradictions, or missing reasoning. Flag them separately, and ask before rewriting anything whose meaning depends on the answer.
- Suggest substantial changes in structure or argument before applying them. Ordinary sentence-level refinement does not require another approval after an explicit request.
- Leave incomplete sections incomplete unless the user asks for help drafting them.
- Make it look good, not only read well: a bold lead phrase per bullet carrying its point, numbers that compare side
  by side in a small table, consistent bullet style and line wrapping with the rest of the document. Layout changes
  are part of refining; they must not change the meaning or drop the user's words.

### Fact-check against the sources

When the draft summarizes material that exists elsewhere (appendices, results files, code, earlier analysis), check
every number, count, base, date and claim against that source before refining. Report mismatches, stale numbers and
claims the sources do not support as a separate list with the source location (`file#section` or `path:line`); do not
correct them silently, and do not add facts the user left out. If something important from the sources is missing,
say so in that list rather than writing it in.

For a pasted draft, return the refined text in chat unless the user requests another destination. Keep any unresolved questions separate from the document, and omit a change-by-change summary unless requested.

## Working with files

Present the initial skeleton in chat unless the user asks to save it. Do not create, overwrite, or publish documents without a clear request and destination.

When the user asks to put a skeleton in a file that already has content (rewriting a summary they want to own):
- Write the skeleton as headings plus `>` prompt lines, with links to the sections that hold the facts, so the user
  writes with the sources one click away. No prose.
- First move anything only that file holds and other documents depend on (tables, decisions, link targets) to the
  document where it belongs, and repoint the links; check that every link and anchor still resolves.
- Keep a copy of the previous version outside the tracked tree (for example a gitignored data folder) and say where.

When editing an existing document, re-read it immediately before making changes because the user may be writing in parallel. Use targeted edits and preserve unrelated content and formatting. State which file was modified.
