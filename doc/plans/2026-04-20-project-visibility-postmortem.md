# Project Visibility Postmortem: Project looked stalled despite completed work

Date: 2026-04-20
Status: Draft
Type: Operational visibility / workflow mismatch
Scope: SAVA-28 through SAVA-36, company `79fe7d61-2697-4604-8b18-9153c24e76fe`

## Executive summary

The project was **not actually blocked**. The perceived stall came from a mismatch between three different truth surfaces:

1. issue status
2. live run status
3. agent comments / completion summaries

Sprint 4 work had already been completed by the agents, but some issues temporarily remained in `blocked` or `in_progress` because of automatic retry/requeue behavior and because run finalization happened later than the completion summary. That made the project look idle or stuck even while work had been finished.

There was no product regression, no data loss, and no company-wide failure. This was an **operational visibility problem**, not a core product failure.

## Impact

- Created the impression that the project had stopped moving
- Increased manual checking across dashboard, issues, comments, and live runs
- Made it harder to explain project state quickly to a consultant or external observer
- Risked false escalation when the real problem was mostly status hygiene

## What happened

The current Paperclip model is behaving as designed in the narrow sense:

- agents execute work
- agents post summaries/comments
- issues are tracked separately from live execution
- the board can inspect progress and intervene

The problem is that the human operator view did not make it obvious that completed work was waiting on final reconciliation.

The result:

- some tickets were already implemented
- some runs were still visible as live or queued
- some issues were not yet marked `done`
- the project looked less advanced than it really was

## Root cause analysis

### Proximate causes

1. **Separate status sources**
   - Issue state, live runs, and comments are all valid, but they are not automatically merged into one progress signal.

2. **Automatic retry / continuation noise**
   - Some local runs were retried or requeued after the agent had already posted a completion summary.
   - That produced transient `blocked` or `in_progress` states that looked like active work.

3. **No explicit reconciliation step**
   - There was no strong finalization pass to turn “completed in comments” into “done in the issue tracker.”

### Contributing factors

- The project was in a late-stage polish phase, so visible issue creation had slowed down naturally.
- The repo is optimized for control-plane correctness, not for a single “project progress” super-signal.
- A single operator looking at the board can misread active runs as a lack of progress if there is no progress summary.
- The local-first phase created lots of useful but small finalization work, which is easy to underestimate.

## What worked

- Agents completed the work and wrote summaries.
- Live API access let us inspect the real state rather than guessing.
- The board, issues, and runs were all recoverable to a consistent state.
- The repo docs already provide the right philosophical guardrails: local-first, company-scoped, company-goal aligned, task/comment-centric.

## What did not work well

- There was no immediate visual cue that the project was “done but not yet reconciled.”
- A live run could remain visible even when the substantive work had already landed.
- The operator had to mentally join multiple APIs to understand project health.
- The board did not surface “last meaningful progress” prominently enough.

## Lessons learned

1. **Progress needs a reconciliation layer**
   - Finished work must be turned into a clear terminal state, not just a summary comment.

2. **A live run is not the same as active product work**
   - Some runs are cleanup, retry, or finalization noise.

3. **Board visibility should prioritize operator understanding**
   - The top-level question is not “is anything running?”
   - The top-level question is “what is actually incomplete, and why?”

4. **Local-first polish needs stronger status hygiene**
   - Late-stage work is where stale-looking states are most misleading.

## Plan of action

### P0 — Make project health obvious in the board UI

**Goal:** reduce false “stuck” impressions.

- Add a small project health summary showing:
  - open / in progress / blocked / done counts
  - live run count
  - last meaningful update time
- Show a warning when live runs exist but there are no open or in-progress issues.
- Surface “reconciled” vs “still finalizing” more clearly.

### P0 — Reconcile completed work into terminal issue states

**Goal:** make completed work land as `done` instead of lingering in transient states.

- Add a reconciliation pass that checks:
  - latest agent summary/comment
  - issue dependency state
  - current issue status
- When the completion signal is clear, move the issue to `done` automatically.
- Keep the action auditable in the activity log.

### P1 — Add a stale-work detector

**Goal:** distinguish real blockers from stale execution noise.

- Flag issues that have a completion summary but are not yet terminal.
- Flag issues with recent agent activity but no state transition.
- Flag live runs that are still visible after the issue is already terminal.

### P1 — Add an operator-facing “reconcile completed work” action

**Goal:** give the board a manual escape hatch.

- Provide a UI or command action to reconcile a batch of completed issues.
- Keep it company-scoped and auditable.
- Do not introduce automatic reassignment or other behavior that conflicts with `SPEC-implementation.md`.

### P2 — Add a periodic health digest

**Goal:** make the project feel alive even when there are fewer new issues.

- Emit a daily or heartbeat-based summary with:
  - finished work
  - work still in progress
  - blocked items
  - active runs
  - last progress timestamp
- Make it easy to tell the difference between “quiet because done” and “quiet because stuck.”

### P2 — Update operator guidance

**Goal:** reduce future confusion.

- Document that operators should inspect:
  1. issue list
  2. comments/completion summaries
  3. live runs
  4. agent heartbeats
- Explicitly note that `blocked` can be transient and should be interpreted with context.
- Add a short note to the relevant developer docs if needed.

## Alignment with repo rules and docs

This postmortem stays aligned with the repo’s source-of-truth hierarchy:

- `AGENTS.md` says to read `doc/GOAL.md`, `doc/PRODUCT.md`, `doc/SPEC-implementation.md`, `doc/DEVELOPING.md`, and `doc/DATABASE.md` first.
- `README.md` and `ROADMAP.md` emphasize local-first operation, safe autonomy, thin core / rich edges, and output-first execution.
- `doc/SPEC-implementation.md` defines the real product contract: company-scoped control plane, tasks/comments, single assignee, explicit status transitions, and no automatic reassignment.
- `doc/DEVELOPING.md` and `doc/DATABASE.md` confirm the local embedded-Postgres workflow and the managed dev runner model.
- `server/CHANGELOG.md` and `cli/CHANGELOG.md` are release notes, so no changelog entry is needed for this operational note.

## Follow-up checks

- Verify the UI shows stale or finalizing work clearly
- Verify the board can tell “done but still running cleanup” apart from “blocked”
- Verify the reconciliation path is auditable
- Verify no new behavior violates single-assignee or no-auto-reassignment rules

## Status

Draft until the action items above are implemented or scheduled as tracked issues.
