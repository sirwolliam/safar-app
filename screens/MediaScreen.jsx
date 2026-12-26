/**
 * MediaScreen.jsx — Safar
 * Learning paths + browse by topic + format rows.
 * Hard rules: no && in style arrays, ternaries only.
 * No new npm packages. Phosphor icons only.
 */
import React, { useState, useEffect, useRef } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  SafeAreaView, View, Text, TouchableOpacity, ScrollView,
  StyleSheet, Linking, Image, TextInput, FlatList,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  CaretLeft, YoutubeLogo, Microphone,
  Article, BookOpen, BookOpenText, Books, Sparkle,
  Star, MagnifyingGlass, PlayCircle,
  UsersThree, SuitcaseRolling, HandsPraying,
  Heart, MapPin, Compass, ShieldCheck,
} from "phosphor-react-native";
import { getMediaBookmarks, setMediaBookmarked, restoreBoardCard } from "../bookmarkStore";
import { showToast } from "../Toast";
import { MEDIA } from "../media-content";

// ORIGINAL LIGHT: BG="#F5EFE4" CARD="#FDFAF4" BORDER="#E0D8CC" TEXT="#1C1A14" MUTED="#7A7060"
const BG    = "#000000";
const CARD  = "#141414";
const GOLD  = "#C8A96A";
const BORDER= "rgba(200,185,160,0.18)";
const TEXT  = "#F5EFE4";
const MUTED = "rgba(245,239,228,0.55)";
const SERIF = "SourceSerif4-Regular";
const { width: SW } = Dimensions.get("window");

// ── Type config ───────────────────────────────────────────────────────────────
export const T = {
  video:   { label:"Video",    color:"#E05550", bg:"rgba(224,85,80,0.18)",   Icon:YoutubeLogo },
  podcast: { label:"Podcast",  color:"#A064C8", bg:"rgba(160,100,200,0.18)", Icon:Microphone  },
  article: { label:"Article",  color:"#5090C8", bg:"rgba(80,144,200,0.18)",  Icon:Article     },
  guide:   { label:"Official", color:"#5FA97B", bg:"rgba(95,169,123,0.18)",  Icon:ShieldCheck },
};

// Re-exported for convenience; no screen currently imports MEDIA from here.
export { MEDIA };

// ── New data constants ─────────────────────────────────────────────────────────
const LEARNING_PATHS = [
  {
    id:"umrah-hajj-101", label:"Umrah & Hajj 101",
    sub:"Dr. Omar Suleiman walks the whole journey, start to finish",
    items:[
      "umrah-and-hajj-101-1-renew-your-intentions",
      "umrah-and-hajj-101-2-what-to-bring-preparing-your-wi",
      "umrah-and-hajj-101-3-a-test-of-your-patience",
      "umrah-and-hajj-101-4-the-fiqh-vocabulary",
      "umrah-and-hajj-101-5-how-to-start",
      "umrah-and-hajj-101-6-the-dos-and-donts",
      "umrah-and-hajj-101-7-how-to-perform-tawaf",
      "umrah-and-hajj-101-8-finishing-your-umrah",
      "umrah-and-hajj-101-9-arafah-a-day-of-dua",
      "umrah-and-hajj-101-10-eid-day-through-the-days-of-ta",
      "umrah-and-hajj-101-11-farewell-tawaf",
    ],
  },
  {
    id:"first-umrah", label:"First Time Umrah",
    sub:"Everything from the miqat to trimming your hair",
    items:[
      "how-to-perform-umrah-step-by-step-guide",
      "ihram-tutorial-how-to-wear-ihram",
      "umrah-guide-official-pdf",
      "how-to-perform-umrah",
    ],
  },
  {
    id:"prepare-heart", label:"Prepare Your Heart",
    sub:"The inner work before you travel",
    items:[
      "how-to-make-the-most-of-dhul-hijjah-webinar",
      "dhul-hijjah-dont-miss-the-point-khutbah",
      "a-sacred-invitation-what-to-do-in-the-first-10-days",
      "imam-al-haddads-counsels-on-hajj-and-umrah",
    ],
  },
  {
    id:"papers-permits", label:"Papers & Permits",
    sub:"Visas, Nusuk bookings and vaccinations",
    items:[
      "hajj-and-umrah-pilgrimage-travelers",
      "nusuk-hajj-official-booking-and-permit-platform",
      "saudi-arabia-hajj-and-umrah-pilgrimages-cdc-yellow-b",
      "saudi-arabia-traveler-view",
    ],
  },
  {
    id:"coming-home", label:"Coming Home",
    sub:"Holding on to it after you return",
    items:[
      "the-pinnacle-of-hajj-myhajjstory",
      "lessons-from-hajj-2025",
      "signs-of-an-accepted-hajj",
      "seerah-ep189-the-farewell-hajj-the-sermon-part-1",
    ],
  },
];

const BROWSE_TOPICS = [
  { key:"umrah",     label:"Umrah",            sub:"Performing the Umrah",        Icon:HandsPraying,    color:"#1A1A1A" },
  { key:"hajj",      label:"Hajj",             sub:"The full pilgrimage",         Icon:MapPin,          color:"#3A4A5C" },
  { key:"planning",  label:"Planning",         sub:"Booking, visas, budget",      Icon:Compass,         color:"#2A4A3A" },
  { key:"documents", label:"Documents",        sub:"Permits and vaccinations",    Icon:BookOpen,        color:"#4A3A2A" },
  { key:"packing",   label:"Packing",          sub:"What to bring",               Icon:SuitcaseRolling, color:"#5A3A1A" },
  { key:"spiritual", label:"Spiritual Prep",   sub:"Preparing the heart",         Icon:Heart,           color:"#5A3050" },
  { key:"during",    label:"During Your Trip", sub:"On the ground in Makkah",     Icon:UsersThree,      color:"#4A3A6A" },
  { key:"after",     label:"Reflection",       sub:"Coming home",                 Icon:Sparkle,         color:"#2A3A5A" },
];

const HERO_SLIDES_MEDIA = MEDIA.filter((m) => m.featured === true);
// The image is a true 16:9 so YouTube thumbnails are never cropped, and the text
// sits below it rather than on top, so neither title competes with the other.
const HERO_IMG_H   = Math.round((SW * 9) / 16);
const HERO_TEXT_H  = 128;
const HERO_H_MEDIA = HERO_IMG_H + HERO_TEXT_H;

// ── Card components ───────────────────────────────────────────────────────────

// "11 parts · 1h 44m" when every item has a verified runtime, otherwise just the count.
function pathMeta(items) {
  const n = items.length;
  const label = n === 1 ? "1 part" : n + " parts";
  const secs = items.map((m) => {
    if (!m.duration) return null;
    const parts = m.duration.split(":").map((x) => parseInt(x, 10));
    if (parts.some((p) => isNaN(p))) return null;
    return parts.reduce((acc, p) => acc * 60 + p, 0);
  });
  if (secs.some((x) => x === null)) return label;
  const mins = Math.round(secs.reduce((a, b) => a + b, 0) / 60);
  const time = mins >= 60 ? Math.floor(mins / 60) + "h " + (mins % 60) + "m" : mins + "m";
  return label + " · " + time;
}

function LearningPathCard({ path, onPress }) {
  const items = path.items
    .map(id => MEDIA.find(m => m.id === id))
    .filter(Boolean);
  const lead = items.length > 0 ? items[0] : null;

  return (
    <TouchableOpacity
      style={lp.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={lp.thumb}>
        {lead ? <YtThumb item={lead} style={lp.thumbImg} iconSize={44} /> : null}
      </View>
      <View style={lp.content}>
        <Text style={lp.label} numberOfLines={1}>{path.label}</Text>
        <Text style={lp.sub} numberOfLines={2}>{path.sub}</Text>
        <Text style={lp.meta}>{pathMeta(items)}</Text>
      </View>
    </TouchableOpacity>
  );
}

const lp = StyleSheet.create({
  card:     { flexDirection: "row", alignItems: "center", marginHorizontal: 16, marginBottom: 10, padding: 12, gap: 12, backgroundColor: "#141414", borderRadius: 14, borderWidth: 1, borderColor: "rgba(200,185,160,0.18)", shadowColor: "#1A1410", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.14, shadowRadius: 8, elevation: 3 },
  thumb:    { width: 124, height: 70, borderRadius: 10, overflow: "hidden", flexShrink: 0, backgroundColor: "#0A0A0A" },
  thumbImg: { width: "100%", height: "100%" },
  content:  { flex: 1, gap: 4 },
  label:    { fontSize: 16, color: "#F5EFE4", fontWeight: "600" },
  sub:      { fontSize: 12, color: "rgba(245,239,228,0.55)", lineHeight: 16 },
  meta:     { fontSize: 11, color: "#C8A96A", fontWeight: "600", marginTop: 2 },
});

function TopicCard({ topic, onPress }) {
  return (
    <TouchableOpacity
      style={tc.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={[tc.iconBox, { backgroundColor: topic.color }]}>
        <topic.Icon size={20} color="#C8A96A" weight="regular" />
      </View>
      <View style={tc.info}>
        <Text style={tc.label}>{topic.label}</Text>
        <Text style={tc.sub}>{topic.sub}</Text>
      </View>
    </TouchableOpacity>
  );
}

const tc = StyleSheet.create({
  card:    { flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: CARD, borderRadius: 14, borderWidth: 1, borderColor: BORDER, padding: 12, gap: 10, shadowColor: "#2A1F0E", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  iconBox: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  info:    { flex: 1 },
  label:   { fontSize: 13, color: TEXT, fontWeight: "500", marginBottom: 2 },
  sub:     { fontSize: 12, color: MUTED, lineHeight: 16 },
});

function VideoCard({ item, bookmarked, onToggleBookmark }) {
  return (
    <TouchableOpacity
      style={vc.card}
      onPress={() => openLink(item.url)}
      activeOpacity={0.88}
    >
      <View style={vc.thumb}>
        <YtThumb item={item} style={vc.thumbImg} iconSize={64} />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.55)"]}
          start={{ x: 0, y: 0.4 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={vc.playBtn}>
          <PlayCircle size={30} color="#FFFFFF" weight="fill" />
        </View>
        {item.duration ? (
          <View style={vc.duration}>
            <Text style={vc.durationText}>{item.duration}</Text>
          </View>
        ) : null}
        <TouchableOpacity
          style={vc.bookmark}
          onPress={() => onToggleBookmark?.(item.id, item.type, item.url, item.title)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Star
            size={16}
            color={bookmarked ? GOLD : "#FFFFFF"}
            weight={bookmarked ? "fill" : "regular"}
          />
        </TouchableOpacity>
      </View>
      <View style={vc.info}>
        <Text style={vc.title} numberOfLines={2}>{item.title}</Text>
        <View style={vc.meta}>
          <YoutubeLogo size={12} color={MUTED} weight="fill" />
          <Text style={vc.source} numberOfLines={1}>{item.source}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const vc = StyleSheet.create({
  card:         { width: 200, marginRight: 12, backgroundColor: CARD, borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: BORDER, shadowColor: "#2A1F0E", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 },
  thumb:        { width: "100%", height: 120, position: "relative" },
  thumbImg:     { width: "100%", height: "100%" },
  playBtn:      { position: "absolute", top: "50%", left: "50%", marginTop: -15, marginLeft: -15 },
  duration:     { position: "absolute", bottom: 8, left: 8, backgroundColor: "rgba(0,0,0,0.72)", borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  durationText: { fontSize: 11, color: "#FFFFFF", fontWeight: "600" },
  bookmark:     { position: "absolute", top: 8, right: 8 },
  info:         { padding: 10, gap: 5 },
  title:        { fontSize: 13, color: TEXT, lineHeight: 18, fontWeight: "500" },
  meta:         { flexDirection: "row", alignItems: "center", gap: 5 },
  source:       { fontSize: 11, color: MUTED, flex: 1 },
});

function PodcastCard({ item, bookmarked, onToggleBookmark }) {
  return (
    <TouchableOpacity
      style={pc.card}
      onPress={() => openLink(item.url)}
      activeOpacity={0.88}
    >
      <View style={pc.artWrap}>
        <YtThumb item={item} style={pc.art} iconSize={76} />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.55)"]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={pc.playBtn}>
          <PlayCircle size={26} color="#FFFFFF" weight="fill" />
        </View>
        <TouchableOpacity
          style={pc.bookmark}
          onPress={() => onToggleBookmark?.(item.id, item.type, item.url, item.title)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Star
            size={16}
            color={bookmarked ? GOLD : "#FFFFFF"}
            weight={bookmarked ? "fill" : "regular"}
          />
        </TouchableOpacity>
      </View>
      <View style={pc.info}>
        <Text style={pc.title} numberOfLines={2}>{item.title}</Text>
        <View style={pc.meta}>
          <Microphone size={11} color={MUTED} weight="fill" />
          <Text style={pc.source} numberOfLines={1}>{item.source}</Text>
          {item.duration ? <Text style={pc.dot}>·</Text> : null}
          {item.duration ? <Text style={pc.dur}>{item.duration}</Text> : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const pc = StyleSheet.create({
  card:     { width: 155, marginRight: 12, backgroundColor: CARD, borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: BORDER, shadowColor: "#2A1F0E", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 },
  artWrap:  { width: "100%", height: 155, position: "relative" },
  art:      { width: "100%", height: "100%" },
  playBtn:  { position: "absolute", bottom: 10, right: 10 },
  bookmark: { position: "absolute", top: 8, right: 8 },
  info:     { padding: 10, gap: 4 },
  title:    { fontSize: 13, color: TEXT, lineHeight: 18, fontWeight: "500" },
  meta:     { flexDirection: "row", alignItems: "center", gap: 4, flexWrap: "wrap" },
  source:   { fontSize: 11, color: MUTED },
  dot:      { fontSize: 11, color: MUTED },
  dur:      { fontSize: 11, color: MUTED },
});

function ArticleCard({ item, bookmarked, onToggleBookmark }) {
  return (
    <TouchableOpacity
      style={arc.card}
      onPress={() => openLink(item.url)}
      activeOpacity={0.88}
    >
      <View style={arc.imgWrap}>
        <YtThumb item={item} style={arc.img} iconSize={58} />
        <View style={[arc.categoryPill, { backgroundColor: T[item.type].color }]}>
          <Text style={arc.categoryText}>{T[item.type].label}</Text>
        </View>
      </View>
      <View style={arc.info}>
        <Text style={arc.title} numberOfLines={2}>{item.title}</Text>
        <View style={arc.footer}>
          <View style={arc.meta}>
            <Article size={11} color={MUTED} weight="regular" />
            <Text style={arc.dur} numberOfLines={1}>{item.source}</Text>
          </View>
          <TouchableOpacity
            onPress={() => onToggleBookmark?.(item.id, item.type, item.url, item.title)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Star
              size={16}
              color={bookmarked ? GOLD : MUTED}
              weight={bookmarked ? "fill" : "regular"}
            />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const arc = StyleSheet.create({
  card:         { width: 175, marginRight: 12, backgroundColor: CARD, borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: BORDER, shadowColor: "#2A1F0E", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3 },
  imgWrap:      { width: "100%", height: 105, position: "relative" },
  img:          { width: "100%", height: "100%" },
  categoryPill: { position: "absolute", top: 8, left: 8, backgroundColor: T.article.color, borderRadius: 50, paddingHorizontal: 8, paddingVertical: 3 },
  categoryText: { fontSize: 10, fontWeight: "500", color: "#FFFFFF" },
  info:         { padding: 10, gap: 6 },
  title:        { fontSize: 13, color: TEXT, lineHeight: 18, fontWeight: "500" },
  footer:       { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  meta:         { flexDirection: "row", alignItems: "center", gap: 4 },
  dur:          { fontSize: 11, color: MUTED },
});

function openLink(url) {
  Linking.openURL(url).catch(() => {
    showToast("Couldn't open that link");
  });
}

// Tile palette, keyed by topic. Dark and desaturated so tiles sit quietly on the
// black background rather than competing with real photography beside them.
const TILE_COLORS = {
  umrah:     ["#2A3A34", "#18231F"],
  hajj:      ["#2A3340", "#181F27"],
  planning:  ["#2A3A2E", "#18231D"],
  documents: ["#3A3026", "#231D16"],
  packing:   ["#3A2E20", "#231B13"],
  spiritual: ["#352538", "#1F1522"],
  during:    ["#2E2A40", "#1B1926"],
  after:     ["#223040", "#151D26"],
};

// Shown wherever an item has neither YouTube artwork nor a chosen photograph.
function MediaTile({ item, style, iconSize }) {
  const conf = T[item.type];
  const pair = TILE_COLORS[item.topic] ? TILE_COLORS[item.topic] : ["#262626", "#141414"];
  const size = iconSize ? iconSize : 56;
  return (
    <View style={[style, tl.wrap]}>
      <LinearGradient
        colors={[pair[0], pair[1]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={tl.mark}>
        <conf.Icon size={size} color="rgba(200,169,106,0.20)" weight="fill" />
      </View>
    </View>
  );
}

const tl = StyleSheet.create({
  wrap: { overflow: "hidden" },
  mark: { position: "absolute", right: -6, bottom: -8 },
});

// Hero slides that should keep their bundled photograph even though a YouTube
// thumbnail exists. Add an item id here to force the photo.
const HERO_PHOTO_ONLY = [];

// Loads a real YouTube thumbnail when the item has a `yt` id, falling back to the
// bundled image. The hero tries the large thumbnail first because it is displayed
// full-bleed; cards go straight to the medium one, which is 320x180 and always exists.
function YtThumb({ item, style, hero, iconSize }) {
  const [step, setStep] = useState(0);
  const optedOut = hero === true && HERO_PHOTO_ONLY.indexOf(item.id) !== -1;
  const chain = hero === true ? ["maxresdefault", "mqdefault"] : ["mqdefault"];
  const exhausted = !item.yt || optedOut || step >= chain.length;

  if (exhausted) {
    if (item.image) {
      return <Image source={item.image} style={style} resizeMode="cover" />;
    }
    return <MediaTile item={item} style={style} iconSize={iconSize} />;
  }

  return (
    <Image
      source={{ uri: "https://img.youtube.com/vi/" + item.yt + "/" + chain[step] + ".jpg" }}
      style={style}
      resizeMode="cover"
      onError={() => setStep(step + 1)}
    />
  );
}

// ── Screen ────────────────────────────────────────────────────────────────────
export default function MediaScreen({ navigation, route }) {
  const heroRef    = useRef(null);
  const scrollRef  = useRef(null);
  const [search,        setSearch]        = useState("");
  const [heroSlide,     setHeroSlide]     = useState(0);
  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [topicFilter,   setTopicFilter]   = useState(null);
  const [typeFilter,    setTypeFilter]    = useState(null);
  const [pathFilter,    setPathFilter]    = useState(null);

  // On focus, so changes made in Favorites show here. sourceId is the media item's
  // id; the card's own id is different and never matches one.
  useFocusEffect(
    React.useCallback(() => {
      let cancelled = false;
      getMediaBookmarks().then((list) => {
        if (!cancelled) setBookmarkedIds(list.map((e) => e.sourceId));
      });
      return () => { cancelled = true; };
    }, [])
  );

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [topicFilter, typeFilter, pathFilter]);

  const filtersOn =
    topicFilter !== null ||
    typeFilter !== null ||
    pathFilter !== null ||
    search.trim().length > 0;

  useEffect(() => {
    if (filtersOn) return;
    if (HERO_SLIDES_MEDIA.length < 2) return;
    const timer = setInterval(() => {
      setHeroSlide(prev => {
        const next = (prev + 1) % HERO_SLIDES_MEDIA.length;
        heroRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 6000);
    return () => clearInterval(timer);
  }, [filtersOn]);

  const showStar = (id, on) =>
    setBookmarkedIds(prev => {
      const rest = prev.filter(x => x !== id);
      return on ? [...rest, id] : rest;
    });

  // Everything here is a saved item, so removing never asks first: it offers Undo.
  const handleToggleBookmark = async (id, itemType, itemUrl, itemTitle) => {
    if (bookmarkedIds.includes(id)) {
      showStar(id, false);
      const card = (await getMediaBookmarks()).find(c => c.sourceId === id);
      await setMediaBookmarked(id, false);
      if (!card) return;
      showToast("Removed from Favorites", {
        duration: 5000,
        actionLabel: "Undo",
        onAction: () => { showStar(id, true); restoreBoardCard(card); },
      });
      return;
    }
    showStar(id, true);
    await setMediaBookmarked(id, true, { sourceCategory: itemType || "link", sourceUrl: itemUrl || null, sourceTitle: itemTitle || id });
    showToast("Added to Favorites", {
      actionLabel: "View",
      onAction: () => navigation?.getParent?.()?.navigate?.("Plan", { screen: "MyBoard", initial: false }),
    });
  };

  const videos   = MEDIA.filter(m => m.type === "video");
  const podcasts = MEDIA.filter(m => m.type === "podcast");
  const articles = MEDIA.filter(m => m.type === "article");

  const q = search.trim().toLowerCase();

  const activePath = pathFilter
    ? LEARNING_PATHS.find((p) => p.id === pathFilter) ?? null
    : null;

  let resultList = null;
  let resultLabel = "";

  if (q) {
    resultList = MEDIA.filter(m =>
      m.title.toLowerCase().includes(q) ||
      m.source.toLowerCase().includes(q) ||
      m.desc.toLowerCase().includes(q)
    );
    resultLabel = `${resultList.length} result${resultList.length !== 1 ? "s" : ""}`;
  } else if (activePath) {
    resultList = activePath.items
      .map((id) => MEDIA.find((m) => m.id === id))
      .filter(Boolean);
    resultLabel = activePath.label;
  } else if (topicFilter) {
    const topic = BROWSE_TOPICS.find((t) => t.key === topicFilter);
    resultList = MEDIA.filter((m) => m.topic === topicFilter);
    resultLabel = topic ? topic.label : "Results";
  } else if (typeFilter) {
    resultList = MEDIA.filter((m) => m.type === typeFilter);
    resultLabel = T[typeFilter] ? `All ${T[typeFilter].label}` : "Results";
  }

  const clearFilters = () => {
    setTopicFilter(null);
    setTypeFilter(null);
    setPathFilter(null);
    setSearch("");
  };

  const openTopic = (key) => {
    setPathFilter(null);
    setTypeFilter(null);
    setTopicFilter(key);
  };

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scrollContent}
      >

        {/* ── Page title ── */}
        <View style={s.pageHeader}>
          <TouchableOpacity onPress={() => {
              if (resultList !== null) {
                clearFilters();
                return;
              }
              const returnToTab = route?.params?.returnToTab;
              if (returnToTab) {
                navigation?.getParent?.()?.navigate?.(returnToTab);
              } else {
                navigation?.goBack?.();
              }
            }} activeOpacity={0.8} style={s.headerBackBtn}>
            <CaretLeft size={20} color="#F5EFE4" weight="bold" />
          </TouchableOpacity>
          <View style={s.pageTitleRow}>
            <PlayCircle size={28} color="#C8A96A" weight="regular" />
            <Text style={s.pageTitle}>Media</Text>
          </View>
          <Text style={s.pageTagline}>Videos, podcasts, and articles</Text>
          <Text style={s.pageSub}>
            Curated content to inspire, prepare and guide your journey.
          </Text>
          <Text style={s.pageDisclosure}>
            All links open externally. Safar is not affiliated
            with these resources.
          </Text>
        </View>

        {/* ── Hero carousel (hidden while filtering) ── */}
        {resultList === null ? (
        <View style={{ height: HERO_H_MEDIA }}>
          <FlatList
            ref={heroRef}
            data={HERO_SLIDES_MEDIA}
            keyExtractor={item => item.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={e => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / SW);
              setHeroSlide(idx);
            }}
            style={{ height: HERO_H_MEDIA }}
            getItemLayout={(_, index) => ({
              length: SW,
              offset: SW * index,
              index,
            })}
            renderItem={({ item }) => {
              const conf = T[item.type];
              return (
                <TouchableOpacity
                  style={{ width: SW, height: HERO_H_MEDIA }}
                  onPress={() => openLink(item.url)}
                  activeOpacity={0.92}
                >
                  <View style={s.slideImageWrap}>
                    <YtThumb
                      item={item}
                      hero={true}
                      iconSize={190}
                      style={{ width: SW, height: HERO_IMG_H }}
                    />
                    <LinearGradient
                      colors={["transparent", "rgba(0,0,0,0.55)"]}
                      start={{ x: 0, y: 0.7 }}
                      end={{ x: 0, y: 1 }}
                      style={StyleSheet.absoluteFillObject}
                    />
                  </View>
                  <View style={s.slideContent}>
                    <View style={[s.slideBadge, { backgroundColor: conf.color }]}>
                      <conf.Icon size={14} color="#FFFFFF" weight="fill" />
                      <Text style={s.slideBadgeText}>{conf.label}</Text>
                    </View>
                    <Text style={s.slideTitle} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <Text style={s.slideSource} numberOfLines={1}>{item.source}</Text>
                  </View>
                </TouchableOpacity>
              );
            }}
          />

          {/* Dot indicators */}
          <View style={s.heroDots}>
            {HERO_SLIDES_MEDIA.map((_, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => {
                  heroRef.current?.scrollToIndex({ index: i, animated: true });
                  setHeroSlide(i);
                }}
              >
                <View style={i === heroSlide ? [s.dot, s.dotActive] : s.dot} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
        ) : null}

        {/* ── Search bar ── */}
        <View style={s.searchBar}>
          <MagnifyingGlass size={16} color={MUTED} weight="regular" />
          <TextInput
            style={s.searchInput}
            placeholder="Search videos, podcasts, articles…"
            placeholderTextColor={MUTED}
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
            autoCapitalize="none"
          />
        </View>


        {/* ── Search results (replaces everything when searching) ── */}
        {resultList !== null ? (
          <View>
            <View style={s.resultHeader}>
              <TouchableOpacity
                onPress={clearFilters}
                activeOpacity={0.7}
                style={s.resultBackBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <CaretLeft size={18} color="#F5EFE4" weight="bold" />
              </TouchableOpacity>
              <Text style={s.resultHeaderTitle} numberOfLines={1}>{resultLabel}</Text>
            </View>
            {resultList.length === 0 ? (
              <View style={s.empty}>
                <Text style={s.emptyTxt}>Nothing here yet</Text>
              </View>
            ) : (
              <View style={s.searchResultsCard}>
                {resultList.map((item, idx) => {
                  const conf = T[item.type];
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={idx < resultList.length - 1
                        ? [s.resultRow, s.resultRowBorder]
                        : s.resultRow}
                      onPress={() => openLink(item.url)}
                      activeOpacity={0.8}
                    >
                      <View style={s.resultThumb}>
                        <YtThumb item={item} style={s.resultThumbImg} iconSize={44} />
                        {item.type === "video" ? (
                          <View style={s.resultPlay}>
                            <PlayCircle size={26} color="#FFFFFF" weight="fill" />
                          </View>
                        ) : null}
                        {item.duration ? (
                          <View style={s.resultDur}>
                            <Text style={s.resultDurText}>{item.duration}</Text>
                          </View>
                        ) : null}
                      </View>
                      <View style={s.resultInfo}>
                        <View style={[s.resultBadge, { backgroundColor: conf.color }]}>
                          <conf.Icon size={10} color="#FFFFFF" weight="fill" />
                          <Text style={[s.resultBadgeText, { color: "#FFFFFF" }]}>
                            {conf.label}
                          </Text>
                        </View>
                        <Text style={s.resultTitle} numberOfLines={2}>
                          {item.title}
                        </Text>
                        <Text style={s.resultSource}>{item.source}</Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => handleToggleBookmark(item.id, item.type, item.url, item.title)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Star
                          size={18}
                          color={bookmarkedIds.includes(item.id) ? GOLD : MUTED}
                          weight={bookmarkedIds.includes(item.id) ? "fill" : "regular"}
                        />
                      </TouchableOpacity>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        ) : (
          <>
            {/* ── YouTube Videos ── */}
            {videos.length > 0 ? (
              <View style={s.typeSection}>
                <View style={s.sectionRowHeader}>
                  <View style={s.sectionTitleRow}>
                    <YoutubeLogo size={20} color={T.video.color} weight="fill" />
                    <Text style={[s.sectionTitle, { color: T.video.color }]}>Videos</Text>
                  </View>
                  <TouchableOpacity activeOpacity={0.7} onPress={() => { clearFilters(); setTypeFilter("video"); }}>
                    <Text style={s.viewAll}>View all  ›</Text>
                  </TouchableOpacity>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={s.cardScroll}
                >
                  {videos.map(item => (
                    <VideoCard
                      key={item.id}
                      item={item}
                      bookmarked={bookmarkedIds.includes(item.id)}
                      onToggleBookmark={handleToggleBookmark}
                    />
                  ))}
                </ScrollView>
                <View style={{ height: 12 }} />
              </View>
            ) : null}

            {/* ── Podcasts ── */}
            {podcasts.length > 0 ? (
              <View style={s.typeSection}>
                <View style={s.sectionRowHeader}>
                  <View style={s.sectionTitleRow}>
                    <Microphone size={20} color={T.podcast.color} weight="fill" />
                    <Text style={[s.sectionTitle, { color: T.podcast.color }]}>Podcasts</Text>
                  </View>
                  <TouchableOpacity activeOpacity={0.7} onPress={() => { clearFilters(); setTypeFilter("podcast"); }}>
                    <Text style={s.viewAll}>View all  ›</Text>
                  </TouchableOpacity>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={s.cardScroll}
                >
                  {podcasts.map(item => (
                    <PodcastCard
                      key={item.id}
                      item={item}
                      bookmarked={bookmarkedIds.includes(item.id)}
                      onToggleBookmark={handleToggleBookmark}
                    />
                  ))}
                </ScrollView>
                <View style={{ height: 12 }} />
              </View>
            ) : null}

            {/* ── Articles ── */}
            {articles.length > 0 ? (
              <View style={s.typeSection}>
                <View style={s.sectionRowHeader}>
                  <View style={s.sectionTitleRow}>
                    <BookOpenText size={20} color={T.article.color} weight="regular" />
                    <Text style={[s.sectionTitle, { color: T.article.color }]}>Articles</Text>
                  </View>
                  <TouchableOpacity activeOpacity={0.7} onPress={() => { clearFilters(); setTypeFilter("article"); }}>
                    <Text style={s.viewAll}>View all  ›</Text>
                  </TouchableOpacity>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={s.cardScroll}
                >
                  {articles.map(item => (
                    <ArticleCard
                      key={item.id}
                      item={item}
                      bookmarked={bookmarkedIds.includes(item.id)}
                      onToggleBookmark={handleToggleBookmark}
                    />
                  ))}
                </ScrollView>
                <View style={{ height: 12 }} />
              </View>
            ) : null}

            {/* ── Learning Paths ── */}
            <View style={s.darkSection95}>
              <View style={s.sectionHeader}>
                <View style={s.sectionTitleRow}>
                  <Books size={22} color={TEXT} weight="regular" />
                  <Text style={s.sectionTitle}>Learning Paths</Text>
                </View>
                <Text style={s.sectionSub}>
                  Guided journeys from start to finish
                </Text>
              </View>
              {LEARNING_PATHS.map(path => (
                <LearningPathCard
                  key={path.id}
                  path={path}
                  onPress={() => { clearFilters(); setPathFilter(path.id); }}
                />
              ))}
              <View style={{ height: 12 }} />
            </View>

            {/* ── Browse by Topic ── */}
            <View style={s.darkSection90}>
              <View style={s.sectionHeader}>
                <View style={s.sectionTitleRow}>
                  <Compass size={22} color={TEXT} weight="regular" />
                  <Text style={s.sectionTitle}>Browse by topic</Text>
                </View>
              </View>
              <View style={s.topicGrid}>
                {BROWSE_TOPICS.map((topic, i) => {
                  if (i % 2 !== 0) return null;
                  const right = BROWSE_TOPICS[i + 1];
                  return (
                    <View key={topic.key + i} style={s.topicRow}>
                      <TopicCard topic={topic} onPress={() => openTopic(topic.key)} />
                      {right ? (
                        <TopicCard topic={right} onPress={() => openTopic(right.key)} />
                      ) : (
                        <View style={{ flex: 1 }} />
                      )}
                    </View>
                  );
                })}
              </View>
              <View style={{ height: 12 }} />
            </View>

          </>
        )}

        <View style={s.footnote}>
          <Text style={s.footnoteTxt}>
            <Text style={s.footnoteBold}>Sources</Text>
            {" — "}
            All content is produced by the organisations named on each card and opens
            externally. Safar is not affiliated with them. Practice and wording may differ
            across the four madhabs (Ḥanafī, Mālikī, Shāfiʿī, Ḥanbalī). Consult a qualified
            scholar for rulings specific to your school of thought.
          </Text>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: BG },
  scrollContent: { paddingBottom: 32 },

  // Page header
  pageHeader:      { paddingHorizontal: 20, paddingTop: 6, paddingBottom: 16, backgroundColor: BG },
  pageTitleRow:    { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 2 },
  pageTitle:       { fontFamily: SERIF, fontSize: 34, color: TEXT, fontWeight: "400", lineHeight: 40 },
  pageSub:         { fontSize: 13, color: TEXT, lineHeight: 19, marginTop: 4 },
  pageDisclosure:  { fontSize: 11, color: MUTED, marginTop: 2, lineHeight: 16 },

  // Page header back button
  headerBackBtn:  { width: 36, height: 36, borderRadius: 18, backgroundColor: "#1C1C1C", borderWidth: 1, borderColor: "rgba(200,185,160,0.22)", alignItems: "center", justifyContent: "center", marginBottom: 6 },
  pageTagline:    { fontSize: 18, fontWeight: "600", color: TEXT, textAlign: "center", marginTop: 4, marginBottom: 6 },

  // Hero carousel
  slideBadge:     { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 6, borderRadius: 50, paddingHorizontal: 14, paddingVertical: 7, marginBottom: 10 },
  slideBadgeText: { fontSize: 13, color: "#FFFFFF", fontWeight: "500", letterSpacing: 0.5 },
  slideImageWrap: { width: SW, height: HERO_IMG_H, backgroundColor: "#0A0A0A" },
  slideContent:   { paddingHorizontal: 16, paddingTop: 12 },
  slideTitle:     { fontSize: 20, color: "#FFFFFF", fontWeight: "600", lineHeight: 26, marginBottom: 4 },
  slideSource:    { fontSize: 13, color: "rgba(245,239,228,0.62)" },
  heroDots:       { position: "absolute", bottom: HERO_TEXT_H + 10, left: 0, right: 0, flexDirection: "row", justifyContent: "center", gap: 6 },
  dot:            { width: 5, height: 5, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.35)" },
  dotActive:      { backgroundColor: "#C8A96A", width: 18 },

  // Search
  searchBar:   { flexDirection: "row", alignItems: "center", marginHorizontal: 16, marginTop: 19, marginBottom: 5, backgroundColor: CARD, borderRadius: 14, borderWidth: 1, borderColor: BORDER, paddingHorizontal: 14, paddingVertical: 12, gap: 10 },
  searchInput: { flex: 1, fontSize: 15, color: TEXT, padding: 0 },

  // Section headers
  sectionHeader:    { paddingHorizontal: 16, marginTop: 22, marginBottom: 10 },
  sectionTitle:     { fontSize: 20, color: TEXT, fontWeight: "600" },
  sectionSub:       { fontSize: 13, color: MUTED, marginTop: 3 },
  sectionRowHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, marginTop: 10, marginBottom: 10 },
  sectionTitleRow:  { flexDirection: "row", alignItems: "center", gap: 8 },
  viewAll:     { fontSize: 13, color: "rgba(245,239,228,0.78)", fontWeight: "600" },
  resultHeader:      { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, marginTop: 10, marginBottom: 12 },
  resultBackBtn:     { width: 34, height: 34, borderRadius: 17, backgroundColor: "#1C1C1C", borderWidth: 1, borderColor: "rgba(200,185,160,0.22)", alignItems: "center", justifyContent: "center" },
  resultHeaderTitle: { flex: 1, fontSize: 20, color: TEXT, fontWeight: "600" },
  footnote:    { marginHorizontal: 16, marginTop: 20, backgroundColor: "rgba(255,255,255,0.05)", borderRadius: 12, borderWidth: 1, borderColor: "rgba(200,185,160,0.18)", padding: 14 },
  footnoteTxt: { fontSize: 12, color: "rgba(245,239,228,0.62)", lineHeight: 18 },
  footnoteBold:{ fontWeight: "600", color: "rgba(245,239,228,0.85)" },
  typeSection:   { marginTop: 6, paddingTop: 2 },
  darkSection95: { backgroundColor: "rgba(255,255,255,0.10)", marginTop: 8 },
  darkSection90: { backgroundColor: "rgba(255,255,255,0.05)", marginTop: 8 },

  // Topic grid
  topicGrid: { paddingHorizontal: 16, gap: 10 },
  topicRow:  { flexDirection: "row", gap: 10 },

  // Horizontal card scroll
  cardScroll: { paddingHorizontal: 16, paddingBottom: 4 },

  // Search results
  searchResultsCard: { marginHorizontal: 16, backgroundColor: CARD, borderRadius: 16, borderWidth: 1, borderColor: BORDER, overflow: "hidden", shadowColor: "#2A1F0E", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  resultRow:         { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 12, gap: 12 },
  resultRowBorder:   { borderBottomWidth: 1, borderBottomColor: BORDER },
  resultThumb:       { width: 120, height: 68, borderRadius: 10, overflow: "hidden", flexShrink: 0, position: "relative" },
  resultDur:         { position: "absolute", bottom: 4, right: 4, backgroundColor: "rgba(0,0,0,0.78)", borderRadius: 4, paddingHorizontal: 5, paddingVertical: 1 },
  resultDurText:     { fontSize: 10, color: "#FFFFFF", fontWeight: "600" },
  resultThumbImg:    { width: "100%", height: "100%" },
  resultPlay:        { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.25)" },
  resultInfo:        { flex: 1, gap: 3 },
  resultBadge:       { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", paddingHorizontal: 7, paddingVertical: 2, borderRadius: 50 },
  resultBadgeText:   { fontSize: 10, fontWeight: "500" },
  resultTitle:       { fontSize: 14, color: TEXT, lineHeight: 19, fontWeight: "500" },
  resultSource:      { fontSize: 12, color: MUTED },

  // Empty state
  empty:    { alignItems: "center", paddingVertical: 32, gap: 10 },
  emptyTxt: { fontSize: 15, color: MUTED },
});
