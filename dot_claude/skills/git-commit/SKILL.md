---
name: git-commit
description: Stage meaningful diffs and create Conventional Commits with WHY-focused messages. Use whenever making git commits, grouping changes, choosing commit types, or separating structural and behavioral work.
---

# INSTRUCTIONS

Create small, cohesive commits that explain why the change exists.

- Keep each commit to one logical change, staging by hunk when a file mixes
  several, so each can be reviewed and reverted on its own.
- Separate structural changes from behavioral ones. If behavior changes, do not
  use `refactor:`, `style:`, `docs:`, or `chore:`, because reviewers skim those.
- Commit only when tests and linters pass, so that every commit is a safe place
  to revert to or bisect from.

## Type

Use Conventional Commits. Choose `fix:` only when you can name the bug: what was
supposed to happen, and what happened instead. If the old behavior worked as
intended and the change makes it better, use `feat:`, even when the request was
worded as "fix this".

## Message

Keep the subject imperative and ideally under 50 characters. Use the body for
what the diff cannot show: the problem, and why this approach over plausible
alternatives.
