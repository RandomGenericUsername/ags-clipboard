// ---------------------------------------------------------------------------
// The consumer-manifest gate (dotfiles-v3 doc 118 §4/§6; platform v1.9.0).
//
// `icon-consumer.yaml` is the ONE authored source: it owns the clipboard
// window's slots (group + surface + state|variant) and the code names the app
// registers. The build generates `icon-consumer.json` from it (`make
// consumer`); these tests validate the SHIPPED JSON with the platform readers,
// lint the corpus facts against the pinned projection and prove the app
// resolves through the slot lookup instead of hardcoded group/surface strings.
//
// `make consumer-check` is the regen-equals drift gate; this suite is the
// semantic gate.
//
// Run from the repo root:  make test
// ---------------------------------------------------------------------------

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  lintConsumerManifest,
  lintConsumerNames,
  readConsumerManifest,
  readConsumerRegistry,
} from "ags-platform/ports/consumer-manifest";
import { readIconGroup } from "ags-platform/ports/icon-manifest";
import {
  resolveSlotSize,
  resolveSlotState,
  resolveSlotVariant,
} from "../lib/consumer-model.ts";
import { kindKey } from "../lib/consumer-registry.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function read(...parts) {
  return readFileSync(resolve(ROOT, ...parts), "utf8");
}

function readJson(...parts) {
  return JSON.parse(read(...parts));
}

const MANIFEST = readConsumerManifest(readJson("icon-consumer.json"));
const REGISTRY = readConsumerRegistry(readJson("consumer-registry.json"));

/** The pinned corpus projection the platform ships for build-time lint. */
function corpus() {
  const path = resolve(ROOT, "node_modules", "ags-platform", "icons.json");
  assert.ok(existsSync(path), "run make platform-dev so the pinned corpus is linked");
  const artifact = JSON.parse(readFileSync(path, "utf8"));
  const groups = {};
  const declared = new Set(MANIFEST.slots.map((slot) => slot.group));
  for (const name of declared) {
    if (artifact[name] !== undefined) groups[name] = readIconGroup(artifact[name], name);
  }
  return groups;
}

test("icon-consumer.json is the clipboard manifest, version 1", () => {
  const app = readJson("app.manifest.json");
  assert.equal(MANIFEST.version, 1);
  assert.equal(MANIFEST.id, app.app, "the consumer id is the app id the composition installs");
  assert.deepEqual(
    MANIFEST.slots.map((slot) => slot.id),
    ["clipboard-kinds", "clipboard-search"],
  );
  assert.deepEqual(
    MANIFEST.panels.map((panel) => panel.id),
    ["clipboard-window"],
  );
});

test("every slot binds a real corpus group and surface", () => {
  assert.deepEqual(lintConsumerManifest(MANIFEST, corpus()), []);
  const kinds = MANIFEST.slots.find((slot) => slot.id === "clipboard-kinds");
  const search = MANIFEST.slots.find((slot) => slot.id === "clipboard-search");
  assert.deepEqual(kinds, {
    id: "clipboard-kinds",
    group: "ui",
    surface: "solid",
    state: "kindKey",
    size: 18,
  });
  assert.deepEqual(search, {
    id: "clipboard-search",
    group: "ui",
    surface: "solid",
    variant: "search",
    size: 18,
  });
});

test("every code name the manifest uses is registered", () => {
  assert.deepEqual(lintConsumerNames(MANIFEST, REGISTRY), []);
  assert.deepEqual(Object.keys(REGISTRY).sort(), ["actions", "conditions", "states", "values"]);
  const states = new Set(REGISTRY.states);
  for (const panel of MANIFEST.panels) {
    assert.ok(states.has(panel.trigger.open), `${panel.id} trigger ${panel.trigger.open}`);
  }
  assert.ok(states.has("kindKey"), "the dynamic slot's state function is registered");
  assert.deepEqual(REGISTRY.values, []);
  assert.deepEqual(REGISTRY.conditions, []);
  assert.deepEqual(REGISTRY.actions, []);
});

test("kindKey maps every item kind to a ui variant the corpus draws", () => {
  const group = corpus().ui;
  const variants = new Set(group.variants.map((variant) => variant.name));
  for (const kind of ["text", "image", "link", "code", "color", "emoji"]) {
    assert.equal(kindKey(kind), kind);
    assert.ok(variants.has(kindKey(kind)), `ui draws ${kind}`);
  }
  assert.equal(kindKey("unknown"), "text", "an unknown kind keeps the text fallback");
});

test("THE SLOT LOOKUP: the app resolves group/surface/state|variant from the manifest", () => {
  const calls = [];
  const resolveArt = (group, surface, variant) => {
    calls.push({ group, surface, variant });
    return `/icons/${group}/${variant}@${surface}.svg`;
  };

  assert.equal(
    resolveSlotState(MANIFEST, "clipboard-kinds", "image", resolveArt),
    "/icons/ui/image@solid.svg",
  );
  assert.equal(
    resolveSlotVariant(MANIFEST, "clipboard-search", resolveArt),
    "/icons/ui/search@solid.svg",
  );
  assert.deepEqual(calls, [
    { group: "ui", surface: "solid", variant: "image" },
    { group: "ui", surface: "solid", variant: "search" },
  ]);
  assert.equal(resolveSlotSize(MANIFEST, "clipboard-kinds"), 18);
  assert.equal(resolveSlotSize(MANIFEST, "clipboard-search"), 18);
});

test("the card source asks for slots and keeps the symbolic fallback", () => {
  const itemCard = read("ui", "ItemCard.tsx");

  assert.match(
    itemCard,
    /resolveSlotState\(CONSUMER_MANIFEST, KIND_SLOT, kind, runtimeResolveVariant\)/,
    "the kind glyph resolves through the dynamic slot",
  );
  assert.match(
    itemCard,
    /resolveSlotVariant\(CONSUMER_MANIFEST, SEARCH_SLOT, runtimeResolveVariant\)/,
    "the search glyph resolves through its literal-variant slot",
  );
  assert.match(itemCard, /resolveSlotVariantName\(CONSUMER_MANIFEST, KIND_SLOT, variant/);
  assert.match(itemCard, /kindIcon\(item\.kind/, "the card head asks for the kind slot");
  assert.doesNotMatch(
    itemCard,
    /runtimeResolveVariant\("ui", "solid"/,
    "no call site repeats the group and surface",
  );

  // A null resolution keeps the symbolic fallback for every variant.
  assert.match(itemCard, /FALLBACK_ICON\[variant\] \?\? "text-x-generic-symbolic"/);
});

test("the legacy icon-consumers.yaml declaration is gone", () => {
  assert.equal(existsSync(resolve(ROOT, "icon-consumers.yaml")), false);
  assert.ok(read("icon-consumer.yaml").includes("version: 1"));
});
