---
name: separate-session
description: Hand independent work to a separate Claude Code background session (`claude --bg`) and follow it to completion. Use when a longer implementation task can proceed without this conversation and ends in its own commits or PR, when splitting work into parallel sessions, or when the user asks for a background or separate session. Not for research or reviews whose result feeds this conversation; use subagents for those.
---

# Separate session

A separate session works in its own worktree and outlives this conversation.
The cost is that it knows nothing of this conversation, and that someone has to
integrate its result.

The user steers it from here, because switching between sessions costs them the
attention that handing off was meant to save. Relay questions, answers, scope
changes, and progress yourself instead of sending them to `claude attach`.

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
- what could go wrong, and what is off limits
- to make small decisions itself and report them, to ask before anything that
  cannot be undone, and to stop and say what is blocking instead of working
  around it
- to commit as it goes
- to do the task itself and not start further sessions
- to ask by ending its turn with the question and its options, not with a question
  dialog, because a dialog waits for someone to open that session

## Start and follow

```sh
claude --bg --name <task-name> --permission-mode <mode> "$(cat <prompt-file>)"
```

Set `<mode>` to the mode that this session runs in (`bypassPermissions`, `auto`,
...), because a session in another mode holds your messages until someone approves
them there. Do not pass a mode with fewer checks than this session has: the user
chose those checks, and nobody watches the new session.

1. Tell the user the name and what it is working on.
2. Subscribe with `SendMessage` and `notify_when_idle: true` instead of polling.
   The notice comes once, so subscribe again with each follow-up message.
3. Idle does not mean done. Read `state` in `claude agents --json --all` and the
   end of `claude logs <id>`. Answer a question if the brief or this conversation
   settles it, and otherwise ask the user here and send the answer back. If it
   waits for a permission, tell the user what for; do not get it done by other
   means.
4. When it is done, judge it by its commits and diff, not only by its report. Send
   it back if the output of the check is missing.
5. Tell the user what changed and on which branch. Integrate only as agreed.

If a notice says that a message was held, the modes differ and a resend is held
too. Run `claude stop <id>`, wait until `claude agents --json` no longer lists it,
and continue it with the message as its prompt:

```sh
claude --bg --resume <session-id> --name <task-name> --permission-mode <mode> "<message>"
```

This starts a copy that keeps the conversation under a new id. Follow the copy, and
leave the old session stopped.

Clean up with `claude stop <id>` and `claude rm <id>` once the work is integrated
or the user drops it. `rm` deletes the worktree, which a resumed copy may still
use, so check it for uncommitted work first.
