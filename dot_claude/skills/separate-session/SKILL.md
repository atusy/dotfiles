---
name: separate-session
description: Hand independent work to a separate Claude Code background session (`claude --bg`) and follow it to completion. Use when a longer implementation task can proceed without this conversation and ends in its own commits or PR, when splitting work into parallel sessions, or when the user asks for a background or separate session. Not for research or reviews whose result feeds this conversation; use subagents for those.
---

# Separate session

The user can open a separate session, watch it, and redirect it, which a
subagent does not allow. The cost is that it knows nothing of this
conversation, and that someone has to integrate its result.

## Before starting

- If there are several tasks, propose the split and wait for a go-ahead. Run at
  most three at a time, and never two that touch the same files: integrating
  the results is the bottleneck.
- The session moves to its own worktree before it edits, and uncommitted changes
  do not come along. If the task depends on them, ask the user how to proceed
  rather than committing or stashing them yourself.
- A directory the user has not trusted yet refuses to start. Ask the user to run
  `claude` there once.

## Brief

Write the prompt for a reader with no context:

- the goal and why it matters, decisions already made, and files worth reading
- the base branch or commit to work from
- what done means, as a check it can run, and that the report must include the
  output of that check
- what is off limits, and to stop and say what is blocking instead of working
  around it
- to commit as it goes, and whether it may push or open a PR. Background sessions
  may push on their own, so say not to unless the user has allowed it
- to do the task itself and not start further sessions

## Start and follow

```sh
claude --bg --name <task-name> "$(cat <prompt-file>)"
```

1. Tell the user the name and `claude attach <id>`, so they can step in.
2. Subscribe with `SendMessage` and `notify_when_idle: true` instead of polling.
   Use `SendMessage` for follow-up instructions too.
3. Idle does not mean done. Read `state` in `claude agents --json --all`. If it is
   `blocked`, tell the user what it waits for; do not answer a permission request
   by other means.
4. When it is done, judge it by its commits and diff, not only by its report. Send
   it back if the output of the check is missing.
5. Tell the user what changed and on which branch. Integrate only as agreed.

Clean up with `claude stop <id>` and `claude rm <id>` once the work is integrated
or the user drops it. `rm` deletes the worktree.
