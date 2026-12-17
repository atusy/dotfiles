---
name: review
description: Run a strict multi-perspective review with fact-checked findings. Use when the user asks for a review, code review, design review, risk review, or wants independent reviewer perspectives before merging or shipping.
---

# Review

Report findings the user can act on, gathered from independent perspectives and
verified against the actual artifacts.

- Choose about 10 perspectives that fit the work, such as correctness, tests,
  security, performance, concurrency, UX, maintainability, compatibility,
  documentation drift, operations, and what review bots would flag.
- Run one reviewer per perspective, in parallel subagents when available, so
  they do not anchor on each other.
- Choose each reviewer's model to fit its task: a cheaper model for mechanical
  sweeps, the session's model for subtle reasoning such as concurrency or
  security.
- Ask for file and line references, severity, impact, and a suggested fix.
- Fact-check every finding on the session's model before reporting it, because
  this step decides what the user sees. Read the cited code, confirm that the
  behavior is reachable or the risk credible, refute false positives with
  evidence, and merge duplicates.

## Report

Lead with findings ordered by severity, then open questions, then a brief
summary. Distinguish confirmed issues from recommendations, and put speculative
concerns only under open questions. If nothing actionable remains, say so.
