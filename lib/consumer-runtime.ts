/**
 * The app-side runtime consumer-manifest selection (REQ-013; ags-platform
 * v1.9.1).
 *
 * `ags-platform/adapters/consumer-runtime` reads and validates the runtime
 * projection first (`<XDG_DATA_HOME>/dotfiles/icon-consumers/<id>.json`) and
 * falls back to the bundled manifest with an `issue`. It cannot know this
 * app's code registry, so this PURE wrapper adds the registry-name guard the
 * app owns: a runtime manifest that names a state/value/condition/action the
 * app does not register would half-render at startup, so it falls back to the
 * validated bundled copy and warns once.
 *
 * The loader already warns once when a present runtime file is invalid; this
 * module repeats the issue through the app's log sink so the startup line names
 * the app that fell back.
 *
 * PURE: no `gi://*`, no `ags/*`. The GLib read is the adapter's job; this
 * module only decides between two already-loaded manifests.
 */

import {
  lintConsumerNames,
  readConsumerManifest,
  type ConsumerRegistry,
} from "ags-platform/ports/consumer-manifest"
import type { RuntimeConsumerManifest } from "ags-platform/ports/consumer-runtime"

/** The issue the platform loader reports when no runtime projection exists. */
export const RUNTIME_MANIFEST_MISSING = "runtime manifest is missing"

/** A selection result with the app-side warning text, when one applies. */
export interface SelectedConsumerManifest extends RuntimeConsumerManifest {
  readonly warning?: string
}

function describeIssues(
  issues: readonly { readonly where: string; readonly message: string }[],
): string {
  return issues.map((issue) => `${issue.where}: ${issue.message}`).join("; ")
}

/**
 * Choose the manifest the app should use.
 *
 * A missing runtime file is NORMAL: the bundled copy is used silently. An
 * existing-but-invalid runtime file is already explained by the adapter, so it
 * is only re-emitted through `warn` here. A runtime manifest whose code names
 * fail the app registry is an app-visible contract break: it warns and falls
 * back to the bundled manifest.
 */
export function selectConsumerManifest(
  loaded: RuntimeConsumerManifest,
  bundled: unknown,
  registry: ConsumerRegistry,
  warn: (message: string) => void = console.warn,
): SelectedConsumerManifest {
  if (loaded.source !== "runtime") {
    if (loaded.issue === undefined || loaded.issue === RUNTIME_MANIFEST_MISSING) {
      return loaded
    }
    const warning = `consumer "${loaded.manifest.id}": ${loaded.issue}; using the bundled manifest`
    warn(warning)
    return { ...loaded, warning }
  }

  const issues = lintConsumerNames(loaded.manifest, registry)
  if (issues.length === 0) return loaded

  const warning =
    `consumer "${loaded.manifest.id}": runtime manifest names unregistered ` +
    `functions (${describeIssues(issues)}); using the bundled manifest`
  warn(warning)
  return {
    manifest: readConsumerManifest(bundled),
    source: "bundled",
    issue: warning,
    warning,
  }
}
