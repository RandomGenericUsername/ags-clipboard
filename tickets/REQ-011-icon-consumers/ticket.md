---
id: REQ-011
title: "Resolve the ui glyphs on the solid surface and declare icon usage"
kind: requirement
status: in-progress
lane: direct
links:
  openspec: none
  bmad: none
worktree: .worktrees/REQ-011/
branch: ticket/REQ-011-icon-consumers
---

# Resolve the ui glyphs on the solid surface and declare icon usage

## Requirement

Platform v1.8.1 made icon resolution surface-aware: the provider signature is
`(group, surface, variant)`, and the pre-surface two-argument call this app
still made (`registryProvider.resolve("ui", variant)`) answers `null`, so every
themed `ui-*` glyph silently fell back to its stock symbolic name.

1. `uiIcon` resolves through
   `runtimeResolveVariant("ui", "solid", variant)` — the corpus declares
   `ui.surface: solid`. The symbolic fallback stays, including for the variant
   names `ui` does not carry (`pin`, `settings`, `copy`, `trash`, `external`,
   `play`, `pause`, `down`).
2. `icon-consumers.yaml` at the repo root declares this app's icon usage for the
   platform consumer contract: `id: clipboard`, `solid`, group `ui`, painted in
   the window.
3. A test reads the file with `readIconConsumerDeclaration` and asserts its
   shape and self-consistency (id equals the manifest's `app`, declared
   surfaces equal the category-union surfaces). Corpus existence stays a
   provision-time check.
4. `AGS_PLATFORM_VERSION` (and every other surface that pins it) is `v1.8.1`.
5. No two-argument resolve survives anywhere in the tree.

## Acceptance

- [ ] `ui/ItemCard.tsx`'s `uiIcon` calls `runtimeResolveVariant("ui", "solid",
      variant)` and keeps the `FALLBACK_ICON` symbolic fallback.
- [ ] `icon-consumers.yaml` declares `clipboard`, `solid` and `ui` with one
      truthful window category.
- [ ] `tests/icon-consumers.test.mjs` passes and is part of `make test`.
- [ ] The Makefile, CI workflow and app-contract assertions pin `v1.8.1`.
- [ ] `make gates` passes (fresh worktree, no gate-ordering failure).
- [ ] Tagged, merged fast-forward to `main` and pushed.

## Done-when

`make gates` passes on `ticket/REQ-011-icon-consumers`, the branch is merged
fast-forward to `main`, and an annotated patch release is tagged and pushed.
