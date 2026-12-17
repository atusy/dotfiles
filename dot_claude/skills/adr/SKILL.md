---
name: adr
description: Manage Architecture Decision Records and ADR-aligned development. Use when user says "we should use", "let's go with", asks "why did we choose X?", implements a feature that may have an ADR, updates ADR status, or needs to check alignment with existing decisions.
---

# Architecture Decision Records

Keep a record of why decisions were made, and keep development aligned with it.

## Files

- Use the project's existing ADR directory: `docs/adr/`, `docs/ADR/`,
  `doc/adr/`, `doc/architecture/decisions/`, `adr/`, or `ADR/`. If there is
  none, create `docs/ADR/`.
- Follow the naming of the existing ADRs. If there are none, use
  `YYYYMMDD-HHMMSS-slug.md`.
- When an ADR is deprecated or superseded, update its status and `git mv` it to
  the same name with a `_` prefix. That sorts inactive ADRs apart from active
  ones while keeping their history.

## Writing

Use `template.md`. Check for an existing ADR on the topic first, because the new
one may need to supersede it. Ask the user about drivers and options you cannot
infer instead of inventing them.

## Developing against ADRs

- Before implementing, look for active ADRs in the area and follow their
  constraints. Mention the ADR in the commits that implement it.
- When the implementation is complete, change the status from proposed to
  accepted.
- If the implementation has to deviate, write a new ADR that supersedes the old
  one, and commit both changes together so the record never contradicts itself.
