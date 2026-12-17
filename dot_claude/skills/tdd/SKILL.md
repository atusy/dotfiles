---
name: tdd
description: Guide Test-Driven Development using Kent Beck's Red-Green-Refactor cycle to investigate the spec and design in small, confident steps. Use when writing tests, implementing features via TDD, exploring an unclear spec through examples, entering RED/GREEN/REFACTOR phase, or following plan.md test instructions.
---

# Test-Driven Development

## Purpose

TDD investigates the spec and the design in small, confident steps. Each cycle
turns one assumption into an executable example and shows what to try next.

A cycle that teaches nothing is a sign to pick a different test, even if every
phase was followed.

## Cycle

Go through every phase in each cycle:

1. **LIST**: pick the next behavior to learn from
2. **RED**: write one small failing test, without committing it
3. **GREEN**: make it pass with the smallest behavioral change, then commit
4. **REFACTOR**: improve the structure, committing each step
5. **REVISE**: update the list with what the cycle taught you, then repeat until
   it is empty

## Test list

Before the first RED, list the behaviors you expect, including edge cases and
open questions. The list is provisional, so do not turn it all into tests up
front.

- Pick an item that teaches you something and that you are confident you can
  make pass. If no item qualifies, split one into something smaller.
- After each cycle, add discoveries, drop what became irrelevant, and reorder.
- Treat a surprising pass or failure as a wrong assumption. Understand it before
  moving on.
- Ask the user when the spec is ambiguous. Settling it silently in an assertion
  hides the question.

## Phases

- In RED, confirm that the test fails because the behavior is missing, not
  because of a typo or broken setup. Otherwise the failure teaches nothing.
- In GREEN, leave refactoring for the next phase, so that structural and
  behavioral changes stay in separate commits. Return a constant when the real
  implementation is unclear, then add another failing example to force the
  abstraction. Type the implementation directly when it is obvious.
- Run all tests except long-running ones before each commit.
- In REFACTOR, use the `refactoring` skill, and look for duplication between
  test and production code as well.
