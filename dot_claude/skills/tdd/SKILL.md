---
name: tdd
description: Guide Test-Driven Development using Kent Beck's Red-Green-Refactor cycle to investigate the spec and design in small, confident steps. Use when writing tests, implementing features via TDD, exploring an unclear spec through examples, entering RED/GREEN/REFACTOR phase, or following plan.md test instructions.
---

# INSTRUCTIONS

## Purpose

TDD investigates the spec and the design in small, confident steps. Each cycle
turns one assumption into an executable example and shows what to try next.

The workflow below serves this purpose. A cycle that teaches nothing is a sign to
pick a different test, even if every phase was followed.

## Workflow

Follow Kent Beck's TDD and Tidy First principles using the following workflow. None of the phases can be skipped.

1. **LIST** - List expected behaviors and pick the next one to learn from
2. **RED** - Write ONE small failing test
3. **GREEN** - Make minimal behavioral change, then commit
4. **REFACTOR** - Improve structure without changing behavior, commit each step
5. **REVISE** - Update the list with what the cycle taught you, then repeat

```
test list → RED → GREEN → commit → REFACTOR (commit each) → revise list → empty? ──yes──→ done
             ↑                                                              │
             └────────────── no (pick next item OR triangulate) ────────────┘
```

## Test List

Before the first RED, list the behaviors you expect, including edge cases and
open questions. The list is provisional: do not turn it all into tests up front.

- Pick the item that teaches you something AND that you are confident you can
  make pass. If no item qualifies, split one into something smaller
- After each cycle, revise the list: add discoveries, drop what became
  irrelevant, reorder
- Treat a surprising pass or failure as a wrong assumption. Understand it
  before moving on
- Ask the user when the spec is ambiguous. Do not settle it silently in an
  assertion

## RED Phase

Write ONE small, focused failing test or add ONE failing assertion to an
existing test. Do not commit in RED.

- Use a behavior-describing name such as `shouldAuthenticateValidUser` or
  `test_empty_input_returns_error`
- Test one specific behavior; if the thought includes "and also", split it
- Verify the test fails for the right reason, not because of syntax errors,
  typos, or broken setup
- Create a separate test when behavior, setup, or failure clarity differs

Proceed only after the failure is informative.

## GREEN Phase

Make the failing test pass with the smallest behavioral change. Do not refactor
yet.

Choose the implementation strategy deliberately:

- **Fake It**: return the expected constant when the real implementation is not
  yet clear
- **Obvious Implementation**: type the direct implementation when a single
  expression or established pattern is enough
- **Triangulation**: add another failing example after a fake to force the real
  abstraction

Run all non-long-running tests. Commit the behavioral change once green.

## REFACTOR Phase

Improve structure only after all tests pass. Use the `refactoring` skill for
pattern selection and workflow mechanics.

- Remove duplication between test and production code
- Improve clarity through better names and smaller structure
- Simplify expressions or logic without changing behavior
- Run tests after every small refactoring
- Commit each successful structural change separately

Then revise the test list. Start another RED phase while items remain.
