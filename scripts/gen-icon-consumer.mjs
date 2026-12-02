#!/usr/bin/env node
// ---------------------------------------------------------------------------
// Generate (or check) the clipboard consumer artifacts from the authored
// manifest (doc 118 §4; REQ-149).
//
//   node scripts/gen-icon-consumer.mjs          # write both files
//   node scripts/gen-icon-consumer.mjs --check  # fail when either drifts
//
// Inputs:
//   icon-consumer.yaml            the AUTHORED manifest (doc 118 §4)
//   lib/consumer-registry.ts      the code seam (state/value/condition/action)
//   node_modules/ags-platform/icons.json
//                                 the pinned corpus projection (build-time lint)
//
// Outputs:
//   icon-consumer.json            the app's import (JSON, no YAML dependency)
//   consumer-registry.json        the build-time code registry (doc 118 §4.3)
//
// THE YAML → JSON BRIDGE. The app must not ship a YAML parser, so the authored
// YAML is converted at build with the host's `python3` + PyYAML (verified by
// `make consumer`). `--check` regenerates in memory and compares, so a hand
// edit of the JSON (or a stale registry) fails the gate.
//
// The runtime icon source is still the LIVE manifest; the bundled projection is
// used here only to lint corpus facts at build time (doc 118 §6, engine side).
// ---------------------------------------------------------------------------

import { execFileSync } from "node:child_process"
import { registerHooks } from "node:module"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const HAS_EXTENSION = /\.[cm]?[jt]sx?$/

registerHooks({
  resolve(specifier, context, nextResolve) {
    if ((specifier.startsWith("./") || specifier.startsWith("../")) && !HAS_EXTENSION.test(specifier)) {
      try {
        const result = nextResolve(`${specifier}.ts`, context)
        if (result.url.startsWith("file:")) {
          const path = fileURLToPath(result.url)
          if (existsSync(path)) return result
        }
      } catch {
        // fall through to the default resolver
      }
    }
    return nextResolve(specifier, context)
  },
})

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const load = (relativePath) => import(pathToFileURL(join(ROOT, relativePath)).href)

/** Convert the authored YAML to JSON with the host python (no npm YAML dep). */
function yamlToJson(path) {
  const script = [
    "import json, sys, yaml",
    "data = yaml.safe_load(open(sys.argv[1], 'r', encoding='utf-8'))",
    "sys.stdout.write(json.dumps(data, indent=2, ensure_ascii=False) + '\\n')",
  ].join("\n")
  try {
    return execFileSync("python3", ["-c", script, path], {
      encoding: "utf8",
      maxBuffer: 8 * 1024 * 1024,
    })
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)
    console.error(`FAIL: cannot convert ${relative(ROOT, path)} with python3+PyYAML: ${reason}`)
    process.exit(1)
  }
}

const { readConsumerManifest, readConsumerRegistry, lintConsumerManifest, lintConsumerNames } =
  await import("ags-platform/ports/consumer-manifest")
const { readIconGroup } = await import("ags-platform/ports/icon-manifest")
const { STATE_FNS, OPEN_FLAGS, VALUE_FNS, CONDITION_FNS, ACTION_FNS } = await load(
  "lib/consumer-registry.ts",
)

const yamlPath = join(ROOT, "icon-consumer.yaml")
const manifestText = yamlToJson(yamlPath)

let manifestData
try {
  manifestData = JSON.parse(manifestText)
} catch (error) {
  console.error(`FAIL: the YAML conversion emitted invalid JSON: ${String(error)}`)
  process.exit(1)
}

// Shape validation is the platform contract (the same reader the app runs).
let manifest
try {
  manifest = readConsumerManifest(manifestData)
} catch (error) {
  console.error(`FAIL: icon-consumer.yaml is not a valid consumer manifest: ${String(error)}`)
  process.exit(1)
}

// Corpus lint against the pinned projection: a group/surface/variant the
// corpus does not declare fails the build, not a paint.
const platformIcons = join(ROOT, "node_modules", "ags-platform", "icons.json")
if (!existsSync(platformIcons)) {
  console.error(
    `FAIL: cannot lint the corpus: ${relative(ROOT, platformIcons)} is missing (run make platform-dev)`,
  )
  process.exit(1)
}
const artifact = JSON.parse(readFileSync(platformIcons, "utf8"))
const corpus = {}
const declared = new Set()
for (const slot of manifest.slots) declared.add(slot.group)
for (const panel of manifest.panels) {
  for (const element of panel.elements) {
    const group = element.group
    if (typeof group === "string") declared.add(group)
    if (element.kind === "disclosure") {
      for (const child of element.elements) {
        if (typeof child.group === "string") declared.add(child.group)
      }
    }
  }
}
for (const name of declared) {
  if (artifact[name] !== undefined) corpus[name] = readIconGroup(artifact[name], name)
}
const corpusIssues = lintConsumerManifest(manifest, corpus)
if (corpusIssues.length > 0) {
  console.error("FAIL: icon-consumer.yaml does not match the corpus:")
  for (const issue of corpusIssues) console.error(`  ${issue.where}: ${issue.message}`)
  process.exit(1)
}

// The registry artifact, from the code maps (sorted, deterministic).
const sorted = (values) => [...new Set(values)].sort()
const registryData = {
  states: sorted([...Object.keys(STATE_FNS), ...OPEN_FLAGS]),
  values: sorted(Object.keys(VALUE_FNS)),
  conditions: sorted(Object.keys(CONDITION_FNS)),
  actions: sorted(Object.keys(ACTION_FNS)),
}
let registry
try {
  registry = readConsumerRegistry(registryData)
} catch (error) {
  console.error(`FAIL: the derived consumer registry is invalid: ${String(error)}`)
  process.exit(1)
}

const nameIssues = lintConsumerNames(manifest, registry)
if (nameIssues.length > 0) {
  console.error("FAIL: icon-consumer.yaml names code the registry does not declare:")
  for (const issue of nameIssues) console.error(`  ${issue.where}: ${issue.message}`)
  process.exit(1)
}

const outputs = [
  { path: join(ROOT, "icon-consumer.json"), text: manifestText },
  { path: join(ROOT, "consumer-registry.json"), text: `${JSON.stringify(registryData, null, 2)}\n` },
]

const check = process.argv.includes("--check")
let drifted = false
for (const output of outputs) {
  const current = existsSync(output.path) ? readFileSync(output.path, "utf8") : ""
  if (check) {
    if (current !== output.text) {
      drifted = true
      console.error(`drift: ${relative(ROOT, output.path)} is stale; run node scripts/gen-icon-consumer.mjs`)
    }
  } else {
    writeFileSync(output.path, output.text)
    console.log(`wrote ${relative(ROOT, output.path)}`)
  }
}

if (check) {
  if (drifted) {
    console.error("FAIL: consumer artifacts are stale")
    process.exit(1)
  }
  console.log(
    `ok: consumer artifacts are current (${manifest.slots.length} slots, ${manifest.panels.length} panels, ${registry.states.length} states)`,
  )
}
