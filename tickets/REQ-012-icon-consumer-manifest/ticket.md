---
id: REQ-012
title: "Adopt the consumer manifest: slot-bound ui icons and a YAML to JSON build bridge"
kind: requirement
status: done
lane: direct
links:
  openspec: none
  bmad: none
worktree: .worktrees/REQ-012/
branch: ticket/REQ-012-icon-consumer-manifest
---

# Adopt the consumer manifest: slot-bound ui icons and a YAML to JSON build bridge

## Requirement

Doc 118 §4 replaces the retired `icon-consumers.yaml` declaration with ONE
authored `icon-consumer.yaml` that owns the window slots (group + surface +
state|variant), the panel and the names of code functions. The app must resolve
icons through a slot lookup, not hardcoded group/surface strings.

1. Add `icon-consumer.yaml` (version 1, `id: clipboard`): panel
   `clipboard-window`, slots `clipboard-kinds` (`ui`, `solid`, state `kindKey`)
   and `clipboard-search` (`ui`, `solid`, `variant: search`). `kindKey` maps an
   item kind to the `ui` variant (text/image/link/code/color/emoji) and is
   registered.
2. Add `consumer-registry.json` (states/values/conditions/actions; empty arrays
   where unused) and the build bridge `make consumer` / `make consumer-check`:
   python3 + PyYAML converts the YAML to `icon-consumer.json`, the platform
   readers validate shape/names/corpus, and `--check` fails on drift.
3. `ui/ItemCard.tsx` imports the JSON and resolves kind/search/generic glyphs
   through the slot lookup; the symbolic fallback stays.
4. Bump `AGS_PLATFORM_VERSION` (Makefile + CI) to `v1.9.0` and add tests for the
   manifest, registry, `kindKey` and slot lookup.
5. Delete the legacy `icon-consumers.yaml`.

## Acceptance

- [ ] `make consumer` writes `icon-consumer.json` + `consumer-registry.json`;
      `make consumer-check` passes and fails on a hand edit.
- [ ] `tests/icon-consumers.test.mjs` validates shape, corpus, names, `kindKey`
      and slot lookup; `make test` passes.
- [ ] The card code no longer names the group or surface.
- [ ] The Makefile, CI workflow and app-contract assertions pin `v1.9.0`.
- [ ] `make gates` passes.
- [ ] Tagged, merged fast-forward to `main` and pushed.

## Done-when

`make gates` passes on `ticket/REQ-012-icon-consumer-manifest`, the branch is
merged fast-forward to `main`, and an annotated patch release is tagged and
pushed.

## Evidence

- `icon-consumer.yaml:17-27` is the authored manifest: slot
  `clipboard-kinds` (`ui`, `solid`, state `kindKey`, size 18), slot
  `clipboard-search` (`ui`, `solid`, literal `search`) and panel
  `clipboard-window` triggered by `clipboardOpen`.
- `make consumer` converts the YAML with `python3` + PyYAML, validates
  `readConsumerManifest` / `lintConsumerManifest` / `readConsumerRegistry` /
  `lintConsumerNames` and wrote `icon-consumer.json` + `consumer-registry.json`
  (states `[clipboardOpen, kindKey]`; values/conditions/actions empty).
  `make consumer-check` prints
  `ok: consumer artifacts are current (2 slots, 1 panels, 2 states)`; appending
  one byte to `icon-consumer.json` makes it exit 2 with
  `FAIL: consumer artifacts are stale`.
- `lib/consumer-registry.ts:28-35` defines and registers `kindKey` (maps
  text/image/link/code/color/emoji; unknown → text). `lib/consumer-model.ts:78-90`
  resolves a state slot by calling the registered function and taking
  `(group, surface)` from the manifest; `:65-75` resolves the literal search
  slot; `:96-104` reuses a slot's address for generic `ui` glyphs.
- `ui/ItemCard.tsx:92-94` resolves item kinds through `clipboard-kinds`;
  `:105-110` sends `search` through `clipboard-search` and generic glyphs
  through the kind slot's address. `:191` asks for `kindIcon(item.kind)`. No
  call site names `"ui"`/`"solid"`. The symbolic fallback stays
  (`FALLBACK_ICON[variant] ?? "text-x-generic-symbolic"`).
- `tests/icon-consumers.test.mjs` validates the shipped JSON with the platform
  readers, lints the corpus against
  `node_modules/ags-platform/icons.json`, asserts `kindKey` maps every kind to a
  `ui` variant, and proves the slot lookup records `(ui, solid, image)` and
  `(ui, solid, search)`.
- `Makefile:11` `AGS_PLATFORM_VERSION := v1.9.0`; `:106` puts
  `consumer-check` in `ci`; `:113-128` are the bridge targets.
  `.github/workflows/ci.yml:38-39` checks out `v1.9.0` and `:49` installs
  PyYAML; `tests/app-contract.test.mjs` asserts `v1.9.0`.
- `make gates` → exit 0:
  - `make test` — 36/36 pass (consumer suite 7/7);
  - `make conformance` — 44/44 pass;
  - `make drift` — `all checks passed`;
  - `make consumer-check` — current (2 slots, 1 panel, 2 states);
  - `make bundle` — `build/ags-clipboard.js` 1603256 bytes;
  - `make typecheck` — 0 errors in the tree, 27 tolerated runtime errors,
    0 platform errors.
- Annotated tag `v0.7.6` = `8e76595e23d6c106c428d732d9d2836cd01e4299`,
  merged fast-forward to `main` and pushed.

Verify:

```sh
cd .worktrees/REQ-012
make consumer-check
make gates CONTRACTS_ROOT=/home/inumaki/Development/dotfiles/contracts
```

## Commits

| Commit | Subject |
| --- | --- |
| `254c4b1` | `docs(REQ-012): file the consumer-manifest migration ticket` |
| `1258913` | `docs(REQ-012): document the v1.9.0 consumer manifest and build bridge` |
| `8e76595` | `feat(REQ-012): adopt the consumer manifest and slot-bound ui icons` |
| this closeout commit | `docs(REQ-012): record the consumer-manifest evidence` |

## Deviations / notes

- The manifest declares only the two slots the requirement names. Generic `ui`
  glyphs the manifest does not bind as their own slot (`pin`, `settings`, …)
  reuse `clipboard-kinds`'s `ui`/`solid` address through
  `resolveSlotVariantName`, so the call site still names no group or surface.
- Corpus existence is linted at build time against the platform's pinned
  projection; the app still reads the LIVE runtime manifest at run time.
- `kindKey` accepts an unknown value and keeps the historical `text` fallback
  instead of blanking.

## Status

Complete on `ticket/REQ-012-icon-consumer-manifest`; worktree
`.worktrees/REQ-012/`, base `2d30113` (main, `v0.7.5`). Tagged annotated patch
release `v0.7.6`.
