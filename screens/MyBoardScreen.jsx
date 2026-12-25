/**
 * MyBoardScreen.jsx — Safar
 * Unified personal board: notes, checklists, duas, links, and saved content.
 * Single-column cards or compact rows, type and Favorites pills, tap-to-open routing.
 */
import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View, Text, Image, ScrollView, TouchableOpacity,
  StyleSheet, Modal, TextInput, KeyboardAvoidingView,
  Platform, Animated, Linking, Alert,
  Dimensions, useWindowDimensions, StatusBar, Switch,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  CaretLeft, Plus, Star,
  NotePencil, ListChecks, HandsPraying, LinkSimple,
  VideoCamera, Headphones,
  Sparkle, Trash, PencilSimple, Check, AddressBook,
  SquaresFour, Rows,
} from "phosphor-react-native";
import HeaderPatternBg from "../HeaderPatternBg";
import {
  getBoardCards, addBoardCard, updateBoardCard,
  deleteBoardCard, invalidateBoardCache,
} from "../bookmarkStore";
import { getDuaById } from "../dua-content";
import { getMediaById } from "../media-content";
import { makeId } from "../checklistStore";

const SERIF = "SourceSerif4-Regular";
const { width: SW } = Dimensions.get("window");

const CATEGORIES = [
  { key: "all",       label: "All",        color: "#8A7D6A", Icon: null },
  { key: "dua",       label: "Duas",       color: "#C8A96A", Icon: HandsPraying },
  { key: "contact",   label: "Contacts",   color: "#584260", Icon: AddressBook },
  { key: "note",      label: "Notes",      color: "#66572E", Icon: NotePencil },
  { key: "checklist", label: "Checklists", color: "#4A5C48", Icon: ListChecks },
  { key: "video",     label: "Videos",     color: "#B8524A", Icon: VideoCamera },
  { key: "podcast",   label: "Podcasts",   color: "#6B5080", Icon: Headphones },
  { key: "link",      label: "Links",      color: "#445870", Icon: LinkSimple },
];
const STARRED_KEY = "starred";
const CAT_MAP = Object.fromEntries(CATEGORIES.map(c => [c.key, c]));

const ADD_TYPES = [
  { key: "note",      label: "Note",      Icon: NotePencil,   iconColor: "#66572E", hint: "Write a note or intention" },
  { key: "checklist", label: "Checklist", Icon: ListChecks,   iconColor: "#4A5C48", hint: "Add items to prepare" },
  { key: "dua",       label: "Dua",       Icon: HandsPraying, iconColor: "#C8A96A", hint: "A personal prayer or intention" },
  { key: "link",      label: "Link",      Icon: LinkSimple,   iconColor: "#445870", hint: "Paste a URL or resource" },
];

function getCardCategory(card) {
  if (card.type === "bookmark" && card.sourceType === "dua") return "dua";
  if (card.type === "bookmark" && card.sourceType === "contact") return "contact";
  if (card.type === "bookmark" && card.sourceType === "media") {
    if (card.sourceCategory === "video") return "video";
    if (card.sourceCategory === "podcast") return "podcast";
    return "link";
  }
  if (card.type === "dua") return "dua";
  if (card.type === "note") return "note";
  if (card.type === "checklist") return "checklist";
  return "link";
}
function isStarred(card) { return card.starred === true || card.pinned === true; }
function getCatConfig(card) { return CAT_MAP[getCardCategory(card)] || CAT_MAP.note; }

// ── Saved media thumbnail — null when there is no image, never a placeholder ──
function MediaThumb({ sourceId }) {
  const [failed, setFailed] = useState(false);
  const item = sourceId ? getMediaById(sourceId) : null;
  if (!item || failed === true) return null;
  if (item.image) {
    return <Image source={item.image} style={cf.thumb} resizeMode="cover" />;
  }
  if (item.yt) {
    return (
      <Image
        source={{ uri: "https://img.youtube.com/vi/" + item.yt + "/mqdefault.jpg" }}
        style={cf.thumb}
        resizeMode="cover"
        onError={() => setFailed(true)}
      />
    );
  }
  return null;
}

// ── Card face ────────────────────────────────────────────────────────────────
function CardFace({ card, onToggle, onStar, onTap, onDelete }) {
  const cat = getCatConfig(card);
  const starred = isStarred(card);
  const header = (
    <View style={cf.header}>
      <View style={cf.typeRow}>
        {cat.Icon ? <cat.Icon size={16} color={cat.color} weight="regular" style={cf.typeIcon} /> : null}
        <Text style={[cf.typeTxt, { color: cat.color }]}>{cat.label.toUpperCase()}</Text>
      </View>
      <TouchableOpacity onPress={() => onStar(card.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Star size={16} color={starred ? "#C8A96A" : "#C8BFB2"} weight={starred ? "fill" : "regular"} />
      </TouchableOpacity>
    </View>
  );
  const wrap = (children) => (
    <TouchableOpacity style={cf.card} onPress={() => onTap(card)} activeOpacity={0.85}
      onLongPress={() => { Alert.alert("Remove from board?", "This will remove the item from your board.", [{ text: "Cancel", style: "cancel" }, { text: "Remove", style: "destructive", onPress: () => onDelete(card.id) }]); }}>
      {header}{children}
    </TouchableOpacity>
  );

  if (card.type === "note") return wrap(
    <>{card.title ? <Text style={cf.cardTitle} numberOfLines={2}>{card.title}</Text> : null}
    <Text style={cf.cardBody} numberOfLines={5}>{card.text}</Text></>
  );
  if (card.type === "checklist") {
    const done = (card.items || []).filter(i => i.done).length;
    const total = (card.items || []).length;
    return wrap(
      <>{card.title ? <Text style={cf.cardTitle} numberOfLines={1}>{card.title}</Text> : null}
      {(card.items || []).slice(0, 4).map((item) => (
        <TouchableOpacity key={item.id} style={cf.checkRow} onPress={() => onToggle(card.id, item.id)} activeOpacity={0.8}>
          <View style={item.done ? [cf.checkBox, cf.checkBoxDone] : cf.checkBox}>
            {item.done ? <Check size={12} color="#FFFFFF" weight="bold" /> : null}
          </View>
          <Text style={[cf.checkTxt, item.done ? cf.checkTxtDone : null]} numberOfLines={1}>{item.text}</Text>
        </TouchableOpacity>
      ))}
      {total > 4 ? <Text style={cf.moreItems}>+{total - 4} more</Text> : null}
      {total > 0 ? <View style={cf.progRow}><View style={cf.progTrack}><View style={[cf.progFill, { width: ((done / total) * 100) + "%" }]} /></View><Text style={cf.progTxt}>{done}/{total}</Text></View> : null}</>
    );
  }
  if (card.type === "dua") return wrap(
    <>{card.title ? <Text style={cf.cardTitle} numberOfLines={1}>{card.title}</Text> : null}
    {card.text ? <Text style={cf.cardBody} numberOfLines={3}>{card.text}</Text> : null}</>
  );
  if (card.type === "link") return wrap(
    <>{card.title ? <Text style={cf.cardTitle} numberOfLines={2}>{card.title}</Text> : null}
    {card.url ? <Text style={cf.linkUrl} numberOfLines={1}>{card.url.replace("https://", "")}</Text> : null}</>
  );
  if (card.type === "bookmark" && card.sourceType === "contact") return wrap(
    <>{card.sourceTitle ? <Text style={cf.cardTitle} numberOfLines={1}>{card.sourceTitle}</Text> : null}
    {card.sourceRole ? <Text style={cf.cardBody} numberOfLines={1}>{card.sourceRole}</Text> : null}
    {card.sourcePhone ? <Text style={cf.linkUrl} numberOfLines={1}>{card.sourcePhone}</Text> : null}</>
  );
  if (card.type === "bookmark") return wrap(
    <>{card.sourceType === "media" ? <MediaThumb sourceId={card.sourceId} /> : null}
    {card.sourceTitle ? <Text style={cf.cardTitle} numberOfLines={2}>{card.sourceTitle}</Text> : null}
    {card.sourceArabic ? <Text style={cf.arabic} numberOfLines={3}>{card.sourceArabic}</Text> : null}
    {card.sourceTranslation ? <Text style={cf.translation} numberOfLines={3}>{card.sourceTranslation}</Text> : null}
    {card.sourceType === "media" ? <Text style={cf.linkUrl} numberOfLines={1}>{card.sourceUrl ? card.sourceUrl.replace("https://", "") : "Saved media"}</Text> : null}</>
  );
  return null;
}
const cf = StyleSheet.create({
  card:         { backgroundColor: "#FDFAF4", borderRadius: 18, borderWidth: 1, borderColor: "#EDE4D4", padding: 18, shadowColor: "#2A1F0E", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  header:       { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  typeRow:      { flexDirection: "row", alignItems: "center", gap: 6 },
  dot:          { width: 8, height: 8, borderRadius: 4 },
  typeTxt:      { fontSize: 11, fontWeight: "700", letterSpacing: 0.8 },
  cardTitle:    { fontFamily: SERIF, fontSize: 20, color: "#1A1410", marginBottom: 6, lineHeight: 27 },
  cardBody:     { fontSize: 15, color: "#5C534A", lineHeight: 23 },
  checkRow:     { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  checkBox:     { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: "#C8BFB2", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  checkBoxDone: { backgroundColor: "#4A5C48", borderColor: "#4A5C48" },
  checkTxt:     { flex: 1, fontSize: 15, color: "#1A1410", lineHeight: 21 },
  checkTxtDone: { color: "#8A7D6A", textDecorationLine: "line-through" },
  moreItems:    { fontSize: 14, color: "#8A7D6A", marginTop: 2 },
  progRow:      { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  progTrack:    { flex: 1, height: 3, backgroundColor: "#EDE4D4", borderRadius: 2, overflow: "hidden" },
  progFill:     { height: "100%", backgroundColor: "#4A5C48", borderRadius: 2 },
  progTxt:      { fontSize: 14, color: "#8A7D6A" },
  arabic:       { fontSize: 26, color: "#1A1410", textAlign: "right", lineHeight: 44, marginBottom: 4 },
  translation:  { fontSize: 15, color: "#5C534A", lineHeight: 22, fontStyle: "italic" },
  linkUrl:      { fontSize: 14, color: "#445870", marginTop: 3 },
  typeIcon:     { marginRight: 2 },
  thumb:        { width: "100%", height: 184, borderRadius: 12, marginBottom: 12, backgroundColor: "#EDE4D4" },
});

// ── Compact row (list view) ──────────────────────────────────────────────────
function CardRow({ card, onStar, onTap, onDelete }) {
  const cat = getCatConfig(card);
  const starred = isStarred(card);
  const title = card.title || card.sourceTitle || card.text || card.url || cat.label;
  const sub = card.sourceTranslation || card.text || card.sourceRole || card.url || card.sourceUrl || "";
  return (
    <TouchableOpacity
      style={cr.row}
      onPress={() => onTap(card)}
      activeOpacity={0.85}
      onLongPress={() => { Alert.alert("Remove from board?", "This will remove the item from your board.", [{ text: "Cancel", style: "cancel" }, { text: "Remove", style: "destructive", onPress: () => onDelete(card.id) }]); }}
    >
      <View style={[cr.iconWrap, { backgroundColor: cat.color + "1A" }]}>
        {cat.Icon ? <cat.Icon size={18} color={cat.color} weight="regular" /> : null}
      </View>
      <View style={cr.textWrap}>
        <Text style={cr.title} numberOfLines={1}>{title}</Text>
        {sub ? <Text style={cr.sub} numberOfLines={1}>{sub}</Text> : null}
      </View>
      <TouchableOpacity onPress={() => onStar(card.id)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <Star size={16} color={starred ? "#C8A96A" : "#C8BFB2"} weight={starred ? "fill" : "regular"} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const cr = StyleSheet.create({
  row:      { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#FDFAF4", borderRadius: 14, borderWidth: 1, borderColor: "#EDE4D4", paddingHorizontal: 14, paddingVertical: 12 },
  iconWrap: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  textWrap: { flex: 1 },
  title:    { fontFamily: SERIF, fontSize: 16, color: "#1A1410", lineHeight: 21 },
  sub:      { fontSize: 13, color: "#8A7D6A", lineHeight: 18, marginTop: 2 },
});

// ── Category filter bar ──────────────────────────────────────────────────────
function FilterBar({ active, onSelect, counts, starredCount }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={fb.row}>
      <TouchableOpacity
        style={active === STARRED_KEY ? [fb.pill, { backgroundColor: "#C8A96A", borderColor: "#C8A96A" }] : fb.pill}
        onPress={() => onSelect(STARRED_KEY)}
        activeOpacity={0.8}
      >
        <Star size={13} color={active === STARRED_KEY ? "#FFFFFF" : "#C8A96A"} weight="fill" />
        <Text style={active === STARRED_KEY ? [fb.pillTxt, fb.pillTxtActive] : fb.pillTxt}>
          {"Favorites" + (starredCount > 0 ? " (" + starredCount + ")" : "")}
        </Text>
      </TouchableOpacity>
      {CATEGORIES.map(cat => {
        const isActive = active === cat.key;
        const count = cat.key === "all" ? null : counts[cat.key] || 0;
        return (
          <TouchableOpacity key={cat.key}
            style={isActive ? [fb.pill, { backgroundColor: cat.color, borderColor: cat.color }] : fb.pill}
            onPress={() => onSelect(cat.key)} activeOpacity={0.8}>
            {cat.key !== "all" ? <View style={[fb.dot, { backgroundColor: isActive ? "#FFFFFF" : cat.color }]} /> : null}
            <Text style={isActive ? [fb.pillTxt, fb.pillTxtActive] : fb.pillTxt}>
              {cat.label}{count !== null && count > 0 ? " (" + count + ")" : ""}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}
const fb = StyleSheet.create({
  row:           { paddingHorizontal: 20, gap: 8 },
  pill:          { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: "#FDFAF4", borderWidth: 1, borderColor: "#EDE4D4" },
  dot:           { width: 6, height: 6, borderRadius: 3 },
  pillTxt:       { fontSize: 13, fontWeight: "600", color: "#5C534A" },
  pillTxtActive: { color: "#FFFFFF" },
});

// ── Add/Edit modal ───────────────────────────────────────────────────────────
function newItem() { return { id: makeId("bitem-"), text: "", done: false }; }

function AddEditModal({ visible, editCard, onSave, onClose, onDelete }) {
  const [cardType, setCardType] = useState("note");
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [items, setItems] = useState(() => [newItem()]);
  const [starred, setStarred] = useState(false);
  const isEdit = !!editCard;
  useEffect(() => {
    if (editCard) {
      setCardType(editCard.type === "bookmark" ? "note" : (editCard.type || "note"));
      setText(editCard.text || "");
      setTitle(editCard.title || editCard.sourceTitle || "");
      setUrl(editCard.url || editCard.sourceUrl || "");
      setItems(editCard.items?.length ? editCard.items : [newItem()]);
      setStarred(isStarred(editCard));
    }
  }, [editCard]);
  const reset = () => { setCardType("note"); setText(""); setTitle(""); setUrl(""); setItems([newItem()]); setStarred(false); };
  const handleClose = () => { reset(); onClose(); };
  const handleSave = () => {
    const base = editCard
      ? { ...editCard, type: editCard.type === "bookmark" ? editCard.type : cardType, starred, pinned: starred }
      : { id: Date.now().toString(), type: cardType, starred, pinned: starred, createdAt: new Date().toISOString() };
    let card;
    const at = editCard?.type === "bookmark" ? "note" : cardType;
    if (at === "note") card = { ...base, text: text.trim(), title: title.trim() };
    else if (at === "checklist") card = { ...base, title: title.trim(), items: items.filter(i => i.text.trim()) };
    else if (at === "dua") card = { ...base, title: title.trim(), text: text.trim() };
    else if (at === "link") card = { ...base, title: title.trim(), url: url.trim().startsWith("http") ? url.trim() : "https://" + url.trim() };
    else card = { ...base, text: text.trim(), title: title.trim() };
    onSave(card); reset();
  };
  const addItem = () => setItems(prev => [...prev, newItem()]);
  const updateItem = (id, txt) => setItems(prev => prev.map(it => it.id === id ? { ...it, text: txt } : it));
  const removeItem = (id) => setItems(prev => prev.filter(it => it.id !== id));
  const activeType = editCard?.type === "bookmark" ? "note" : cardType;
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <View style={am.overlay}>
          <View style={am.sheet}>
            <View style={am.handle} />
            <View style={am.header}>
              <TouchableOpacity onPress={handleClose}><Text style={am.cancel}>Cancel</Text></TouchableOpacity>
              <Text style={am.headerTitle}>{isEdit ? "Edit item" : "Add to board"}</Text>
              <View style={{ width: 50 }} />
            </View>
            {(!isEdit || editCard?.type !== "bookmark") ? (
              <View style={am.typePills}>
                {ADD_TYPES.map(t => {
                  const active = activeType === t.key;
                  const IC = t.Icon;
                  return (
                    <TouchableOpacity key={t.key} style={active ? [am.pill, am.pillActive] : am.pill}
                      onPress={() => setCardType(t.key)} activeOpacity={0.8}>
                      <IC size={16} color={active ? "#FFFFFF" : t.iconColor} weight="regular" />
                      <Text style={active ? [am.pillTxt, am.pillTxtActive] : am.pillTxt}>{t.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : null}
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <TextInput style={am.input} placeholder="Title (optional)" placeholderTextColor="#8A7D6A" value={title} onChangeText={setTitle} />
              {activeType === "note" && <TextInput style={[am.input, am.inputTall]} placeholder={"Write your note or intention\u2026"} placeholderTextColor="#8A7D6A" value={text} onChangeText={setText} multiline autoFocus={!isEdit} />}
              {activeType === "checklist" && (
                <View style={am.checkWrap}>
                  {items.map((item, i) => (
                    <View key={item.id} style={am.itemRow}>
                      <View style={am.itemDot} />
                      <TextInput style={am.itemInput} placeholder={"Item " + (i + 1)} placeholderTextColor="#8A7D6A" value={item.text} onChangeText={v => updateItem(item.id, v)} autoFocus={i === 0 && !isEdit} onSubmitEditing={addItem} returnKeyType="next" />
                      {items.length > 1 ? <TouchableOpacity onPress={() => removeItem(item.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}><Trash size={16} color="#C8BFB2" weight="regular" /></TouchableOpacity> : null}
                    </View>
                  ))}
                  <TouchableOpacity style={am.addItemBtn} onPress={addItem}><Plus size={14} color="#4A5C48" weight="bold" /><Text style={am.addItemTxt}>Add item</Text></TouchableOpacity>
                </View>
              )}
              {activeType === "dua" && <TextInput style={[am.input, am.inputTall]} placeholder={"Write your dua or intention\u2026"} placeholderTextColor="#8A7D6A" value={text} onChangeText={setText} multiline autoFocus={!isEdit} />}
              {activeType === "link" && <TextInput style={am.input} placeholder="https://..." placeholderTextColor="#8A7D6A" value={url} onChangeText={setUrl} keyboardType="url" autoCapitalize="none" autoCorrect={false} autoFocus={!isEdit} />}
              <View style={am.starRow}>
                <Star size={18} color="#C8A96A" weight={starred ? "fill" : "regular"} />
                <Text style={am.starTxt}>Add to favorites</Text>
                <Switch value={starred} onValueChange={setStarred} trackColor={{ false: "#DDD5C0", true: "#4A5C48" }} thumbColor="#FDFAF4" />
              </View>
              {isEdit ? <TouchableOpacity style={am.deleteRow} onPress={() => { Alert.alert("Remove from board?", "This will remove the item from your board.", [{ text: "Cancel", style: "cancel" }, { text: "Remove", style: "destructive", onPress: () => { onClose(); onDelete(editCard.id); } }]); }}><Trash size={16} color="#C0504D" weight="regular" /><Text style={am.deleteTxt}>Remove from board</Text></TouchableOpacity> : null}
              <View style={{ height: 16 }} />
            </ScrollView>
            <View style={am.stickyFooter}>
              <TouchableOpacity style={am.saveBtn} onPress={handleSave} activeOpacity={0.88}>
                <Text style={am.saveBtnTxt}>{isEdit ? "Save changes" : "Add to board"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const am = StyleSheet.create({
  overlay:       { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  sheet:         { backgroundColor: "#F5F0E8", borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingBottom: 16, maxHeight: "92%" },
  handle:        { width: 36, height: 4, borderRadius: 2, backgroundColor: "#DDD5C0", alignSelf: "center", marginTop: 12, marginBottom: 8 },
  header:        { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  headerTitle:   { fontFamily: SERIF, fontSize: 18, color: "#1A1410" },
  cancel:        { fontSize: 15, color: "#8A7D6A" },
  typePills:     { flexDirection: "row", gap: 8, marginBottom: 16, flexWrap: "wrap" },
  pill:          { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, backgroundColor: "#FDFAF4", borderWidth: 1, borderColor: "#EDE4D4" },
  pillActive:    { backgroundColor: "#4A5C48", borderColor: "#4A5C48" },
  pillTxt:       { fontSize: 13, fontWeight: "600", color: "#5C534A" },
  pillTxtActive: { color: "#FFFFFF" },
  input:         { backgroundColor: "#FDFAF4", borderRadius: 14, borderWidth: 1, borderColor: "#EDE4D4", paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, color: "#1A1410", marginBottom: 12 },
  inputTall:     { minHeight: 100, textAlignVertical: "top" },
  checkWrap:     { backgroundColor: "#FDFAF4", borderRadius: 14, borderWidth: 1, borderColor: "#EDE4D4", padding: 14, marginBottom: 12 },
  itemRow:       { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  itemDot:       { width: 8, height: 8, borderRadius: 4, backgroundColor: "#4A5C48", flexShrink: 0 },
  itemInput:     { flex: 1, fontSize: 15, color: "#1A1410", paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: "#EDE4D4" },
  addItemBtn:    { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 6 },
  addItemTxt:    { fontSize: 14, color: "#4A5C48", fontWeight: "600" },
  starRow:       { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#FDFAF4", borderRadius: 14, borderWidth: 1, borderColor: "#EDE4D4", padding: 14, marginBottom: 8 },
  starTxt:       { flex: 1, fontSize: 15, color: "#1A1410", fontWeight: "500" },
  deleteRow:     { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 14, marginTop: 4 },
  deleteTxt:     { fontSize: 15, color: "#C0504D", fontWeight: "500" },
  stickyFooter:  { paddingTop: 12, borderTopWidth: 1, borderTopColor: "#EDE4D4" },
  saveBtn:       { backgroundColor: "#4A5C48", borderRadius: 14, paddingVertical: 16, alignItems: "center", justifyContent: "center" },
  saveBtnTxt:    { fontSize: 16, fontWeight: "700", color: "#FFFFFF" },
});

// ── Single-column list ───────────────────────────────────────────────────────
function CardList({ cards, onDelete, onToggle, onStar, onTap, compact }) {
  return (
    <View style={list.wrap}>
      {cards.map(card => (
        <View key={card.id} style={compact === true ? list.itemCompact : list.item}>
          {compact === true
            ? <CardRow card={card} onStar={onStar} onTap={onTap} onDelete={onDelete} />
            : <CardFace card={card} onToggle={onToggle} onStar={onStar} onTap={onTap} onDelete={onDelete} />}
        </View>
      ))}
    </View>
  );
}
const list = StyleSheet.create({
  wrap:        { paddingHorizontal: 20 },
  item:        { marginBottom: 14 },
  itemCompact: { marginBottom: 8 },
});

// ── Main screen ──────────────────────────────────────────────────────────────
export default function MyBoardScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();

  // Header geometry — identical on every screen. See Safar TDD.
  const hTitleLH = 40 * Math.min(fontScale, 1.3);
  const hSubLH   = 17 * Math.min(fontScale, 1.6);
  const headerH  = insets.top + 40 + (hTitleLH - 10) + (hSubLH + 2);
  const [cards, setCards] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editCard, setEditCard] = useState(null);
  const [activeFilter, setActiveFilter] = useState("all");
  const [viewMode, setViewMode] = useState("cards");

  useEffect(() => { getBoardCards().then(list => setCards(list)).catch(() => {}); }, []);

  useEffect(() => {
    AsyncStorage.getItem("safar_board_view_v1")
      .then(v => { if (v === "list" || v === "cards") setViewMode(v); })
      .catch(() => {});
  }, []);

  const changeView = (mode) => {
    setViewMode(mode);
    AsyncStorage.setItem("safar_board_view_v1", mode).catch(() => {});
  };

  const addCard = async (card) => { const u = await addBoardCard(card); setCards(u); invalidateBoardCache(); setShowModal(false); };
  const updateCard = async (card) => { const u = await updateBoardCard(card); setCards(u); invalidateBoardCache(); setEditCard(null); setShowModal(false); };
  const deleteCard = async (id) => { const u = await deleteBoardCard(id); setCards(u); invalidateBoardCache(); };
  const toggleItem = async (cardId, itemId) => {
    const card = cards.find(c => c.id === cardId);
    if (!card) return;
    const updatedItems = (card.items || []).map(it => it.id === itemId ? { ...it, done: !it.done } : it);
    const u = await updateBoardCard({ ...card, items: updatedItems });
    setCards(u); invalidateBoardCache();
  };
  const toggleStar = async (id) => {
    const card = cards.find(c => c.id === id);
    if (!card) return;
    const ns = !isStarred(card);
    const u = await updateBoardCard({ ...card, starred: ns, pinned: ns });
    setCards(u); invalidateBoardCache();
  };

  const clearFavorites = () => {
    Alert.alert("Clear favorites?", "This will unstar all your favorited items. They will stay on your board.", [
      { text: "Cancel", style: "cancel" },
      { text: "Clear", onPress: async () => {
        const updated = cards.map(c => isStarred(c) ? { ...c, starred: false, pinned: false } : c);
        setCards(updated);
        for (const c of updated) { await updateBoardCard(c); }
        invalidateBoardCache();
      }},
    ]);
  };

  const clearBoard = () => {
    Alert.alert("Clear entire board?", "This will permanently remove all items from your board. This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Clear everything", style: "destructive", onPress: async () => {
        setCards([]);
        await AsyncStorage.setItem("safar_journey_board_v1", JSON.stringify([]));
        invalidateBoardCache();
      }},
    ]);
  };

  const openAdd = () => { setEditCard(null); setShowModal(true); };
  const openEdit = (card) => { setEditCard(card); setShowModal(true); };

  const handleTap = (card) => {
    if (card.type === "bookmark" && card.sourceType === "contact") {
      if (card.sourcePhone) { Linking.openURL("tel:" + card.sourcePhone); return; }
      navigation?.getParent?.()?.navigate?.("Connect", { screen: "MyContacts", params: { returnToTab: "Plan" } });
      return;
    }
    if (card.type === "bookmark" && card.sourceType === "dua" && card.sourceId) {
      const dua = getDuaById(card.sourceId);
      if (dua) { navigation?.navigate?.("DuaDetail", { dua, allDuas: [dua], currentIndex: 0 }); return; }
    }
    if (card.type === "bookmark" && card.sourceType === "media" && card.sourceUrl) { Linking.openURL(card.sourceUrl); return; }
    if (card.type === "link" && card.url) { Linking.openURL(card.url); return; }
    openEdit(card);
  };

  const counts = {};
  cards.forEach(c => { const k = getCardCategory(c); counts[k] = (counts[k] || 0) + 1; });

  const starredCount = cards.filter(isStarred).length;

  const filtered =
    activeFilter === "all"       ? cards :
    activeFilter === STARRED_KEY ? cards.filter(isStarred) :
    cards.filter(c => getCardCategory(c) === activeFilter);
  const sorted = [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" />
      <View style={[s.header, { height: headerH }]}>
        <HeaderPatternBg width={SW} />
        <View style={[s.headerTopRow, { paddingTop: insets.top + 2, height: insets.top + 30 }]}>
          <TouchableOpacity style={s.chipBtn} onPress={() => {
            const rt = route?.params?.returnToTab;
            if (rt) { navigation?.getParent?.()?.navigate?.(rt); } else { navigation?.goBack?.(); }
          }} hitSlop={{ top: 12, bottom: 12, left: 12, right: 24 }} activeOpacity={0.8}><CaretLeft size={18} color="#1A1410" weight="bold" /></TouchableOpacity>
          <TouchableOpacity style={s.addPill} onPress={openAdd} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }} activeOpacity={0.85}>
            <Plus size={16} color="#1A1410" weight="bold" /><Text style={s.addPillTxt}>Add</Text>
          </TouchableOpacity>
        </View>
        <View pointerEvents="none">
          <Text style={s.pageTitle} numberOfLines={1} maxFontSizeMultiplier={1.3}>My Favorites</Text>
        </View>
        <Text style={s.pageSub} numberOfLines={1} maxFontSizeMultiplier={1.6}>Pin what matters. Find it instantly.</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>
        {cards.length > 0 ? (
          <>
            <View style={s.filterRow}>
              <View style={{ flex: 1 }}>
                <FilterBar active={activeFilter} onSelect={setActiveFilter} counts={counts} starredCount={starredCount} />
              </View>
              <View style={s.viewToggle}>
                <TouchableOpacity
                  style={viewMode === "cards" ? [s.viewBtn, s.viewBtnOn] : s.viewBtn}
                  onPress={() => changeView("cards")}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  activeOpacity={0.8}
                >
                  <SquaresFour size={16} color={viewMode === "cards" ? "#FFFFFF" : "#8A7D6A"} weight="regular" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={viewMode === "list" ? [s.viewBtn, s.viewBtnOn] : s.viewBtn}
                  onPress={() => changeView("list")}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  activeOpacity={0.8}
                >
                  <Rows size={16} color={viewMode === "list" ? "#FFFFFF" : "#8A7D6A"} weight="regular" />
                </TouchableOpacity>
              </View>
            </View>
            {sorted.length > 0 ? (
              <CardList cards={sorted} onDelete={deleteCard} onToggle={toggleItem} onStar={toggleStar} onTap={handleTap} compact={viewMode === "list"} />
            ) : (
              <View style={s.emptyFilter}><Text style={s.emptyFilterTxt}>{activeFilter === STARRED_KEY
                ? "Nothing favorited yet. Tap the star on any card."
                : "No " + (CAT_MAP[activeFilter]?.label?.toLowerCase() || "items") + " on your board yet."}</Text></View>
            )}
            {activeFilter === STARRED_KEY && starredCount > 0 ? (
              <TouchableOpacity style={s.clearBoardBtn} onPress={clearFavorites}><Text style={s.clearFavsTxt}>Clear all favorites</Text></TouchableOpacity>
            ) : null}
          </>
        ) : (
          <View style={s.empty}>
            <Sparkle size={48} color="#C8A96A" weight="regular" />
            <Text style={s.emptyTitle}>Start building your board</Text>
            <Text style={s.emptySub}>{"Pin notes, checklists, duas, and links \u2014 everything for your journey in one place."}</Text>
            <TouchableOpacity style={s.emptyCta} onPress={openAdd} activeOpacity={0.88}><Text style={s.emptyCtaTxt}>Add your first item</Text></TouchableOpacity>
          </View>
        )}
        {cards.length === 0 ? (
          <View style={s.quoteCard}>
            <Text style={s.quoteArabic}>{"\u0648\u064E\u0642\u064F\u0644\u0652 \u0631\u064E\u0651\u0628\u0650\u064A \u0632\u0650\u062F\u0652\u0646\u0650\u064A \u0639\u0650\u0644\u0652\u0645\u064B\u0627"}</Text>
            <Text style={s.quoteText}>{"\u201CMy Lord, increase me in knowledge.\u201D"}</Text>
            <Text style={s.quoteRef}>{"\u2014 Surah Ta-Ha, 20:114"}</Text>
          </View>
        ) : null}
        {cards.length > 0 ? <TouchableOpacity style={s.clearBoardBtn} onPress={clearBoard}><Trash size={14} color="#C0504D" weight="regular" /><Text style={s.clearBoardTxt}>Clear entire board</Text></TouchableOpacity> : null}
        <View style={{ height: 40 }} />
      </ScrollView>

      <AddEditModal visible={showModal} editCard={editCard}
        onSave={editCard ? updateCard : addCard}
        onClose={() => { setShowModal(false); setEditCard(null); }}
        onDelete={deleteCard} />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F5F0E8" },
  header:       { position: "relative", overflow: "hidden", paddingHorizontal: 16, paddingBottom: 10, backgroundColor: "#4A5C48" },
  headerTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", position: "relative", zIndex: 2 },
  chipBtn:      { width: 28, height: 28, borderRadius: 14, backgroundColor: "#FDFAF4", alignItems: "center", justifyContent: "center" },
  addPill:      { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#FDFAF4", borderRadius: 22, paddingHorizontal: 14, paddingVertical: 0, height: 28 },
  addPillTxt:   { fontSize: 14, fontWeight: "600", color: "#1A1410" },
  pageTitle:    { fontFamily: SERIF, fontSize: 38, color: "#FDFAF4", textAlign: "center", marginTop: -10, position: "relative", zIndex: 2, lineHeight: 40 },
  pageSub:      { fontSize: 14, color: "#FDFAF4", textAlign: "center", marginTop: 2, position: "relative", zIndex: 2, lineHeight: 17, opacity: 0.82 },
  scroll:       { paddingTop: 16 },
  filterRow:    { flexDirection: "row", alignItems: "flex-start", paddingRight: 20, marginBottom: 16 },
  viewToggle:   { flexDirection: "row", gap: 4, backgroundColor: "#FDFAF4", borderRadius: 20, borderWidth: 1, borderColor: "#EDE4D4", padding: 3 },
  viewBtn:      { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  viewBtnOn:    { backgroundColor: "#4A5C48" },
  emptyFilter:    { alignItems: "center", paddingVertical: 32 },
  emptyFilterTxt: { fontSize: 15, color: "#8A7D6A" },
  empty:      { alignItems: "center", paddingHorizontal: 32, paddingTop: 40, paddingBottom: 24 },
  emptyTitle: { fontFamily: SERIF, fontSize: 24, color: "#1A1410", fontWeight: "600", marginTop: 16, marginBottom: 8, textAlign: "center" },
  emptySub:   { fontSize: 15, color: "#5C534A", textAlign: "center", lineHeight: 22, marginBottom: 24 },
  emptyCta:   { backgroundColor: "#4A5C48", borderRadius: 14, paddingHorizontal: 28, paddingVertical: 14 },
  emptyCtaTxt:{ fontSize: 15, fontWeight: "700", color: "#FFFFFF" },
  quoteCard:   { backgroundColor: "#FDFAF4", borderRadius: 20, borderWidth: 1, borderColor: "#EDE4D4", padding: 28, marginHorizontal: 20, marginTop: 8, alignItems: "center", shadowColor: "#2A1F0E", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  quoteArabic: { fontSize: 22, color: "#1A1410", textAlign: "center", lineHeight: 38, marginBottom: 12 },
  quoteText:   { fontFamily: SERIF, fontSize: 16, color: "#5C534A", textAlign: "center", fontStyle: "italic", lineHeight: 24, marginBottom: 8 },
  quoteRef:    { fontSize: 13, color: "#8A7D6A", fontWeight: "500" },
  clearBoardBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 16, marginTop: 8 },
  clearBoardTxt: { fontSize: 14, color: "#C0504D", fontWeight: "500" },
  clearFavsTxt:  { fontSize: 14, color: "#8A7D6A", fontWeight: "500" },
});
