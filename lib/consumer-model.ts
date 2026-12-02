/**
 * The manifest model: slot lookup, PURE (doc 118 §4; REQ-149).
 *
 * The app loads `icon-consumer.json` (built from the authored
 * `icon-consumer.yaml`) and hands the parsed `ConsumerManifest` here. Keeping
 * the reads in pure functions means the app tests resolve the SAME slots the
 * live cards do, with no GLib/AGS import.
 *
 * A slot is the ONLY place an icon is bound. Every helper returns the slot's
 * `group`/`surface` paired with the slot's declared `variant` (or the state
 * function the manifest names); call sites never repeat a group or surface.
 */

import {
  iconByStateKey,
  iconByVariant,
  type IconRef,
  type IconSurface,
} from "ags-platform/ports/icon-source"
import type {
  ConsumerManifest,
  ConsumerSlot,
} from "ags-platform/ports/consumer-manifest"
import { stateFn } from "./consumer-registry.ts"

/** The default glyph size when a slot does not declare one. */
export const DEFAULT_SLOT_SIZE = 18

/** Resolve a rendered artifact for one (group, surface, variant) address. */
export type SlotResolver = (
  group: string,
  surface: IconSurface,
  variant: string,
) => string | null

/** A manifest slot by id. Throws on an unknown id (a manifest/app bug). */
export function manifestSlot(manifest: ConsumerManifest, id: string): ConsumerSlot {
  const slot = manifest.slots.find((entry) => entry.id === id)
  if (slot === undefined) throw new Error(`no manifest slot "${id}"`)
  return slot
}

/** The `IconRef` for a slot. Group and surface come from the MANIFEST. */
export function slotIcon<S>(slot: ConsumerSlot, stateKey?: (state: S) => string): IconRef<S> {
  if (slot.variant !== undefined) {
    return iconByVariant(slot.group, slot.surface, () => slot.variant as string)
  }
  if (stateKey === undefined) {
    throw new Error(`manifest slot "${slot.id}" is a state slot and needs its state function`)
  }
  return iconByStateKey(slot.group, slot.surface, stateKey)
}

/** The true render size of a slot's glyph. */
export function slotSize(slot: ConsumerSlot): number {
  return slot.size ?? DEFAULT_SLOT_SIZE
}

/** A slot's render size by id. */
export function resolveSlotSize(manifest: ConsumerManifest, id: string): number {
  return slotSize(manifestSlot(manifest, id))
}

/** A literal-variant slot's rendered path. */
export function resolveSlotVariant(
  manifest: ConsumerManifest,
  id: string,
  resolve: SlotResolver,
): string | null {
  const slot = manifestSlot(manifest, id)
  if (slot.variant === undefined) {
    throw new Error(`manifest slot "${id}" is a state slot; use resolveSlotState`)
  }
  return resolve(slot.group, slot.surface, slot.variant)
}

/** A state slot's rendered path for a live state snapshot. */
export function resolveSlotState<S>(
  manifest: ConsumerManifest,
  id: string,
  state: S,
  resolve: SlotResolver,
): string | null {
  const slot = manifestSlot(manifest, id)
  if (slot.state === undefined) {
    throw new Error(`manifest slot "${id}" is a variant slot; use resolveSlotVariant`)
  }
  return resolve(slot.group, slot.surface, stateFn(slot.state)(state))
}

/**
 * A slot's group/surface with a caller-supplied variant name. Used for glyph
 * names the manifest does not bind as their own slot: the address still comes
 * from ONE declared slot, so the call site never names a group or surface.
 */
export function resolveSlotVariantName(
  manifest: ConsumerManifest,
  id: string,
  variant: string,
  resolve: SlotResolver,
): string | null {
  const slot = manifestSlot(manifest, id)
  return resolve(slot.group, slot.surface, variant)
}
