import React from "react";
import { View, Text, Image, ImageBackground, TouchableOpacity, StyleSheet } from "react-native";
import { Sparkle } from "phosphor-react-native";

// Import sources shown on every Safar Assist card — same set as the Safar Assist
// landing page. Baked in so the feature's logos stay consistent across every
// screen that shows this card, reinforcing recognition.
const LOGOS = [
  require("./assets/safar_import_logos/google_docs.png"),
  require("./assets/safar_import_logos/gmail.png"),
  require("./assets/safar_import_logos/notion.png"),
  require("./assets/safar_import_logos/apple_notes.png"),
  require("./assets/safar_import_logos/pdf.png"),
  require("./assets/safar_import_logos/photos.png"),
  require("./assets/safar_import_logos/files.png"),
];

export default function SafarAssistCard({ title, subtitle, onPress, image }) {
  const src = image ?? require("./assets/safar-assist-card2.png");
  return (
    <View style={s.cardWrap}>
    <TouchableOpacity style={s.card} onPress={onPress} activeOpacity={0.88}>
      <ImageBackground source={src} style={s.cardBg} imageStyle={{ borderRadius: 16, resizeMode: "cover" }}>
        <View style={s.scrim} />
        <View style={s.iconBadge}>
          <Sparkle size={18} color="#C8A96A" weight="fill" />
        </View>
        <View style={s.content}>
          <View style={s.textBlock}>
            <Text style={s.title}>{title}</Text>
            <Text style={s.subtitle} numberOfLines={3}>{subtitle}</Text>
          </View>
          <View style={s.logoStrip}>
            {LOGOS.map((logo, i) => (
              <Image key={i} source={logo} style={s.logoImg} resizeMode="contain" />
            ))}
          </View>
        </View>
      </ImageBackground>
    </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  cardWrap:  { borderRadius: 16, marginBottom: 12, backgroundColor: "#1A1410", shadowColor: "#2A1F0E", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.15, shadowRadius: 10, elevation: 5 },
  card:      { borderRadius: 16, height: 168, overflow: "hidden", borderWidth: 1, borderColor: "#C8A96A" },
  cardBg:    { flex: 1, width: "100%", height: "100%" },
  scrim:     { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(20,26,18,0.55)" },
  iconBadge: { position: "absolute", top: 12, right: 12, width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(74,92,72,0.85)", alignItems: "center", justifyContent: "center" },
  content:   { flex: 1, justifyContent: "space-between" },
  textBlock: { paddingTop: 16, paddingLeft: 16, paddingRight: 40 },
  title:     { fontFamily: "SourceSerif4-Regular", fontSize: 24, color: "#FDFAF4" },
  subtitle:  { fontSize: 14, color: "#E8E4DA", marginTop: 6, lineHeight: 19 },
  logoStrip: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "rgba(253,250,244,0.85)", paddingHorizontal: 16, paddingVertical: 12 },
  logoImg:   { width: 30, height: 30 },
});
