---
name: tidying
description: Guide structural code improvements using Kent Beck's Tidy First methodology. Use when messy code gets in the way of a change, before making behavioral changes, after completing features, documenting deferred cleanup, or discussing when to clean up code.
---

# Tidying

Tidying makes the next behavioral change easier to understand, make, and
review. It is an investment, not a duty: tidy when you can name the change it
helps. Messy code that nobody needs to change can stay messy.

A tidying is one kind of structural change, small enough to review at a glance
and easy to revert. Commit it as `refactor:`, apart from behavioral changes.

## When to tidy

- **First**: the code you are about to change is hard to change, and a small
  tidying makes that change easier or safer. Stop once it no longer does.
- **After**: a committed behavioral change revealed a better structure.
- **Later**: the tidying is too large or off-focus, but you can name a future
  change it helps. Record the location, the problem, the tidying, and when to
  revisit it, using the project's convention (TODO, issue, or tech-debt log).
  Then continue the current work.
- **Never**: no foreseeable change would benefit. Leave it alone, without a note.

Prefer duplication to the wrong abstraction. Keep code inline when the pattern
explains itself, when the copies might evolve differently, or when inline code
is easier to grep.

## What counts as behavior

Behavior is the whole contract with callers: accepted inputs, validation,
outputs, side effects, and errors. Input changes are easy to overlook: relaxing
validation, changing a default value, or renaming a keyword parameter is
behavioral.

The boundary depends on the context:

- Frontend: rendered output and interactions, plus class names or DOM structure
  that something external relies on
- Backend: response schema, status codes, and side effects
- CLI: flag names, output format, and exit codes
- Library: every exported symbol

Tests are evidence, not proof, because they only cover the behavior they check:

- When one fails, either behavior changed or the test depends on internal
  structure. Find out which before continuing.
- When the code is untested, first add a test for its current behavior, or check
  its callers against the contract.
