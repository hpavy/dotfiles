#!/usr/bin/env python3
"""Check a layered design doc: summary and part budgets, links, back-links, snapshot lines, skeleton, decisions."""

import re
import sys
from pathlib import Path

SUMMARY_WORDS, SUMMARY_TABLES, SUMMARY_DIAGRAMS = 200, 1, 1
PART_WORDS = 450
REFERENCE = {"SUMMARY.md", "PRIOR_ART.md"}
SECTIONS = ("## Design", "## Why", "## Open")
DECISION = re.compile(r"\bD(\d+)\b")


def prose_words(text: str) -> int:
    text = re.sub(r"```.*?```", "", text, flags=re.S)
    text = re.sub(r"<details>.*?</details>", "", text, flags=re.S)
    lines = [ln for ln in text.splitlines() if not ln.lstrip().startswith("|")]
    text = re.sub(r"\]\([^)]*\)", "]", "\n".join(lines))
    text = re.sub(r"`[^`]*`", "x", text)
    return len(re.findall(r"\w[\w.\-%]*", text))


def tables(text: str) -> int:
    return len(re.findall(r"(?m)^\|.*\n\|\s*:?-{3,}", text))


def section(text: str, title: str) -> str:
    m = re.search(rf"(?ms)^{re.escape(title)}\s*\n(.*?)(?=^## |\Z)", text)
    return m.group(1) if m else ""


def main(docs: Path) -> int:
    findings: list[str] = []
    files = {p.name: p.read_text() for p in sorted(docs.glob("*.md"))}
    summary = files.get("SUMMARY.md")
    if summary is None:
        print(f"no SUMMARY.md in {docs}")
        return 1

    words, n_tables, n_diagrams = prose_words(summary), tables(summary), summary.count("```mermaid")
    if words > SUMMARY_WORDS:
        findings.append(f"SUMMARY.md: {words} prose words (budget {SUMMARY_WORDS})")
    if n_tables > SUMMARY_TABLES:
        findings.append(f"SUMMARY.md: {n_tables} tables (budget {SUMMARY_TABLES})")
    if n_diagrams != SUMMARY_DIAGRAMS:
        findings.append(f"SUMMARY.md: {n_diagrams} Mermaid diagrams (want {SUMMARY_DIAGRAMS})")
    for title in ("## Proposal", "## Parts", "## Open decisions"):
        if title not in summary:
            findings.append(f"SUMMARY.md: no '{title}' section")

    parts = [n for n in files if n not in REFERENCE]
    defined: dict[str, list[str]] = {}
    for name, text in files.items():
        if "_Snapshot:" not in text:
            findings.append(f"{name}: no snapshot line")
        if name != "SUMMARY.md" and "[← Summary](SUMMARY.md)" not in text:
            findings.append(f"{name}: no back-link `[← Summary](SUMMARY.md)`")
        for target in re.findall(r"\]\(([^)#\s]+)(?:#[^)]*)?\)", text):
            if not target.startswith(("http", "mailto:")) and not (docs / target).exists():
                findings.append(f"{name}: broken link {target}")
        if name in parts:
            w = prose_words(text)
            if w > PART_WORDS:
                findings.append(f"{name}: {w} prose words (budget {PART_WORDS}): split the part")
            for title in SECTIONS:
                if title not in text:
                    findings.append(f"{name}: no '{title}' section")
            if not re.search(r"(?m)^\*\*Proposal:", text):
                findings.append(f"{name}: no bold '**Proposal: ...**' first claim")
            if f"({name})" not in summary:
                findings.append(f"{name}: not linked from SUMMARY.md")
            for d in set(DECISION.findall(section(text, "## Open"))):
                defined.setdefault(d, []).append(name)

    listed = set(DECISION.findall(section(summary, "## Open decisions")))
    for d, where in sorted(defined.items(), key=lambda kv: int(kv[0])):
        if len(where) > 1:
            findings.append(f"D{d}: defined in several parts ({', '.join(where)})")
        if d not in listed:
            findings.append(f"D{d}: in {where[0]} but not in the summary's open decisions")
    for d in sorted(listed - set(defined), key=int):
        findings.append(f"D{d}: in the summary but in no part's '## Open'")

    print(f"SUMMARY.md: {words} prose words, {n_tables} tables, {n_diagrams} diagrams; {len(parts)} parts; "
          f"{len(listed)} open decisions")
    for f in findings:
        print("-", f)
    return 1 if findings else 0


if __name__ == "__main__":
    sys.exit(main(Path(sys.argv[1] if len(sys.argv) > 1 else ".")))
