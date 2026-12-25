/**
 * GroupsScreen.jsx — Safar
 * Groups list — calm card list, one row per group with member count and
 * latest milestone preview. Tap a group to open GroupDetailScreen.
 *
 * Rebuilt 2026-07-23: separated from the old single-screen tabs+feed layout
 * (which is now GroupDetailScreen's job). No per-group color — one
 * consistent style, per design decision this session.
 *
 * Coding rules: StyleSheet.create at module level, literal hex only.
 * No && in style arrays — ternaries only. Phosphor icons used here
 * (CaretLeft, CaretRight, Plus, UsersThree) are already proven elsewhere
 * in this codebase (ConnectHubScreen.jsx).
 */
import React, { useState, useEffect, useCallback } from "react";
import {
  View, Text, Image, ScrollView, TouchableOpacity, TextInput, StyleSheet,
  Modal, ActivityIndicator, KeyboardAvoidingView, Platform, Alert, Dimensions, useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { CaretLeft, CaretRight, Plus, UsersThree, Camera } from "phosphor-react-native";
import HeaderPatternBg from "../HeaderPatternBg";
import { UserAvatar } from "./ConnectionsScreen";
import {
  getCurrentUser, subscribeToUserGroups, createGroup, joinGroupByCode,
} from "../firebase";
import { getAllGroupMeta, isWelcomeGroupDismissed, setGroupMeta } from "../groupMetaStore";
import { AVATARS, getAvatarSrc } from "../avatars";

const SERIF = "SourceSerif4-Regular";
const { width: SW } = Dimensions.get("window");

// ── Palette (literal hex — never theme tokens) ─────────────────────────────
const PAGE_BG    = "#F5F0E8";
const CARD_BG    = "#FDFAF4";
const TEXT       = "#1A1410";
const TEXT_SEC   = "#8A7D6A";
const TEXT_MUTED = "#5C534A";
const BORDER     = "#DDD5C0";
const DIVIDER    = "#EDE4D4";
const SAGE       = "#4A5C48";
const CONNECT    = "#584260"; // Connect pillar identity color — used for the
                               // solid default group-icon box, same convention
                               // Tools uses its own pillar color for row icons

// ── Demo data — shown until real Firebase groups exist. firebase.js is
// currently fully stubbed (subscribeToUserGroups always returns []), so
// this is what every user sees today, not just an empty-state fallback.
// Two groups here on purpose: one you own, one you were added to, so the
// My Groups / Shared with Me toggle actually has something to filter. ──────
const EX_MILESTONES = [
  { author: "Ahmed Al-Rashid", text: "Completed Tawaf al-Qudum, alhamdulillah", time: "2h ago" },
  { author: "Fatima Hassan",   text: "Making dua at Maqam Ibrahim right now", time: "4h ago" },
  { author: "Maryam Khan",     text: "First time seeing the Kaaba. Subhanallah.", time: "6h ago" },
];
const INIT_GROUPS = [
  { id: "ex1", name: "Our Pilgrimage Family", memberUids: ["u1","u2","u3","u4"], isExample: true, ownerUid: "u4" },
  { id: "ex2", name: "Riyadh Travel Group",   memberUids: ["u2","u4","u5","u6"], isExample: true, ownerUid: "u2" },
];

const WELCOME_GROUP = {
  id: "safar-welcome",
  name: "Welcome to Safar",
  memberUids: ["safar", "u4"],
  isExample: true,
  isWelcome: true,
  ownerUid: "u4",
};

// Member uid -> display name, for the avatar stack on each card (demo data;
// real groups will carry member names once Firebase is live).
const EX_MEMBERS = {
  u1: "Fatima Hassan", u2: "Ahmed Al-Rashid", u3: "Maryam Khan",
  u4: "You", u5: "Yusuf Ibrahim", u6: "Amina Bello", safar: "Safar",
};
function uidToName(uid) { return EX_MEMBERS[uid] ?? "Member"; }

// ── Group avatar — icon (default), initials, or a chosen photo. Mirrors
// GroupDetailScreen's GroupAvatar; duplicated rather than shared since it's
// ~15 lines and both files already read from the same groupMetaStore. ────────
function GroupAvatar({ meta, name, size = 48 }) {
  if (meta?.avatarMode === "photo" && meta?.photoUri) {
    return <Image source={{ uri: meta.photoUri }} style={{ width: size, height: size, borderRadius: size / 2 }} />;
  }
  if (meta?.avatarMode === "avatar" && meta?.avatarKey) {
    const src = getAvatarSrc(meta.avatarKey);
    if (src) {
      return <Image source={src} style={{ width: size, height: size, borderRadius: size / 2 }} />;
    }
  }
  if (meta?.avatarMode === "initials") {
    const initials = (name || "").trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase()).join("") || "S";
    return (
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: "#C8A96A", alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontSize: size * 0.38, fontWeight: "700", color: "#FFFFFF" }}>{initials}</Text>
      </View>
    );
  }
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: CONNECT, alignItems: "center", justifyContent: "center" }}>
      <UsersThree size={size * 0.46} color="#C8A96A" weight="regular" />
    </View>
  );
}

// ── Member avatar stack ───────────────────────────────────────────────────────
function MemberStack({ uids, max = 4 }) {
  const list = uids ?? [];
  const shown = list.slice(0, max);
  const extra = list.length - shown.length;
  if (shown.length === 0) return null;
  return (
    <View style={styles.stackRow}>
      {shown.map((uid, i) => (
        <View key={uid} style={i === 0 ? styles.stackAvatar : styles.stackAvatarOverlap}>
          <UserAvatar name={uidToName(uid)} size={28} />
        </View>
      ))}
      {extra > 0 ? (
        <View style={styles.stackMore}>
          <Text style={styles.stackMoreTxt}>+{extra}</Text>
        </View>
      ) : null}
    </View>
  );
}

// ── Group card ──────────────────────────────────────────────────────────────
function GroupCard({ group, meta, name, memberCount, latest, onPress }) {
  return (
    <TouchableOpacity style={group.isWelcome ? [styles.card, styles.cardWelcome] : styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.cardIcon}>
        <GroupAvatar meta={meta} name={name} size={48} />
      </View>
      <View style={styles.cardInfo}>
        <View style={styles.cardNameRow}>
          <Text style={styles.cardName} numberOfLines={1}>{name}</Text>
          {group.isWelcome ? (
            <View style={styles.startBadge}><Text style={styles.startBadgeTxt}>START HERE</Text></View>
          ) : null}
        </View>
        {latest ? (
          <Text style={styles.cardPreview} numberOfLines={1}>
            {latest.author.split(" ")[0]}: {latest.text}
          </Text>
        ) : (
          <Text style={styles.cardPreviewEmpty}>No milestones yet</Text>
        )}
        <View style={styles.cardBottomRow}>
          <MemberStack uids={group.memberUids ?? group.members ?? []} />
          {latest ? <Text style={styles.cardTime}>{latest.time}</Text> : null}
        </View>
      </View>
      <CaretRight size={18} color={BORDER} weight="bold" />
    </TouchableOpacity>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function GroupsScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();

  // Header geometry — identical on every screen. See Safar TDD.
  const hTitleLH = 40 * Math.min(fontScale, 1.3);
  const hSubLH   = 17 * Math.min(fontScale, 1.6);
  const headerH  = insets.top + 40 + (hTitleLH - 10) + (hSubLH + 2);
  const currentUser = getCurrentUser();

  const [realGroups, setRealGroups] = useState([]);
  const [exGroups] = useState(INIT_GROUPS);
  const [metaMap,    setMetaMap]    = useState({});
  const [filter,     setFilter]     = useState("mine"); // "mine" | "shared"
  const [showAdd,    setShowAdd]    = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin,   setShowJoin]   = useState(false);
  const [newName,    setNewName]    = useState("");
  const [joinCode,   setJoinCode]   = useState("");
  const [joinLoading,setJoinLoading]= useState(false);
  const [joinError,  setJoinError]  = useState("");
  const [creating,   setCreating]   = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [newAvatarMode, setNewAvatarMode] = useState("icon");
  const [newPhotoUri,   setNewPhotoUri]   = useState(null);
  const [newAvatarKey,  setNewAvatarKey]  = useState(null);

  useEffect(() => {
    if (!currentUser?.uid) return;
    return subscribeToUserGroups(currentUser.uid, setRealGroups);
  }, [currentUser?.uid]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getAllGroupMeta().then(m => { if (active) setMetaMap(m); });
      isWelcomeGroupDismissed().then(d => { if (active) setShowWelcome(!d); });
      return () => { active = false; };
    }, [])
  );

  const usingEx = realGroups.length === 0;
  const allGroups = usingEx ? exGroups : realGroups;
  const groups = allGroups.filter(g =>
    filter === "mine" ? g.ownerUid === (currentUser?.uid ?? "u4") : g.ownerUid !== (currentUser?.uid ?? "u4")
  );
  const displayGroups = (filter === "mine" && showWelcome) ? [WELCOME_GROUP, ...groups] : groups;

  const memberCountFor = (g) => (g.memberUids ?? g.members ?? []).length;
  // Real groups don't have a fetched "latest milestone" on the list screen
  // yet — that would mean subscribing per group here, which is wasteful.
  // Shows once a group has actually been opened and posted to, or once
  // real Firebase is wired with a proper "latest milestone" query.
  const latestFor = (g) => {
    if (g.isWelcome) return { author: "Safar", text: "Welcome! Tap to see how groups work.", time: "now" };
    return g.id === "ex1" ? EX_MILESTONES[0] : null;
  };

  const pickCreatePhoto = async () => {
    try {
      const ImagePicker = require("expo-image-picker");
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) { Alert.alert("Permission needed", "Allow photo access to set a group photo."); return; }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.8 });
      if (!result.canceled && result.assets?.[0]) { setNewPhotoUri(result.assets[0].uri); setNewAvatarMode("photo"); setNewAvatarKey(null); }
    } catch (_) {
      Alert.alert("Coming soon", "Custom group photos will be available in the full app release.");
    }
  };

  const resetCreate = () => { setNewName(""); setNewAvatarMode("icon"); setNewPhotoUri(null); setNewAvatarKey(null); };

  const doCreate = async () => {
    if (!newName.trim() || creating) return;
    const uid = currentUser?.uid;
    if (!uid) { Alert.alert("One moment", "Still connecting — please try again in a second."); return; }
    setCreating(true);
    const avatarPatch = { avatarMode: newAvatarMode };
    if (newAvatarMode === "photo" && newPhotoUri) avatarPatch.photoUri = newPhotoUri;
    if (newAvatarMode === "avatar" && newAvatarKey) avatarPatch.avatarKey = newAvatarKey;
    const created = await createGroup(uid, newName.trim()).catch(() => null);
    const id = created?.id;
    if (id) {
      await setGroupMeta(id, avatarPatch);
      setMetaMap(prev => ({ ...prev, [id]: { ...(prev[id] ?? {}), ...avatarPatch } }));
    } else {
      Alert.alert("Couldn't create group", "Something went wrong saving your group. Please try again.");
    }
    resetCreate();
    setCreating(false);
    setShowCreate(false);
  };

  const doJoin = async () => {
    if (!joinCode.trim() || joinLoading) return;
    setJoinLoading(true);
    setJoinError("");
    try {
      const result = await joinGroupByCode(joinCode, currentUser?.uid, currentUser?.displayName);
      setJoinCode("");
      setShowJoin(false);
      Alert.alert("Joined!", `You've joined "${result.name}". Welcome to the group.`);
    } catch (e) {
      setJoinError(e.message ?? "Code not found. Check and try again.");
    } finally {
      setJoinLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      {/* ── Sage Ornate Header — matches CalendarScreen's real implementation ── */}
      <View style={[styles.header, { height: headerH }]}>
        <HeaderPatternBg width={SW} />
        <View style={[styles.headerTopRow, { paddingTop: insets.top + 2, height: insets.top + 30 }]}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => { const returnToTab = route?.params?.returnToTab; if (returnToTab) { navigation?.getParent?.()?.navigate?.(returnToTab); } else { navigation?.goBack?.(); } }} hitSlop={{ top:12, bottom:12, left:12, right:24 }} activeOpacity={0.8}>
            <CaretLeft size={18} color="#1A1712" weight="bold" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn} onPress={() => setShowAdd(true)} hitSlop={{ top:12, bottom:12, left:24, right:12 }} activeOpacity={0.8}>
            <Plus size={18} color="#1A1712" weight="bold" />
          </TouchableOpacity>
        </View>
        <View pointerEvents="none">
          <Text style={styles.headerTitle} numberOfLines={1} maxFontSizeMultiplier={1.3}>Groups</Text>
        </View>
        <Text style={styles.headerSub} numberOfLines={1} maxFontSizeMultiplier={1.6}>Stay close to the people you're travelling with</Text>
      </View>

      {/* ── My Groups / Shared with Me ── */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={filter === "mine" ? [styles.filterPill, styles.filterPillActive] : styles.filterPill}
          onPress={() => setFilter("mine")}
          activeOpacity={0.8}
        >
          <Text style={filter === "mine" ? [styles.filterTxt, styles.filterTxtActive] : styles.filterTxt}>My Groups</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={filter === "shared" ? [styles.filterPill, styles.filterPillActive] : styles.filterPill}
          onPress={() => setFilter("shared")}
          activeOpacity={0.8}
        >
          <Text style={filter === "shared" ? [styles.filterTxt, styles.filterTxtActive] : styles.filterTxt}>Shared with Me</Text>
        </TouchableOpacity>
      </View>

      {displayGroups.length > 0 ? (
        <View style={styles.createWrap}>
          <TouchableOpacity style={styles.createBtn} onPress={() => setShowCreate(true)} activeOpacity={0.88}>
            <Plus size={18} color="#FFFFFF" weight="bold" />
            <Text style={styles.createBtnTxt}>Create a group</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {usingEx ? (
          <View style={styles.notice}>
            <Text style={styles.noticeTxt}>Sample groups shown. Create your own to get started.</Text>
          </View>
        ) : null}

        {displayGroups.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <UsersThree size={36} color={SAGE} weight="regular" />
            </View>
            <Text style={styles.emptyTitle}>
              {filter === "mine" ? "Start your first group" : "Nothing shared yet"}
            </Text>
            <Text style={styles.emptyBody}>
              {filter === "mine"
                ? "Create a group to coordinate with your travel party — share milestones, duas and key contacts in one place."
                : "When someone adds you to their group, it will appear here."}
            </Text>
            {filter === "mine" ? (
              <>
                <TouchableOpacity style={styles.emptyPrimary} onPress={() => setShowCreate(true)} activeOpacity={0.88}>
                  <Plus size={16} color="#FFFFFF" weight="bold" />
                  <Text style={styles.emptyPrimaryTxt}>Create a group</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.emptySecondary} onPress={() => setShowJoin(true)} activeOpacity={0.8}>
                  <Text style={styles.emptySecondaryTxt}>Join with a code</Text>
                </TouchableOpacity>
              </>
            ) : null}
          </View>
        ) : null}

        {displayGroups.map(g => (
          <GroupCard
            key={g.id}
            group={g}
            meta={metaMap[g.id]}
            name={metaMap[g.id]?.name ?? g.name}
            memberCount={memberCountFor(g)}
            latest={latestFor(g)}
            onPress={() => navigation?.navigate?.("GroupDetail", { group: g, allGroups })}
          />
        ))}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Add action sheet — Create or Join */}
      <Modal visible={showAdd} transparent animationType="fade">
        <View style={styles.overlay}>
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => setShowAdd(false)} />
          <View style={styles.addSheet}>
            <TouchableOpacity style={styles.addOption} onPress={() => { setShowAdd(false); setShowCreate(true); }} activeOpacity={0.8}>
              <Text style={styles.addOptionTxt}>Create a group</Text>
            </TouchableOpacity>
            <View style={styles.addDivider} />
            <TouchableOpacity style={styles.addOption} onPress={() => { setShowAdd(false); setShowJoin(true); }} activeOpacity={0.8}>
              <Text style={styles.addOptionTxt}>Join with a code</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Create group modal */}
      <Modal visible={showCreate} transparent animationType="slide">
        <KeyboardAvoidingView style={{ flex:1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <View style={styles.backdrop}>
            <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => { setShowCreate(false); resetCreate(); }} />
            <View style={styles.sheet}>
              <View style={styles.handle} />
              <Text style={styles.mTitle}>New group</Text>
              <View style={styles.createAvatarBlock}>
                <GroupAvatar meta={{ avatarMode: newAvatarMode, photoUri: newPhotoUri, avatarKey: newAvatarKey }} name={newName} size={64} />
                <Text style={styles.createAvatarLabel}>Choose an avatar</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickScroll} contentContainerStyle={styles.pickRow}>
                <View style={styles.pickItemCol}>
                  <TouchableOpacity
                    style={newAvatarMode === "initials" ? [styles.pickCircle, styles.pickCircleOn] : styles.pickCircle}
                    onPress={() => { setNewAvatarMode("initials"); setNewPhotoUri(null); setNewAvatarKey(null); }}
                    activeOpacity={0.8}
                  >
                    <View style={styles.pickInitialsBox}>
                      <Text style={styles.pickInitialsTxt}>{(newName || "").trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase()).join("") || "S"}</Text>
                    </View>
                  </TouchableOpacity>
                  <Text style={styles.pickItemLabel}>Initials</Text>
                </View>
                <View style={styles.pickItemCol}>
                  <TouchableOpacity
                    style={newAvatarMode === "photo" ? [styles.pickCircle, styles.pickCircleOn] : styles.pickCircle}
                    onPress={pickCreatePhoto}
                    activeOpacity={0.8}
                  >
                    {newPhotoUri ? (
                      <Image source={{ uri: newPhotoUri }} style={styles.pickImg} />
                    ) : (
                      <View style={styles.pickPhotoBox}><Camera size={20} color="#8A7D6A" weight="regular" /></View>
                    )}
                  </TouchableOpacity>
                  <Text style={styles.pickItemLabel}>Photo</Text>
                </View>
                <View style={styles.pickItemCol}>
                  <TouchableOpacity
                    style={newAvatarMode === "icon" ? [styles.pickCircle, styles.pickCircleOn] : styles.pickCircle}
                    onPress={() => { setNewAvatarMode("icon"); setNewPhotoUri(null); setNewAvatarKey(null); }}
                    activeOpacity={0.8}
                  >
                    <View style={styles.pickIconBox}><UsersThree size={22} color="#C8A96A" weight="regular" /></View>
                  </TouchableOpacity>
                  <Text style={styles.pickItemLabel}>Icon</Text>
                </View>
                {AVATARS.map(a => {
                  const sel = newAvatarMode === "avatar" && newAvatarKey === a.key;
                  return (
                    <View key={a.key} style={styles.pickItemCol}>
                      <TouchableOpacity
                        style={sel ? [styles.pickCircle, styles.pickCircleOn] : styles.pickCircle}
                        onPress={() => { setNewAvatarMode("avatar"); setNewAvatarKey(a.key); setNewPhotoUri(null); }}
                        activeOpacity={0.8}
                      >
                        <Image source={a.src} style={styles.pickImg} />
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </ScrollView>
              <TextInput
                style={styles.input}
                placeholder="e.g. Family Hajj 2026"
                placeholderTextColor={TEXT_MUTED}
                value={newName}
                onChangeText={setNewName}
                autoFocus
                returnKeyType="done"
              />
              <View style={styles.btnRow}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => { setShowCreate(false); resetCreate(); }}>
                  <Text style={styles.cancelTxt}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={(!newName.trim() || creating) ? [styles.submitBtn, styles.submitDim] : styles.submitBtn}
                  onPress={doCreate}
                  disabled={!newName.trim() || creating}
                >
                  {creating ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.submitTxt}>Create</Text>}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Join group modal */}
      <Modal visible={showJoin} transparent animationType="slide">
        <KeyboardAvoidingView style={{ flex:1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <View style={styles.backdrop}>
            <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => { setShowJoin(false); setJoinCode(""); setJoinError(""); }} />
            <View style={styles.sheet}>
              <View style={styles.handle} />
              <Text style={styles.mTitle}>Join a group</Text>
              <Text style={styles.mSub}>Enter the 6-character invite code shared with you.</Text>
              <TextInput
                style={joinError ? [styles.input, styles.codeInput, styles.inputError] : [styles.input, styles.codeInput]}
                placeholder="e.g. A4BK7R"
                placeholderTextColor={TEXT_MUTED}
                value={joinCode}
                onChangeText={t => { setJoinCode(t.toUpperCase().slice(0, 6)); setJoinError(""); }}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={6}
                autoFocus
                returnKeyType="join"
                onSubmitEditing={doJoin}
              />
              {joinError ? <Text style={styles.joinError}>{joinError}</Text> : null}
              <View style={styles.btnRow}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => { setShowJoin(false); setJoinCode(""); setJoinError(""); }}>
                  <Text style={styles.cancelTxt}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={(!joinCode.trim() || joinLoading) ? [styles.submitBtn, styles.submitDim] : styles.submitBtn}
                  onPress={doJoin}
                  disabled={!joinCode.trim() || joinLoading}
                >
                  {joinLoading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.submitTxt}>Join group</Text>}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex:1, backgroundColor:PAGE_BG },

  header: { backgroundColor:SAGE, position:"relative", overflow:"hidden", paddingHorizontal:16, paddingBottom:10 },
  headerTopRow: { flexDirection:"row", alignItems:"center", justifyContent:"space-between" },
  headerBtn: { width:28, height:28, borderRadius:14, backgroundColor:CARD_BG, borderWidth:1, borderColor:"#D4D0CA", alignItems:"center", justifyContent:"center" },
  headerTitle: { fontFamily:SERIF, fontSize:38, color:CARD_BG, textAlign:"center", marginTop:-10, lineHeight:40 },
  headerSub: { fontSize:14, color:"#FDFAF4", textAlign:"center", marginTop:2, lineHeight:17, opacity:0.82 },

  filterRow: { flexDirection:"row", gap:8, backgroundColor:PAGE_BG, paddingHorizontal:16, paddingTop:16, paddingBottom:4 },
  filterPill: { flex:1, alignItems:"center", paddingVertical:10, borderRadius:20, backgroundColor:CARD_BG, borderWidth:1, borderColor:BORDER },
  filterPillActive: { backgroundColor:"#C8A96A", borderColor:"#C8A96A" },
  filterTxt: { fontSize:14, fontWeight:"600", color:TEXT_MUTED },
  filterTxtActive:  { color:"#4A3410" },

  scroll: { paddingHorizontal:16, paddingTop:16 },

  notice: { backgroundColor:"#EEE4CB", borderRadius:12, borderWidth:1, borderColor:"#DDD0A8", padding:14, marginBottom:12 },
  noticeTxt: { fontSize:13, color:"#6B5020", fontWeight:"500", lineHeight:19 },


  card: {
    flexDirection:"row", alignItems:"center", backgroundColor:CARD_BG, borderRadius:16,
    borderWidth:1, borderColor:BORDER, padding:14, marginBottom:10,
    shadowColor:"#2A1F0E", shadowOffset:{ width:0, height:2 }, shadowOpacity:0.08, shadowRadius:8, elevation:3,
  },
  cardIcon: { marginRight:14 },
  cardInfo: { flex:1, marginRight:8 },
  cardName: { fontSize:17, fontWeight:"700", color:TEXT, flexShrink:1 },
  cardPreview: { fontSize:14, color:TEXT_MUTED, marginBottom:3 },
  cardPreviewEmpty: { fontSize:14, color:TEXT_SEC, fontStyle:"italic", marginBottom:3 },
  cardMeta: { fontSize:12, color:TEXT_SEC },

  cardBottomRow: { flexDirection:"row", alignItems:"center", gap:8, marginTop:4 },
  cardTime: { fontSize:12, color:TEXT_SEC },
  stackRow: { flexDirection:"row", alignItems:"center" },
  stackAvatar: { borderWidth:2, borderColor:CARD_BG, borderRadius:16 },
  stackAvatarOverlap: { borderWidth:2, borderColor:CARD_BG, borderRadius:16, marginLeft:-10 },
  stackMore: { width:28, height:28, borderRadius:14, backgroundColor:"#EDE4D4", borderWidth:2, borderColor:CARD_BG, marginLeft:-10, alignItems:"center", justifyContent:"center" },
  stackMoreTxt: { fontSize:11, fontWeight:"700", color:TEXT_MUTED },

  cardWelcome: { borderColor:"#C8A96A", borderWidth:1.5 },
  cardNameRow: { flexDirection:"row", alignItems:"center", gap:8, marginBottom:3 },
  startBadge: { backgroundColor:"#C8A96A", borderRadius:6, paddingHorizontal:7, paddingVertical:2 },
  startBadgeTxt: { fontSize:9, fontWeight:"700", letterSpacing:0.8, color:"#4A3410" },

  createWrap: { paddingHorizontal:16, paddingTop:8, paddingBottom:4 },
  createBtn: { flexDirection:"row", alignItems:"center", justifyContent:"center", gap:8, backgroundColor:SAGE, borderRadius:14, paddingVertical:13 },
  createBtnTxt: { fontSize:15, fontWeight:"700", color:"#FFFFFF" },

  emptyState: { alignItems:"center", paddingTop:48, paddingHorizontal:32 },
  emptyIcon: { width:72, height:72, borderRadius:36, backgroundColor:"#4A5C4814", alignItems:"center", justifyContent:"center", marginBottom:16 },
  emptyTitle: { fontFamily:SERIF, fontSize:20, color:TEXT, marginBottom:8, textAlign:"center" },
  emptyBody: { fontSize:14, color:TEXT_MUTED, textAlign:"center", lineHeight:21, marginBottom:20 },
  emptyPrimary: { flexDirection:"row", alignItems:"center", justifyContent:"center", gap:8, backgroundColor:SAGE, borderRadius:14, paddingVertical:13, paddingHorizontal:28, marginBottom:10 },
  emptyPrimaryTxt: { fontSize:15, fontWeight:"700", color:"#FFFFFF" },
  emptySecondary: { paddingVertical:10, paddingHorizontal:20 },
  emptySecondaryTxt: { fontSize:14, fontWeight:"600", color:SAGE },

  overlay: { flex:1, backgroundColor:"rgba(26,20,16,0.4)", justifyContent:"center", alignItems:"center" },
  addSheet: { backgroundColor:CARD_BG, borderRadius:16, borderWidth:1, borderColor:BORDER, width:240, overflow:"hidden" },
  addOption: { paddingVertical:16, alignItems:"center" },
  addOptionTxt: { fontSize:16, color:TEXT, fontWeight:"500" },
  addDivider: { height:1, backgroundColor:DIVIDER },

  backdrop: { flex:1, backgroundColor:"rgba(26,20,16,0.4)", justifyContent:"flex-end" },
  sheet: { backgroundColor:CARD_BG, borderTopLeftRadius:24, borderTopRightRadius:24, padding:20, paddingBottom:32 },
  handle: { width:36, height:4, borderRadius:2, backgroundColor:BORDER, alignSelf:"center", marginBottom:16 },
  mTitle: { fontFamily:SERIF, fontSize:20, color:TEXT, marginBottom:4 },
  mSub: { fontSize:14, color:TEXT_MUTED, marginBottom:14 },
  input: { backgroundColor:PAGE_BG, borderRadius:12, borderWidth:1, borderColor:BORDER, padding:14, fontSize:16, color:TEXT, marginBottom:16 },
  createAvatarBlock: { alignItems:"center", gap:8, marginBottom:12 },
  createAvatarLabel: { fontSize:12, fontWeight:"600", letterSpacing:0.5, color:TEXT_SEC, textTransform:"uppercase" },
  pickScroll: { marginBottom:16 },
  pickRow: { gap:10, paddingVertical:2, paddingRight:4, alignItems:"flex-start" },
  pickItemCol: { alignItems:"center", gap:6, width:54 },
  pickItemLabel: { fontSize:11, fontWeight:"600", color:TEXT_SEC },
  pickCircle: { width:52, height:52, borderRadius:26, overflow:"hidden", borderWidth:2, borderColor:"transparent" },
  pickCircleOn: { borderColor:SAGE },
  pickIconBox: { width:"100%", height:"100%", backgroundColor:CONNECT, alignItems:"center", justifyContent:"center" },
  pickInitialsBox: { width:"100%", height:"100%", backgroundColor:"#C8A96A", alignItems:"center", justifyContent:"center" },
  pickInitialsTxt: { fontSize:17, fontWeight:"700", color:"#FFFFFF" },
  pickPhotoBox: { width:"100%", height:"100%", backgroundColor:PAGE_BG, alignItems:"center", justifyContent:"center" },
  pickImg: { width:"100%", height:"100%" },
  codeInput: { fontFamily:SERIF, fontSize:22, textAlign:"center", letterSpacing:6 },
  inputError: { borderColor:"#C24A4A" },
  joinError: { fontSize:13, color:"#C24A4A", textAlign:"center", marginTop:-8, marginBottom:14 },
  btnRow: { flexDirection:"row", gap:10 },
  cancelBtn: { flex:1, borderRadius:12, borderWidth:1, borderColor:BORDER, paddingVertical:14, alignItems:"center", backgroundColor:PAGE_BG },
  cancelTxt: { fontSize:16, color:TEXT },
  submitBtn: { flex:1, borderRadius:12, backgroundColor:SAGE, paddingVertical:14, alignItems:"center" },
  submitDim: { opacity:0.4 },
  submitTxt: { fontSize:16, color:"#FFFFFF", fontWeight:"600" },
});
