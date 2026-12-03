/**
 * The app's manifest binding (doc 118 §4; REQ-149; ags-platform v1.9.1).
 *
 * The AUTHORED source is `icon-consumer.yaml`; the build generates
 * `icon-consumer.json` from it (`make consumer`) and the app imports that JSON
 * — no YAML parser, no second reader. The platform's runtime loader reads the
 * live projection provisioning/the bench write under `XDG_DATA_HOME` and falls
 * back to that bundled JSON; the app then guards the loaded manifest's code
 * names against its registry before using it.
 *
 * A SHAPE error in the BUNDLED file is a build bug: it throws at module load
 * instead of half-rendering the overlay. A bad runtime projection degrades to
 * the bundled manifest with one warning, and the runtime icon chain keeps the
 * existing symbolic fallback for a missing artifact or a bare desktop.
 */

import { loadRuntimeConsumerManifest } from "ags-platform/adapters/consumer-runtime"
import { readConsumerRegistry } from "ags-platform/ports/consumer-manifest"
import manifestData from "../icon-consumer.json"
import registryData from "../consumer-registry.json"
import { selectConsumerManifest } from "./consumer-runtime"

/** The build-time code registry this build ships. */
export const CONSUMER_REGISTRY = readConsumerRegistry(registryData)

/**
 * The runtime projection when provisioning/the bench wrote one, else the
 * bundled manifest. A runtime manifest that names code this app does not
 * register falls back to the bundled copy (see `selectConsumerManifest`).
 */
export const CONSUMER_MANIFEST = selectConsumerManifest(
  loadRuntimeConsumerManifest("clipboard", manifestData),
  manifestData,
  CONSUMER_REGISTRY,
).manifest
