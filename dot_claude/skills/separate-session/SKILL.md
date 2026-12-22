---
name: separate-session
description: Hand independent work to a separate Claude Code background session (`claude --bg`) and follow it to completion. Use when a longer implementation task can proceed without this conversation and ends in its own commits or PR, when splitting work into parallel sessions, or when the user asks for a background or separate session. Not for research or reviews whose result feeds this conversation; use subagents for those.
---

# Separate session

A separate session works in its own worktree and outlives this conversation.
The cost is that it knows nothing of this conversation, and that someone has to
integrate its result.

The user steers it from here. Relay questions, answers, scope changes, and
progress yourself. Do not ask the user to run `claude attach`, approve a message
there, or paste text into it.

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
- to ask by ending its turn with the question and its options, not with a question
  dialog, because a dialog waits for someone to open that session

## Start and follow

```sh
claude --bg --name <task-name> --permission-mode <mode> "$(cat <prompt-file>)"
```

Set `<mode>` to the mode that this session runs in (`bypassPermissions`, `auto`,
...). Without the flag the session starts in the default mode, and a session in a
different mode holds your messages until someone approves them there. Never pass a
mode with fewer checks than this session has.

1. Tell the user the name and what it is working on.
2. Subscribe with `SendMessage` and `notify_when_idle: true` instead of polling.
   The notice comes once, so subscribe again with each message you send.
3. Idle does not mean done. Read `state` in `claude agents --json --all` and the
   last output in `claude logs <id>`, then act on what you find:
   - A question that the brief or this conversation answers: answer it.
   - A question for the user: ask it here with enough context to decide, then send
     the answer.
   - A permission request: tell the user what it wants to do and why. Do not
     get it done by other means.
4. When the user changes the scope, send it with `SendMessage`. Tell the user it
   was sent, and that it arrived only once the session acts on it.
5. When it is done, judge it by its commits and diff, not only by its report. Send
   it back if the output of the check is missing.
6. Tell the user what changed and on which branch. Integrate only as agreed.

### When a message is held

A delivery notice says that the message was held or expired. Do not resend it, and
do not pass the problem to the user. If you started the session, continue it with
the message as its prompt:

1. `claude stop <id>`, then wait until `claude agents --json` no longer lists it.
   Resuming too early starts a second copy. Stopping interrupts the current step,
   so begin the message by telling it to check its worktree and carry on.
2. `claude --bg --resume <session-id> --name <task-name> --permission-mode <mode> "<message>"`

The flags make this a copy with the same conversation, a new id, and the matching
mode, so later messages arrive. Use the new id from then on, keep the old session
stopped, and subscribe again. Without flags, the same session continues in its old
mode.

Clean up with `claude stop <id>` and `claude rm <id>` once the work is integrated
or the user drops it. `rm` deletes the worktree, so check it for uncommitted work
first. After a resume, the copy may use the worktree of the old session: remove
the old one only together with the copy.
