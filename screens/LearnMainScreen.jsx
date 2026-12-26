import React, { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View, Text, Image, ScrollView, TouchableOpacity, StyleSheet, Share,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ExploreTiles from "../components/ExploreTiles";
import LessonsCard from "../components/LessonsCard";
import { LESSONS } from "../content/lessons";
import { getAllLessonProgress } from "../lessonProgressStore";
import {
  CaretLeft, CaretRight, ArrowSquareOut,
  Compass, Cube, BookOpen, MapPin, Books,
  MagnifyingGlass,
  Star,
} from "phosphor-react-native";

const SERIF = "SourceSerif4-Regular";
const ICON_BG = "#2D4F32";
const HEADER_IMAGE = require("../assets/hub-headers/learn-header.png");
const GRADIENT = ["transparent", "transparent", "rgba(28,43,30,0.68)", "rgba(28,43,30,0.96)"];
const GRADIENT_LOCS = [0, 0.44, 0.72, 1];

const GUIDES = [
  {
    key: "umrah", label: "Umrah Guide", sub: "Every step of Umrah, in order",
    nav: "stack", target: "UmrahGuide",
    image: require("../assets/umrah_guide_card.png"),
    tags: ["Guide", "Duas", "Map", "Checklist"],
  },
  {
    key: "hajj", label: "Hajj Guide", sub: "The full pilgrimage, day by day",
    nav: "stack", target: "HajjGuide",
    image: require("../assets/hajj_guide_card.jpg"),
    tags: ["Guide", "Duas", "Map", "Checklist"],
  },
];

// "Explore your pilgrimage" tiles — Umrah/Hajj guides are omitted here since they sit at the top of Learn.
const EXPLORE_TILES = [
  { label: "Practice", subtitle: "Rehearse the rituals",    circleColor: "#2D4A34", image: require("../assets/explore_cards/practice.png"),
    go: (navigation) => navigation?.getParent?.()?.navigate?.("Practice", { screen: "PracticeMain" }) },
  { label: "Ziyarah",  subtitle: "Historical places to visit", circleColor: "#2D4A34", image: require("../assets/explore_cards/ziyarah.png"),
    go: (navigation) => navigation.navigate("SacredPlaces") },
  { label: "Pilgrimage Duas", subtitle: "Duas for each step", circleColor: "#2D4A34", image: require("../assets/explore_cards/duas.png"),
    go: (navigation) => navigation.navigate("PilgrimageDuas") },
  { label: "Media",    subtitle: "Watch and listen",        circleColor: "#2D4A34", image: require("../assets/explore_cards/media.png"),
    go: (navigation) => navigation.navigate("Media") },
];

const ROWS = [
  { key: "expect", Icon: BookOpen, label: "What to Expect", sub: "Crowds, climate, what it really feels like", nav: "stack", target: "WhatToExpect" },
  { key: "sacred",     Icon: MapPin,   label: "Ziyarah",             sub: "Historical places to visit",                 nav: "stack", target: "SacredPlaces"      },
  { key: "dualib",     Icon: Books,    label: "Dua Library",         sub: "Supplications for every moment",             nav: "tab",   tab: "Practice", screen: "MyDuas" },
  { key: "references", Icon: Books,    label: "Islamic References",  sub: "Trusted scholarly sources",                  nav: "stack", target: "IslamicReferences" },
];

// Shown after the Dua Library row. LessonList falls back to Umrah when `guide`
// is missing, so each card must pass its own.
const LESSON_CARDS = [
  { guide: "umrah", title: "Umrah Lessons", image: require("../assets/kaaba_crop.jpg"), photo: false },
  { guide: "hajj",  title: "Hajj Lessons",  image: require("../assets/mina.jpg"),       photo: true  },
];

// A lesson is read once its last page has been reached, as on the lesson list.
function lessonsSubtitle(guide, progress) {
  const lessons = Object.values(LESSONS).filter((l) => l.guide === guide);
  const read = lessons.filter((l) => progress[l.id]?.furthestIndex >= l.blocks.length - 1).length;
  const count = lessons.length + " lessons";
  if (read === 0) return count;
  return count + " \u00B7 " + (read === lessons.length ? "all read" : read + " read");
}

function goRow(item, navigation) {
  if (item.soon) return;
  if (item.nav === "share") {
    Share.share({
      message: "Join me on Safar — the companion app for Hajj & Umrah. Download here: https://safar.app (link coming soon)",
      title: "Join me on Safar",
    });
    return;
  }
  if (item.nav === "tab") {
    navigation?.getParent?.()?.navigate?.(item.tab, {
      screen: item.screen,
      initial: false,
      params: { returnToTab: "Learn" },
    });
    return;
  }
  if (item.params) {
    navigation.navigate(item.target, item.params);
    return;
  }
  navigation.navigate(item.target);
}

export default function LearnMainScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [lessonProgress, setLessonProgress] = useState({});

  // On focus, so lessons read since this screen last showed are counted.
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      getAllLessonProgress().then((p) => { if (!cancelled) setLessonProgress(p); });
      return () => { cancelled = true; };
    }, [])
  );

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Image
          source={HEADER_IMAGE}
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
          resizeMode="cover"
          fadeDuration={0}
        />
        <LinearGradient
          colors={GRADIENT}
          locations={GRADIENT_LOCS}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <TouchableOpacity
          style={[styles.backBtn, { top: insets.top + 14 }]}
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
        >
          <CaretLeft size={18} color="#FFFFFF" weight="bold" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.searchBtn, { top: insets.top + 14 }]}
          onPress={() => navigation.navigate("Search")}
          activeOpacity={0.8}
        >
          <MagnifyingGlass size={18} color="#FFFFFF" weight="bold" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.favBtn, { top: insets.top + 14 }]}
          onPress={() => navigation?.getParent?.()?.navigate?.("Plan", { screen: "MyBoard", params: { returnToTab: "Learn" } })}
          activeOpacity={0.8}
        >
          <Star size={18} color="#FFFFFF" weight="regular" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <View style={styles.titleRow}>
            <View style={styles.iconBadge}>
              <BookOpen size={22} color="#C8A96A" weight="regular" />
            </View>
            <Text style={styles.headerTitle}>{"Learn"}</Text>
          </View>
          <Text style={styles.headerSub}>{"Understand every step before you go — at your own pace."}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {GUIDES.map((item) => (
          <TouchableOpacity
            key={item.key}
            style={styles.guideCard}
            activeOpacity={0.9}
            onPress={() => goRow(item, navigation)}
          >
            <Image source={item.image} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
            <LinearGradient
              colors={["transparent", "rgba(20,16,10,0.80)"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={StyleSheet.absoluteFillObject}
            />
            <View style={styles.guideCardInner}>
              <Text style={styles.guideCardTitle}>{item.label}</Text>
              <Text style={styles.guideCardSub}>{item.sub}</Text>
              <View style={styles.tagRow}>
                {item.tags.map((t) => (
                  <View key={t} style={styles.tagPill}>
                    <Text style={styles.tagPillText}>{t}</Text>
                  </View>
                ))}
              </View>
            </View>
          </TouchableOpacity>
        ))}

        <View style={styles.explore}>
          <ExploreTiles
            tiles={EXPLORE_TILES.map((tile) => ({ ...tile, onPress: () => tile.go(navigation) }))}
          />
        </View>

        {ROWS.map((item) => (
          <React.Fragment key={item.key}>
          <TouchableOpacity
            style={styles.row}
            activeOpacity={item.soon ? 1 : 0.75}
            disabled={item.soon}
            onPress={() => goRow(item, navigation)}
          >
            <View style={item.soon ? [styles.rowIcon, styles.rowIconDim, { backgroundColor: ICON_BG }] : [styles.rowIcon, { backgroundColor: ICON_BG }]}>
              <item.Icon size={24} color="#C8A96A" weight="regular" />
            </View>
            <View style={styles.rowInfo}>
              <Text style={styles.rowLabel}>{item.label}</Text>
              <Text style={styles.rowSub}>{item.sub}</Text>
            </View>
            {item.soon ? (
              <View style={styles.soonBadge}>
                <Text style={styles.soonText}>{"SOON"}</Text>
              </View>
            ) : item.nav === "share" ? (
              <ArrowSquareOut size={18} color="#C8BFB2" weight="regular" />
            ) : (
              <CaretRight size={18} color="#C8BFB2" weight="bold" />
            )}
          </TouchableOpacity>
          {item.key === "dualib" ? LESSON_CARDS.map((card) => (
            <LessonsCard
              key={card.guide}
              image={card.image}
              photo={card.photo}
              title={card.title}
              sub={lessonsSubtitle(card.guide, lessonProgress)}
              onPress={() => navigation.navigate("LessonList", { guide: card.guide })}
              style={styles.lessonsCard}
            />
          )) : null}
          </React.Fragment>
        ))}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root:          { flex: 1, backgroundColor: "#EDE6D8" },
  header:        { height: 260, overflow: "hidden", position: "relative", backgroundColor: "#1A1410" },
  backBtn:       { position: "absolute", left: 18, width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(0,0,0,0.35)", alignItems: "center", justifyContent: "center" },
  searchBtn:     { position: "absolute", right: 18, width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(0,0,0,0.35)", alignItems: "center", justifyContent: "center" },
  favBtn: { position: "absolute", right: 64, width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(0,0,0,0.35)", alignItems: "center", justifyContent: "center" },
  headerContent: { position: "absolute", bottom: 22, left: 20, right: 20 },
  titleRow:      { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 10 },
  iconBadge:     { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: "#C8A96A", alignItems: "center", justifyContent: "center" },
  headerTitle:   { fontFamily: SERIF, fontSize: 38, color: "#FFFFFF", fontWeight: "600" },
  headerSub:     { fontSize: 15, color: "rgba(255,255,255,0.82)", lineHeight: 22, maxWidth: "88%" },
  scroll:        { flex: 1 },
  scrollContent: { paddingTop: 10, paddingHorizontal: 0 },
  guideCard:      { height: 190, borderRadius: 20, overflow: "hidden", position: "relative", marginHorizontal: 16, marginBottom: 14, backgroundColor: "#1A1410", shadowColor: "#2A1F0E", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.12, shadowRadius: 10, elevation: 4 },
  guideCardInner: { position: "absolute", left: 0, right: 0, bottom: 0, padding: 18 },
  guideCardTitle: { fontFamily: SERIF, fontSize: 26, color: "#FFFFFF", fontWeight: "600", marginBottom: 4 },
  guideCardSub:   { fontSize: 14, color: "rgba(255,255,255,0.85)", lineHeight: 20, marginBottom: 10 },
  tagRow:         { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  tagPill:        { backgroundColor: "rgba(255,255,255,0.18)", borderRadius: 50, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: "rgba(255,255,255,0.30)" },
  tagPillText:    { fontSize: 10, fontWeight: "700", color: "#FFFFFF", letterSpacing: 0.3 },

  explore:       { marginTop: 2, marginBottom: 16 },

  row:           { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 16, backgroundColor: "#FDFAF4", borderRadius: 16, marginHorizontal: 16, marginBottom: 12, borderWidth: 1, borderColor: "#EDE4D4", shadowColor: "#2A1F0E", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  lessonsCard:   { marginHorizontal: 16, marginBottom: 12 },
  rowIcon:       { width: 52, height: 52, borderRadius: 14, alignItems: "center", justifyContent: "center", marginRight: 16 },
  rowIconDim:    { opacity: 0.4 },
  rowInfo:       { flex: 1 },
  rowLabel:      { fontSize: 19, color: "#1C1A14", marginBottom: 3 },
  rowSub:        { fontSize: 13, color: "#5C534A", lineHeight: 18 },
  soonBadge:     { backgroundColor: "#EDE4D4", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  soonText:      { fontSize: 10, fontWeight: "700", letterSpacing: 0.8, color: "#8A7D70" },
  bottomSpacer:  { height: 40 },
});
