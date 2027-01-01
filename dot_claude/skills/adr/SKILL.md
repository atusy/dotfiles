---
name: adr
description: Manage Architecture Decision Records and ADR-aligned development. Use when the user makes an architectural decision ("we should use X", "let's go with X"), asks "why did we choose X?", implements a feature that may have an ADR, accepts, supersedes, or deprecates an ADR, or needs to check alignment with existing decisions. Not for spec decisions about what the system does.
---

# Architecture Decision Records

Keep a record of why decisions were made, and keep development aligned with it.

An ADR sets an architectural goal to achieve. It does not describe the current
state, and it is not the place to decide specs: what the system does belongs in
the spec, which is descriptive.

Prefer the project's convention. Otherwise, use the following:

## Files

- Name ADRs `docs/adr/{{slug}}.md`.
- Keep only active ADRs in the tree, so that any ADR found there can be followed
  without checking whether it still holds. When one is deprecated or superseded,
  `git rm` it and explain why in the commit message, naming the successor if any.
- To find past decisions, use
  `git log --diff-filter=D --no-renames --name-only -- docs/adr/`.

## Writing

Use `template.md`, dropping sections that have nothing to say. Supersede or
deprecate existing ADRs when their decisions no longer hold. Ask the user about
drivers and options you cannot infer instead of inventing them.

## Developing against ADRs

- Before implementing, look for ADRs in the area and follow their
  constraints. Mention the ADR in the commits that implement it.
- When the implementation is complete, change the status from proposed to
  accepted.
- If the implementation has to deviate, write a new ADR that supersedes the old
  one, and commit both changes together so the record never contradicts itself.
