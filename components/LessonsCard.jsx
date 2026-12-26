/**
 * LessonsCard.jsx — Safar
 * The card that leads into a set of lessons. Used by UmrahGuideScreen,
 * HajjGuideScreen and LearnMainScreen.
 *
 * `photo` is for full photographs: it scales the image to the card and darkens
 * the text side. Without it the image is drawn at its own size from the top
 * left, which is how kaaba_crop.jpg is meant to sit.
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

export default function LessonsCard({ image, title, sub, onPress, photo = false, style }) {
  return (
    <TouchableOpacity style={[s.card, style]} onPress={onPress} activeOpacity={0.75}>
      <Image source={image} style={photo ? [s.bg, s.bgPhoto] : s.bg} resizeMode="cover" />
      {photo ? (
        <LinearGradient
          colors={["rgba(20,16,10,0.80)", "rgba(20,16,10,0.15)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFillObject}
        />
      ) : null}
      <View style={s.arrow}>
        <ArrowRight size={16} color="#FFFFFF" weight="regular" />
      </View>
      <View style={s.text}>
        <Text style={s.title}>{title}</Text>
        <Text style={s.sub}>{sub}</Text>
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  card:    { backgroundColor: "#FDFAF4", borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: "#EDE4D4", shadowColor: "#2A1F0E", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3, padding: 20, minHeight: 130 },
  bg:      { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, opacity: 1 },
  bgPhoto: { width: "100%", height: "100%" },
  text:    { flex: 1, justifyContent: "center", alignItems: "flex-start", paddingRight: 28 },
  title:   { fontFamily: SERIF, fontSize: 23, fontWeight: "600", color: "#FFFFFF", marginBottom: 4, textShadowColor: "rgba(0,0,0,0.65)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  sub:     { fontSize: 14, color: "rgba(255,255,255,0.90)", lineHeight: 20, textShadowColor: "rgba(0,0,0,0.65)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  arrow:   { position: "absolute", top: 14, right: 14, width: 32, height: 32, borderRadius: 16, backgroundColor: "#2D4A34", alignItems: "center", justifyContent: "center" },
});
