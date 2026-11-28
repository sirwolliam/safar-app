/**
 * dua-content.js — Safar  (ADAPTER)
 * -----------------------------------------------------------------------------
 * Reads the normalized master (duas-data.js) and exposes it in the exact shape
 * the screens already use. Screens and DuaCard need NO changes.
 *
 * KEY BEHAVIOURS
 *  - Categories are built from each dua's `categories` tag array (NOT faked
 *    stage-filters). One dua can appear in several categories.
 *  - Pilgrimage lists (umrah/hajj) are built from `stage`.
 *  - Field names are mapped to what DuaCard expects: source_full→source,
 *    is_featured→isFeatured.
 *  - The `verified` gate decides what users see. SHOW_UNVERIFIED=true during
 *    development so categories populate; set false for a shippable build so
 *    only scholar-approved duas appear.
 */

import { DUAS_DATA } from "./duas-data";

// ── Dev toggle ────────────────────────────────────────────────────────────────
// true  → show every dua (dev: watch categories fill up)
// false → show ONLY verified:true duas (ship-safe; "scholar-verified" enforced)
export const SHOW_UNVERIFIED = true;

// ── Map normalized entry → screen/DuaCard field names ────────────────────────
function adapt(d) {
  return {
    id: d.id,
    title: d.title,
    stage: d.stage || undefined,
    arabic: d.arabic,
    transliteration: d.transliteration,
    translation: d.translation,
    source: d.source_full,            // DuaCard reads dua.source
    isFeatured: !!d.is_featured,      // DuaCard reads dua.isFeatured
    categories: d.categories || [],
    keywords: d.keywords || [],
    authenticity: d.authenticity,
    verified: !!d.verified,
    reviewFlag: d.review_flag || null,
  };
}

// Visible pool, honouring the verified gate
const VISIBLE = DUAS_DATA.filter((d) => SHOW_UNVERIFIED || d.verified).map(adapt);

// ── Canonical exports the TDD references ─────────────────────────────────────
export const DUAS = VISIBLE;

export const STAGES = [
  "Ihram", "Entry", "Tawaf", "Zamzam", "Say", "Maqam",
  "Arafah", "Muzdalifah", "Jamarat", "Farewell", "Madinah",
];

export function getDuasByStage(stage) {
  return DUAS.filter((d) => d.stage === stage);
}
export function getFeaturedDuas() {
  return DUAS.filter((d) => d.isFeatured);
}
export function getDuaById(id) {
  return DUAS.find((d) => d.id === id);
}

// Helper: every dua carrying a given category tag
function byTag(tag) {
  return DUAS.filter((d) => d.categories.includes(tag));
}
// Helper: every dua carrying any of the given category tags
function byTags(tags) {
  return DUAS.filter((d) => d.categories.some((c) => tags.includes(c)));
}
// Helper: pilgrimage subsets by stage membership
function byStages(stageList) {
  return DUAS.filter((d) => d.stage && stageList.includes(d.stage));
}

const UMRAH_STAGES = ["Ihram", "Entry", "Tawaf", "Zamzam", "Say", "Farewell"];
const HAJJ_STAGES = [
  "Ihram", "Entry", "Tawaf", "Zamzam", "Say",
  "Arafah", "Muzdalifah", "Jamarat", "Farewell",
];

export const UMRAH_DUAS = byStages(UMRAH_STAGES);
export const HAJJ_DUAS = byStages(HAJJ_STAGES);

// ── DUA_CONTENT — keyed by the IDs the screens navigate with ─────────────────
// Pilgrimage routes use stages; Discover/My-Lists use REAL category tags.
export const DUA_CONTENT = {
  // Pilgrimage routes
  hajj:       HAJJ_DUAS,
  umrah:      UMRAH_DUAS,
  umrahDuas:  UMRAH_DUAS,
  hajjDuas:   HAJJ_DUAS,
  ziyarah:    byStages(["Madinah"]),

  // Discover categories — now backed by real tags
  gratitude:  byTag("gratitude"),
  forgive:    byTag("forgive"),
  guidance:   byTag("guidance"),
  protect:    byTag("protect"),
  patience:   byTag("patience"),
  provision:  byTag("provision"),
  prayer:     byTag("prayer"),
  dhikr:      byTag("dhikr"),
  tawakkul:   byTag("tawakkul"),
  health:     byTag("health"),
  travel:     byTag("travel"),
  all:        DUAS,

  // My Lists
  family:     byTag("family"),
  daily:      byTag("daily"),
  sleep:      byTag("sleep"),

  // Mood tiles — grouped keys (each covers a cluster of individual tags)
  anxious:     byTags(["anxious", "nervous", "scared", "overwhelmed"]),
  grief:       byTags(["sad", "depressed", "hurt", "lonely", "unloved", "regret"]),
  frustration: byTags(["angry", "impatient", "jealous", "greedy"]),
  faithDoubt:  byTags(["doubtful", "hypocritical", "guilty", "indecisive", "confused"]),
  lowEnergy:   byTags(["tired", "lazy", "bored", "weak"]),
  contentment: byTags(["content", "happy", "gratitude"]),
  // Individual mood tags (unchanged — kept for direct deep-link routing)
  peace:      byTag("peace"),
  strength:   byTag("strength"),
  anew:       byTag("anew"),
  scared:      byTag("scared"),
  nervous:     byTag("nervous"),
  overwhelmed: byTag("overwhelmed"),
  tired:       byTag("tired"),
  lazy:        byTag("lazy"),
  bored:       byTag("bored"),
  sad:        byTag("sad"),
  depressed:  byTag("depressed"),
  hurt:       byTag("hurt"),
  lonely:     byTag("lonely"),
  unloved:    byTag("unloved"),
  regret:     byTag("regret"),
  angry:        byTag("angry"),
  impatient:    byTag("impatient"),
  jealous:      byTag("jealous"),
  greedy:       byTag("greedy"),
  doubtful:     byTag("doubtful"),
  hypocritical: byTag("hypocritical"),
  guilty:       byTag("guilty"),
  indecisive:   byTag("indecisive"),
  weak:         byTag("weak"),
  confused:     byTag("confused"),
  content:      byTag("content"),
  happy:        byTag("happy"),
};

// ── Live counts (replaces hardcoded fakes in MyDuasScreen) ───────────────────
export function countFor(id) {
  return (DUA_CONTENT[id] || []).length;
}

// ── Audio map kept for expo-av wiring later (unchanged contract) ─────────────
export const AUDIO_FILES = { traditional: {}, gentle: {} };
