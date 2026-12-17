---
name: refactoring
description: Guide code refactoring using Martin Fowler's catalog of behavior-preserving transformations. Use during TDD REFACTOR phase, when code smells are detected (duplication, long methods, feature envy), when discussing structural improvements, or before behavioral changes (Tidy First).
---

# Refactoring

Improve the structure of code, tests included, without changing what it does.

- Start from passing tests, because without them a behavior change goes
  unnoticed.
- Apply one pattern at a time, run the tests, and commit when green. If they
  fail, revert instead of debugging forward, since the step was small enough to
  redo.
- If you find a bug, leave it out of the refactoring and write a failing test
  for it first, so the fix gets its own behavioral commit.
- In a library, treat exported names, signatures, default values, and module
  paths as frozen, because callers you cannot see depend on them. In an
  application you can change them along with every caller. When a project is
  both, apply the library rule only to the library part.

See `patterns.md` for patterns that are easy to miss, especially in tests and
right after GREEN.
