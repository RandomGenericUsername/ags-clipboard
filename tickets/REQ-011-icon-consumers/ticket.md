---
id: REQ-011
title: "Resolve the ui glyphs on the solid surface and declare icon usage"
kind: requirement
status: done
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

## Evidence

- `ui/ItemCard.tsx:5` imports `runtimeResolveVariant` from
  `ags-platform/adapters/icon-runtime`; `:60` is the only resolve,
  `runtimeResolveVariant("ui", "solid", variant)`. No `registryProvider.resolve(`
  remains in `ui/`, `lib/` or `app.tsx`.
- `ui/ItemCard.tsx:75` keeps the symbolic fallback,
  `FALLBACK_ICON[variant] ?? "text-x-generic-symbolic"`, which covers every
  variant `ui` does not carry.
- `icon-consumers.yaml:13-24` is the declaration (`version: 1`,
  `id: clipboard`, `surfaces: [solid]`, `groups: [ui]`, one category
  `Clipboard window`, `context: window`, explicit `surface: solid`).
- `tests/icon-consumers.test.mjs` reads that file through
  `readIconConsumerDeclaration(…, "clipboard")`, asserts
  `id === app.manifest.json.app`, that the declared surfaces equal the
  category-union surfaces (`solid`), and that the source calls
  `runtimeResolveVariant("ui", "solid", variant)` with no
  `registryProvider.resolve(`.
- `Makefile:9` `AGS_PLATFORM_VERSION := v1.8.1`; `Makefile:80-81` runs the new
  test; `.github/workflows/ci.yml:38-39,50` checks out and asserts `v1.8.1`;
  `tests/app-contract.test.mjs:309-312` asserts `v1.8.1`.
- `Makefile:121` re-links the platform shortcut after `deps`; without it a fresh
  worktree's first `make gates` failed at `typecheck` (`platform link missing`)
  because `npm install --no-save` prunes the extraneous symlink.
- `make gates` with `CONTRACTS_ROOT=/home/inumaki/Development/dotfiles/contracts`
  → exit 0:
  - `make test` — 31/31 pass (new `icon-consumers` suite: 2/2);
  - `make conformance` — 44/44 pass;
  - `make drift` — `all checks passed`;
  - `make bundle` — `build/ags-clipboard.js` 1466152 bytes;
  - `make typecheck` — 0 errors in the `ags-clipboard` tree, 27 tolerated
    `/usr/share/ags/js` errors, 0 platform errors.
- Platform checkout: the pinned `v1.8.1` tag content
  (`69b4c6e175d2b89a51665200efec868b7bc7851e`). The corpus group `ui` serves
  `solid` and carries `search`, `text`, `image`, `link`, `code`, `color`,
  `emoji` only.

Verify:

```sh
cd .worktrees/REQ-011
rg -n 'registryProvider|runtimeResolveVariant' ui/ItemCard.tsx
make gates CONTRACTS_ROOT=/home/inumaki/Development/dotfiles/contracts
```

## Commits

| Commit | Subject |
| --- | --- |
| `8475ada` | `docs(REQ-011): file the icon-consumer surface migration ticket` |
| `8010983` | `fix(REQ-011): resolve ui glyphs on solid and declare icon usage` |
| this closeout commit | `docs(REQ-011): record the icon-consumer migration evidence` |

## Deviations / notes

- `make typecheck` gained the same post-`deps` platform re-link the sibling
  `ags-notifications` Makefile already carries. It is a gate-ordering fix, not a
  weakened gate: the `platform link missing` assertion still runs after it.
- Deliberately NOT fixed here (dangling variant names, all covered by
  `FALLBACK_ICON`): `pin` (`ui/ItemCard.tsx:175,194`,
  `ui/ClipboardWindow.tsx:432,1154`), `settings`
  (`ui/ClipboardWindow.tsx:343,563`), `copy` (`ui/ClipboardWindow.tsx:431,1153`),
  `trash` (`ui/ClipboardWindow.tsx:433,435,1155,1365`), `external`
  (`ui/ClipboardWindow.tsx:434,1156`), `play`/`pause`
  (`ui/ClipboardWindow.tsx:1362`), `down` (`ui/ClipboardWindow.tsx:469`, the
  pinned-view Back button). `open` is a `FALLBACK_ICON` key with no caller. Each
  resolves `runtimeResolveVariant("ui", "solid", <name>)` → `null` → the stock
  symbolic name from `FALLBACK_ICON`. Corpus/product decision pending.
- Every `ItemKind` (`text`, `image`, `link`, `code`, `color`, `emoji`) IS a `ui`
  variant, so card-kind glyphs resolve as files.
- Corpus existence (`lintIconConsumers` against `icons.json`) is a provision-time
  check, not this repo's; the gate asserts the declaration is self-consistent.


## Status

Complete on `ticket/REQ-011-icon-consumers`; worktree `.worktrees/REQ-011/`,
base `8448b2e` (main, `v0.7.4`). Tagged annotated patch release `v0.7.5`,
merged fast-forward to `main`; `main` and the tag are pushed. Only this
repository was modified.
