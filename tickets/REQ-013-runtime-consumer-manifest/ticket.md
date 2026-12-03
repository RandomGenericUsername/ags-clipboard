---
id: REQ-013
title: "Load the clipboard consumer manifest from the runtime projection with a bundled fallback"
kind: requirement
status: done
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

- [x] `lib/consumer.ts` calls
      `loadRuntimeConsumerManifest("clipboard", bundled)` and uses the
      returned `manifest` everywhere.
- [x] An invalid runtime projection logs its `issue` once and falls back.
- [x] A runtime projection naming an unregistered state/value/condition/action
      falls back to the bundled manifest with a warning (`lintConsumerNames`).
- [x] Startup stays non-fatal; the cards still resolve their slots.
- [x] Tests cover runtime-preferred, missing, invalid and registry-mismatch.
- [x] `AGS_PLATFORM_VERSION := v1.9.1` in the Makefile and CI.
- [x] `make gates` passes; annotated `v0.7.7` tagged, merged and pushed.

## Done-when

`make gates` passes on `ticket/REQ-013-runtime-consumer-manifest`, the branch is
merged fast-forward to `main`, and an annotated patch release is tagged and
pushed.

## Evidence

- `lib/consumer.ts:17,31-35` imports `loadRuntimeConsumerManifest` from
  `ags-platform/adapters/consumer-runtime` and exports
  `CONSUMER_MANIFEST = selectConsumerManifest(loadRuntimeConsumerManifest(
  "clipboard", manifestData), manifestData, CONSUMER_REGISTRY).manifest`;
  `ui/ItemCard.tsx` resolves its window slots from that manifest.
- `lib/consumer-runtime.ts:51-80` is the PURE selector: it returns the runtime
  manifest when `lintConsumerNames` is clean, and otherwise warns once and
  returns `readConsumerManifest(bundled)` with the registry issue. A missing
  runtime file (`RUNTIME_MANIFEST_MISSING`, `:29`) is silent; an invalid one is
  re-emitted through the app sink (the adapter warns once too).
- `tests/consumer-runtime.test.mjs` covers runtime-preferred, missing →
  bundled, invalid → bundled with a warning, unregistered names → bundled with
  a warning, and slot resolution from the selected manifest.
- `Makefile:12` `AGS_PLATFORM_VERSION := v1.9.1`; `.github/workflows/ci.yml:38`
  checks out `v1.9.1` and `:53` asserts it; `tests/app-contract.test.mjs:309`
  pins the same.
- `make gates` → exit 0:
  - `make test` — 41/41;
  - `make conformance` — 44/44;
  - `make drift` — `all checks passed`;
  - `make consumer-check` — current (2 slots, 1 panel, 2 states);
  - `make bundle` — `build/ags-clipboard.js` 1638604 bytes;
  - `make typecheck` — 0 errors in the ags-clipboard tree (27 tolerated).
- Annotated tag `v0.7.7` = `eec1aca65f97dd51ded1b478109faf0bab91c4d4`,
  merged fast-forward to `main` and pushed.

## Commits

| Commit | Subject |
| --- | --- |
| `89a1a0d` | `docs(REQ-013): file the runtime consumer-manifest ticket` |
| `eec1aca` | `feat(REQ-013): load the consumer manifest from the runtime projection` |

## Deviations

- The app and the platform adapter both log the invalid-runtime fallback (one
  line each, once per process); the adapter owns the file/path detail, the app
  line repeats the `issue` through its own sink.
- The bundled manifest is validated only when it is actually used (the platform
  loader's behavior), so a valid runtime projection does not read it.
