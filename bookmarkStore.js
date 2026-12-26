/**
 * bookmarkStore.js — Safar
 * Unified bookmark/board storage layer.
 *
 * All saved content (bookmarks, notes, checklists, duas, links) lives in
 * one AsyncStorage key: safar_journey_board_v1.
 *
 * Bookmarks from the app (saved duas, media) are stored as board cards
 * with type: "bookmark" and cached source content.
 *
 * Legacy migration: on first read, any data in the old bookmark keys
 * (safar_bookmarks_v1, safar_bookmark_media_v1) is converted to board
 * cards and merged into the board. Old keys are then deleted.
 *
 * Exports maintain backward-compatible function signatures so existing
 * screens (DuaDetailScreen, MediaScreen) continue working during the
 * transition. After all screens are updated, legacy exports can be removed.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getDuaById } from "./dua-content";
import { makeId } from "./checklistStore";

// ── Storage keys ─────────────────────────────────────────────────────────────
const BOARD_KEY = "safar_journey_board_v1";
const LEGACY_DUA_KEY = "safar_bookmarks_v1";
const LEGACY_MEDIA_KEY = "safar_bookmark_media_v1";
const MIGRATION_DONE_KEY = "safar_bookmark_migration_done_v1";

// Re-export for other files that reference BOARD_KEY directly
export { BOARD_KEY };

// Also re-export legacy key names so any file referencing them still compiles
export const DUA_BOOKMARKS_KEY = LEGACY_DUA_KEY;
export const MEDIA_BOOKMARKS_KEY = LEGACY_MEDIA_KEY;

// ── Internal: read/write the board ───────────────────────────────────────────
let _boardCache = null;
let _boardLoad = null; // in-flight load, shared so concurrent callers can't backfill twice

// Older checklist cards stored items without ids. Give those items one; items that
// already have an id keep it. Returns the same array when nothing needed changing.
function backfillItemIds(board) {
  let changed = false;
  const next = board.map((card) => {
    if (!card || !Array.isArray(card.items)) return card;
    let cardChanged = false;
    const items = card.items.map((it) => {
      if (!it || typeof it !== "object" || it.id) return it;
      cardChanged = true;
      return { ...it, id: makeId("bitem-") };
    });
    if (!cardChanged) return card;
    changed = true;
    return { ...card, items };
  });
  return changed ? next : board;
}

async function loadBoard() {
  let board = [];
  try {
    const raw = await AsyncStorage.getItem(BOARD_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) board = parsed;
  } catch {}
  const withIds = backfillItemIds(board);
  _boardCache = withIds;
  // One-time write-back. writeBoard swallows failures, so the in-memory ids still work.
  if (withIds !== board) await writeBoard(withIds);
  return withIds;
}

async function readBoard() {
  // Wait for a load in progress, including its write-back, so that write-back
  // can never land after (and overwrite) a later change.
  if (_boardLoad) return _boardLoad;
  if (_boardCache) return _boardCache;
  _boardLoad = loadBoard();
  try { return await _boardLoad; } finally { _boardLoad = null; }
}

async function writeBoard(list) {
  _boardCache = list;
  try {
    await AsyncStorage.setItem(BOARD_KEY, JSON.stringify(list));
  } catch {}
  return list;
}

// Every change goes through here, one at a time. Reading, changing and writing in
// separate steps let two quick changes start from the same list and lose one.
// `change` gets the current list and returns the new one, or the same one for no change.
let _lastChange = Promise.resolve();
function changeBoard(change) {
  const run = _lastChange.then(async () => {
    const board = await readBoard();
    const next = change(board);
    return next === board ? board : writeBoard(next);
  });
  _lastChange = run.catch(() => {});
  return run;
}

// ── Migration: legacy bookmarks → board cards ────────────────────────────────
export async function runBookmarkMigration() {
  try {
    const alreadyDone = await AsyncStorage.getItem(MIGRATION_DONE_KEY);
    if (alreadyDone === "true") return;

    const board = await readBoard();
    const existingSourceIds = new Set(
      board
        .filter(c => c.type === "bookmark" && c.sourceId)
        .map(c => c.sourceId)
    );

    let newCards = [];

    // Migrate dua bookmarks
    const rawDuas = await AsyncStorage.getItem(LEGACY_DUA_KEY);
    if (rawDuas) {
      try {
        let parsed = JSON.parse(rawDuas);
        if (Array.isArray(parsed)) {
          // Handle legacy plain string array format
          if (parsed.length > 0 && typeof parsed[0] === "string") {
            parsed = parsed.map(id => ({ id, addedAt: new Date().toISOString() }));
          }
          for (const entry of parsed) {
            if (!entry || !entry.id || existingSourceIds.has(entry.id)) continue;
            const dua = getDuaById(entry.id);
            newCards.push({
              id: "migrated_dua_" + entry.id + "_" + Date.now(),
              type: "bookmark",
              sourceType: "dua",
              sourceId: entry.id,
              sourceTitle: dua?.title || entry.id,
              sourceArabic: dua?.arabic || null,
              sourceTranslation: dua?.translation || null,
              pinned: false,
              createdAt: entry.addedAt || new Date().toISOString(),
            });
            existingSourceIds.add(entry.id);
          }
        }
      } catch {}
    }

    // Migrate media bookmarks
    const rawMedia = await AsyncStorage.getItem(LEGACY_MEDIA_KEY);
    if (rawMedia) {
      try {
        let parsed = JSON.parse(rawMedia);
        if (Array.isArray(parsed)) {
          if (parsed.length > 0 && typeof parsed[0] === "string") {
            parsed = parsed.map(id => ({ id, addedAt: new Date().toISOString() }));
          }
          for (const entry of parsed) {
            if (!entry || !entry.id || existingSourceIds.has(entry.id)) continue;
            newCards.push({
              id: "migrated_media_" + entry.id + "_" + Date.now(),
              type: "bookmark",
              sourceType: "media",
              sourceId: entry.id,
              sourceTitle: entry.id, // Media titles aren't resolvable here — display layer handles it
              pinned: false,
              createdAt: entry.addedAt || new Date().toISOString(),
            });
            existingSourceIds.add(entry.id);
          }
        }
      } catch {}
    }

    // Merge and save
    if (newCards.length > 0) {
      await changeBoard((current) => [...newCards, ...current]);
    }

    // Mark migration done and clean up legacy keys
    await AsyncStorage.setItem(MIGRATION_DONE_KEY, "true");
    await AsyncStorage.removeItem(LEGACY_DUA_KEY).catch(() => {});
    await AsyncStorage.removeItem(LEGACY_MEDIA_KEY).catch(() => {});
  } catch {
    // Migration failed silently — will retry on next launch
  }
}

// ── Bookmark card helpers ────────────────────────────────────────────────────

function findBookmarkCard(board, sourceType, sourceId) {
  return board.find(
    c => c.type === "bookmark" && c.sourceType === sourceType && c.sourceId === sourceId
  );
}

export async function isBookmarkedOnBoard(sourceType, sourceId) {
  if (!sourceId) return false;
  const board = await readBoard();
  return !!findBookmarkCard(board, sourceType, sourceId);
}

async function addBookmarkCard(sourceType, sourceId, extraFields = {}) {
  const card = {
    id: "bookmark_" + sourceType + "_" + sourceId + "_" + Date.now(),
    type: "bookmark",
    sourceType,
    sourceId,
    pinned: false,
    createdAt: new Date().toISOString(),
    ...extraFields,
  };

  return changeBoard((board) =>
    findBookmarkCard(board, sourceType, sourceId) ? board : [card, ...board]
  );
}

async function removeBookmarkCard(sourceType, sourceId) {
  return changeBoard((board) => board.filter(
    c => !(c.type === "bookmark" && c.sourceType === sourceType && c.sourceId === sourceId)
  ));
}

export async function toggleBookmarkCard(sourceType, sourceId, extraFields = {}) {
  const isBookmarked = await isBookmarkedOnBoard(sourceType, sourceId);
  if (isBookmarked) {
    await removeBookmarkCard(sourceType, sourceId);
    return false;
  } else {
    await addBookmarkCard(sourceType, sourceId, extraFields);
    return true;
  }
}

export async function getContactBookmarks() {
  const board = await readBoard();
  return board.filter(c => c.type === "bookmark" && c.sourceType === "contact");
}

export async function setContactBookmarked(id, value, extraFields = {}) {
  if (value) return addBookmarkCard("contact", id, extraFields);
  return removeBookmarkCard("contact", id);
}

/** After a contact is edited: refreshes its card if it is a favorite, and never adds one. */
export async function updateContactBookmark(id, extraFields) {
  return changeBoard((board) => {
    const card = findBookmarkCard(board, "contact", id);
    return card ? board.map(c => c === card ? { ...c, ...extraFields } : c) : board;
  });
}

// ── Dua bookmark exports (backward-compatible signatures) ────────────────────

export async function getDuaBookmarks() {
  const board = await readBoard();
  return board.filter(c => c.type === "bookmark" && c.sourceType === "dua");
}

export async function isDuaBookmarked(id) {
  return isBookmarkedOnBoard("dua", id);
}

export async function setDuaBookmarked(id, value) {
  if (value) {
    const dua = getDuaById(id);
    return addBookmarkCard("dua", id, {
      sourceTitle: dua?.title || id,
      sourceArabic: dua?.arabic || null,
      sourceTranslation: dua?.translation || null,
    });
  }
  return removeBookmarkCard("dua", id);
}

export async function toggleDuaBookmark(id) {
  const dua = getDuaById(id);
  return toggleBookmarkCard("dua", id, {
    sourceTitle: dua?.title || id,
    sourceArabic: dua?.arabic || null,
    sourceTranslation: dua?.translation || null,
  });
}

// ── Media bookmark exports (backward-compatible signatures) ──────────────────

export async function getMediaBookmarks() {
  const board = await readBoard();
  return board.filter(c => c.type === "bookmark" && c.sourceType === "media");
}

export async function isMediaBookmarked(id) {
  return isBookmarkedOnBoard("media", id);
}

export async function setMediaBookmarked(id, value, extraFields = {}) {
  if (value) return addBookmarkCard("media", id, { sourceTitle: id, ...extraFields });
  return removeBookmarkCard("media", id);
}

export async function toggleMediaBookmark(id, extraFields = {}) {
  return toggleBookmarkCard("media", id, { sourceTitle: extraFields.sourceTitle || id, ...extraFields });
}

// ── Lesson bookmark exports ──────────────────────────────────────────────────
// extraFields: sourceTitle, and sourceGuide ("umrah" or "hajj"). The cover and
// reading progress are looked up by sourceId when the card renders, not stored.

export async function getLessonBookmarks() {
  const board = await readBoard();
  return board.filter(c => c.type === "bookmark" && c.sourceType === "lesson");
}

export async function isLessonBookmarked(id) {
  return isBookmarkedOnBoard("lesson", id);
}

export async function setLessonBookmarked(id, value, extraFields = {}) {
  if (value) return addBookmarkCard("lesson", id, { sourceTitle: id, ...extraFields });
  return removeBookmarkCard("lesson", id);
}

// ── Board CRUD exports (used by MyBoardScreen) ───────────────────────────────

export async function getBoardCards() {
  return readBoard();
}

export async function addBoardCard(card) {
  return changeBoard((board) => [card, ...board]);
}

export async function updateBoardCard(updatedCard) {
  return changeBoard((board) => board.map(c => c.id === updatedCard.id ? updatedCard : c));
}

export async function deleteBoardCard(id) {
  return changeBoard((board) => board.filter(c => c.id !== id));
}

/** Undo a removal: puts the same card object back, unless it (or its source) is already there. */
export async function restoreBoardCard(card) {
  return changeBoard((board) => {
    const exists = board.some(c => c.id === card.id)
      || (card.type === "bookmark" && !!findBookmarkCard(board, card.sourceType, card.sourceId));
    return exists ? board : [card, ...board];
  });
}

export async function clearBoardCards() {
  return changeBoard(() => []);
}

// ── Invalidate cache (call after external writes to BOARD_KEY) ───────────────
export function invalidateBoardCache() {
  _boardCache = null;
}
