---
name: adr
description: Manage Architecture Decision Records and ADR-aligned development. Use when user says "we should use", "let's go with", asks "why did we choose X?", implements a feature that may have an ADR, accepts, supersedes, or deprecates an ADR, or needs to check alignment with existing decisions.
---

# Architecture Decision Records

Keep a record of why decisions were made, and keep development aligned with it.

Prefer the project's convention. Otherwise, use the following:

## Files

- Name ADRs `docs/adr/{{slug}}.md`.
- Keep only active ADRs in the tree. When one is deprecated or superseded,
  `git rm` it and explain why in the commit message, naming the successor if any.
- To find past decisions, use
  `git log --diff-filter=D --no-renames --name-only -- docs/adr/`.

## Writing

Use `template.md`. Supersede or deprecate existing ADRs when their decisions no
longer hold. Ask the user about drivers and options you cannot infer instead of
inventing them.

## Developing against ADRs

- Before implementing, look for active ADRs in the area and follow their
  constraints. Mention the ADR in the commits that implement it.
- When the implementation is complete, change the status from proposed to
  accepted.
- If the implementation has to deviate, write a new ADR that supersedes the old
  one, and commit both changes together so the record never contradicts itself.
