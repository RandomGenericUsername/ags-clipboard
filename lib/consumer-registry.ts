/**
 * The clipboard consumer-registry: the ONE code seam the manifest names
 * (doc 118 §4.3).
 *
 * `icon-consumer.yaml` names state/value/condition/action FUNCTIONS; this
 * module registers them by name. `scripts/gen-icon-consumer.mjs` writes the
 * keys to `consumer-registry.json`, and the tests run the platform's
 * `lintConsumerNames` over the manifest + registry — a typo is a test failure,
 * not a blank glyph.
 *
 * PURE: no GTK, no AGS, no I/O. `kindKey` is the dynamic slot's state
 * function; the other three buckets stay empty until an element needs them.
 */

import type { ItemKind } from "./clipboard-types.ts"

/** A registered state function: snapshot -> an icon state key/variant. */
export type StateFn = (state: unknown) => string

/** The item kinds the `ui` corpus group draws (its variant names). */
const KIND_VARIANTS: readonly ItemKind[] = ["text", "image", "link", "code", "color", "emoji"]

/**
 * Map an item kind to the `ui` variant. The corpus carries exactly these six
 * names; an unknown/missing kind keeps the historical text fallback instead of
 * resolving to a blank.
 */
export function kindKey(value: unknown): string {
  return typeof value === "string" && (KIND_VARIANTS as readonly string[]).includes(value)
    ? value
    : "text"
}

/** The state functions the manifest's `state` fields name. */
export const STATE_FNS: Readonly<Record<string, StateFn>> = Object.freeze({ kindKey })

/**
 * The open-state flags a panel trigger/visibility reads. The platform treats
 * `trigger.open` as a registered state, so they live in the states bucket.
 */
export const OPEN_FLAGS = Object.freeze(["clipboardOpen"] as const)

/** The value functions the manifest's `value` fields name. */
export const VALUE_FNS: Readonly<Record<string, (state: unknown) => string | number | boolean>> =
  Object.freeze({})

/** The condition functions the manifest's `visibleWhen` fields name. */
export const CONDITION_FNS: Readonly<Record<string, (state: unknown) => boolean>> =
  Object.freeze({})

/** The action handlers the manifest's `action` fields name. */
export const ACTION_FNS: Readonly<Record<string, () => void>> = Object.freeze({})

/** Resolve a registered state function by manifest name. Throws on a typo. */
export function stateFn(name: string): StateFn {
  const fn = STATE_FNS[name]
  if (fn === undefined) throw new Error(`no registered state function "${name}"`)
  return fn
}
