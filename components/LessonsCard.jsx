/**
 * LessonsCard.jsx — Safar
 * The card that leads into a set of lessons. Used by UmrahGuideScreen,
 * HajjGuideScreen and LearnMainScreen.
 *
 * `count` is optional: with it, a pill shows how many lessons the set contains.
 *
 * The padding is on the text, not the card: React Native measures an absolute
 * child's "100%" inside the parent's padding, so a padded card leaves the image
 * short on the right and bottom.
 */
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowRight } from "phosphor-react-native";

const SERIF = "SourceSerif4-Regular";

// Shared so the guide screens and Learn always say the same thing.
export const LESSONS_SUB = {
  umrah: "From Ihram to Tawaf to Sa'i.\nUnderstand it all before you go.",
  hajj:  "From intention to Tawaf to farewell.\nUnderstand it all before you go.",
};

export default function LessonsCard({ image, title, sub, count, onPress, style }) {
  return (
    <TouchableOpacity style={[s.card, style]} onPress={onPress} activeOpacity={0.75}>
      <Image source={image} style={s.bg} resizeMode="cover" />
      <LinearGradient
        colors={["transparent", "rgba(20,16,10,0.80)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={s.arrow}>
        <ArrowRight size={16} color="#FFFFFF" weight="regular" />
      </View>
      <View style={s.text}>
        <Text style={s.title}>{title}</Text>
        <Text style={s.sub}>{sub}</Text>
        {count ? (
          <View style={s.pill}>
            <Text style={s.pillText}>{count + " lessons"}</Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  card:    { backgroundColor: "#FDFAF4", borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: "#EDE4D4", shadowColor: "#2A1F0E", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3, minHeight: 130 },
  bg:      { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
  text:    { flex: 1, justifyContent: "center", alignItems: "flex-start", padding: 20, paddingRight: 48 },
  title:   { fontFamily: SERIF, fontSize: 23, fontWeight: "600", color: "#FFFFFF", marginBottom: 4, textShadowColor: "rgba(0,0,0,0.65)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  sub:     { fontSize: 14, color: "rgba(255,255,255,0.90)", lineHeight: 20, textShadowColor: "rgba(0,0,0,0.65)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  // Same as tagPill / tagPillText on Learn's guide cards.
  pill:     { marginTop: 10, backgroundColor: "rgba(255,255,255,0.18)", borderRadius: 50, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: "rgba(255,255,255,0.30)" },
  pillText: { fontSize: 10, fontWeight: "700", color: "#FFFFFF", letterSpacing: 0.3 },
  arrow:   { position: "absolute", top: 14, right: 14, width: 32, height: 32, borderRadius: 16, backgroundColor: "#2D4A34", alignItems: "center", justifyContent: "center" },
});
