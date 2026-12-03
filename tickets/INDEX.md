# Ticket index

> Counting rule: completeness checks cover item files (`tickets/<id>-<slug>/ticket.md`) only.
> `tickets/_template/` (and any `tickets/_fixtures/`) are excluded from INDEX completeness counting.
> Entry format: link — title | `status` | execution links. Epics add `done/total children done`, done-when, and one nested line per child. Bugs add severity. Spikes add timebox state.

## Epics

(none)

## Requirements

- [REQ-001-standalone-clipboard-pilot/ticket.md](./REQ-001-standalone-clipboard-pilot/ticket.md) — Extract the clipboard overlay into the standalone ags-clipboard pilot | `done` | links: worktree none, branch main
- [REQ-002-theme-roles/ticket.md](./REQ-002-theme-roles/ticket.md) — Migrate the clipboard CSS to semantic palette.v1 roles | `done` | links: worktree .worktrees/REQ-002/, branch ticket/REQ-002-theme-roles
- [REQ-003-skin-consumption/ticket.md](./REQ-003-skin-consumption/ticket.md) — Consume the app-scoped skin plane | `done` | links: worktree .worktrees/REQ-003/, branch ticket/REQ-003-skin-consumption
- [REQ-004-appearance-migration/ticket.md](./REQ-004-appearance-migration/ticket.md) — Migrate the clipboard app to the v2 appearance plane | `done` | links: worktree .worktrees/REQ-004/, branch ticket/REQ-004-appearance-migration
- [REQ-005-overlay-redesign/ticket.md](./REQ-005-overlay-redesign/ticket.md) — Redesign the clipboard as a two-mode command surface (Normal + Compact) | `in-progress` | links: worktree `.worktrees/REQ-005/`, branch `ticket/REQ-005-overlay-redesign`; design + normative mock, implementation pending
- [REQ-006-ink-over-cleanup/ticket.md](./REQ-006-ink-over-cleanup/ticket.md) — Use static role-based card header ink | `done` | links: worktree `.worktrees/REQ-006/`, branch `ticket/REQ-006-ink-over-cleanup`
- [REQ-007-generations-v3/ticket.md](./REQ-007-generations-v3/ticket.md) — Consume Generations v3 (contracts v0.8.0 / ags-platform v1.0.0) | `done` | links: worktree `.worktrees/REQ-007/`, branch `ticket/REQ-007-generations-v3`
- [REQ-008-dev-pin-parity/ticket.md](./REQ-008-dev-pin-parity/ticket.md) — Refresh the local ags-platform pin to v1.0.1 | `done` | links: worktree `.worktrees/REQ-008/`, branch `ticket/REQ-008-dev-pin-parity`
- [REQ-009-clipboard-card-modes/ticket.md](./REQ-009-clipboard-card-modes/ticket.md) — Card-stage clipboard: full card deck + compact strip (supersedes REQ-005) | `done` | links: worktree `.worktrees/REQ-009/`, branch `ticket/REQ-009-clipboard-card-modes`; released as v0.7.0; patch v0.7.1
- [REQ-010-dev-pin-parity/ticket.md](./REQ-010-dev-pin-parity/ticket.md) — Refresh the local pin tuple to ags-platform v1.1.0 / contracts v0.12.0 | `done` | links: worktree `.worktrees/REQ-010/`, branch `ticket/REQ-010-dev-pin-parity`
- [REQ-011-icon-consumers/ticket.md](./REQ-011-icon-consumers/ticket.md) — Resolve the ui glyphs on the solid surface and declare icon usage | `done` | links: worktree `.worktrees/REQ-011/`, branch `ticket/REQ-011-icon-consumers`, tag `v0.7.5`
- [REQ-012-icon-consumer-manifest/ticket.md](./REQ-012-icon-consumer-manifest/ticket.md) — Adopt the consumer manifest: slot-bound ui icons and a YAML to JSON build bridge | `done` | links: worktree `.worktrees/REQ-012/`, branch `ticket/REQ-012-icon-consumer-manifest`, tag `v0.7.6`
- [REQ-013-runtime-consumer-manifest/ticket.md](./REQ-013-runtime-consumer-manifest/ticket.md) — Load the consumer manifest from the runtime projection with a bundled fallback | `done` | tag: `v0.7.7` | links: worktree `.worktrees/REQ-013/`, branch `ticket/REQ-013-runtime-consumer-manifest`

## Bugs

(none)

## Ops tasks

(none)

## Spikes

(none)

## Tasks

(none)

## Done (links only, newest last)

(none)
