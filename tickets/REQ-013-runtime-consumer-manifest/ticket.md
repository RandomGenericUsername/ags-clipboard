---
id: REQ-013
title: "Load the clipboard consumer manifest from the runtime projection with a bundled fallback"
kind: requirement
status: in-progress
lane: direct
links:
  openspec: none
  bmad: none
worktree: .worktrees/REQ-013/
branch: ticket/REQ-013-runtime-consumer-manifest
---

# Load the clipboard consumer manifest from the runtime projection with a bundled fallback

## Requirement

`ags-platform v1.9.1` adds `loadRuntimeConsumerManifest(id, bundled)`: the app
reads the projection provisioning/the bench write at
`<XDG_DATA_HOME>/dotfiles/icon-consumers/<id>.json` first and falls back to the
bundled `icon-consumer.json`. Clipboard must use that loader, guard the loaded
manifest's code names against its registry, and still resolve the window slots.

## Acceptance

- [ ] `lib/consumer.ts` calls
      `loadRuntimeConsumerManifest("clipboard", bundled)` and uses the
      returned `manifest` everywhere.
- [ ] An invalid runtime projection logs its `issue` once and falls back.
- [ ] A runtime projection naming an unregistered state/value/condition/action
      falls back to the bundled manifest with a warning (`lintConsumerNames`).
- [ ] Startup stays non-fatal; the cards still resolve their slots.
- [ ] Tests cover runtime-preferred, missing, invalid and registry-mismatch.
- [ ] `AGS_PLATFORM_VERSION := v1.9.1` in the Makefile and CI.
- [ ] `make gates` passes; annotated `v0.7.7` tagged, merged and pushed.

## Done-when

`make gates` passes on `ticket/REQ-013-runtime-consumer-manifest`, the branch is
merged fast-forward to `main`, and an annotated patch release is tagged and
pushed.
