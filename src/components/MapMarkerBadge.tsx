import { StyleSheet, Text, View } from "react-native";

import { getReadableTextColor } from "@/lib/color-contrast";

type MapMarkerBadgeProps = {
  color: string;
  icon: string;
  label: string;
};

const BADGE_WIDTH = 42;
const BADGE_HEIGHT = 36;
const TAIL_SIZE = 9;
const TAIL_OVERFLOW = 4;

/**
 * Pastille de marqueur carte compacte : icone au-dessus du texte, pointe
 * basse. La pointe doit coincider avec la coordonnee reelle, d'ou le
 * `anchor={{ x: 0.5, y: 1 }}` a utiliser sur le `Marker` englobant.
 *
 * Les dimensions sont fixes : toutes les pastilles ont la meme taille quel
 * que soit le libelle, et Android (qui capture le marqueur en bitmap a la
 * taille de son premier rendu) ne tronque pas la vue quand le libelle change.
 */
export function MapMarkerBadge({ color, icon, label }: MapMarkerBadgeProps) {
  const textColor = getReadableTextColor(color);

  return (
    <View collapsable={false} style={styles.wrapper}>
      <View style={[styles.tail, { backgroundColor: color }]} />

      <View style={[styles.body, { backgroundColor: color }]}>
        <Text style={styles.icon}>{icon}</Text>
        <Text
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          numberOfLines={1}
          style={[styles.label, { color: textColor }]}
        >
          {label}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: BADGE_WIDTH,
    height: BADGE_HEIGHT + TAIL_OVERFLOW,
    alignItems: "center",
  },
  body: {
    width: BADGE_WIDTH,
    height: BADGE_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
    paddingHorizontal: 4,
    borderRadius: 10,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 3,
  },
  tail: {
    position: "absolute",
    // Carre pivote de 45° : sa demi-diagonale depasse de (√2 - 1) / 2 * cote,
    // on remonte d'autant pour que la pointe reste dans le cadre mesure.
    bottom: ((Math.SQRT2 - 1) / 2) * TAIL_SIZE,
    alignSelf: "center",
    width: TAIL_SIZE,
    height: TAIL_SIZE,
    borderRadius: 1.5,
    transform: [{ rotate: "45deg" }],
  },
  icon: {
    fontSize: 11,
  },
  label: {
    fontSize: 11,
    fontWeight: "800",
    textAlign: "center",
  },
});
