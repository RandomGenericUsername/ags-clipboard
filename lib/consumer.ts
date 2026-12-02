/**
 * The app's manifest binding (doc 118 §4; REQ-149).
 *
 * The AUTHORED source is `icon-consumer.yaml`; the build generates
 * `icon-consumer.json` from it (`make consumer`) and the app imports that JSON
 * — no YAML parser, no second reader. The platform validates the shape
 * (`readConsumerManifest`), and the tests lint the corpus facts against the
 * pinned projection and every code name against `consumer-registry.json`
 * (`lintConsumerManifest`, `lintConsumerNames`).
 *
 * A SHAPE error is a build bug: the bundled file is gated, so it throws at
 * module load instead of half-rendering the overlay. The runtime icon chain
 * keeps the existing symbolic fallback for a missing artifact or a bare desktop.
 */

import {
  readConsumerManifest,
  readConsumerRegistry,
} from "ags-platform/ports/consumer-manifest"
import manifestData from "../icon-consumer.json"
import registryData from "../consumer-registry.json"

/** The validated manifest this build ships. */
export const CONSUMER_MANIFEST = readConsumerManifest(manifestData)

/** The build-time code registry this build ships. */
export const CONSUMER_REGISTRY = readConsumerRegistry(registryData)
