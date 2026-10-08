import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Callout } from 'react-native-maps';

import { getReadableTextColor } from '@/lib/color-contrast';

const CALLOUT_WIDTH = 248;

type MapCalloutProps = {
  accentColor: string;
  children: ReactNode;
  footer?: string | null;
  icon: string;
  onPress?: () => void;
  subtitle?: string;
  title: string;
};

/**
 * Bulle d'information affichee au tap sur un marqueur. `tooltip` desactive
 * la bulle native de la carte pour dessiner la notre (coins arrondis,
 * bordure, ombre). Largeur fixe : Android mesure mal les info-windows
 * personnalisees a largeur variable.
 */
export function MapCallout({
  accentColor,
  children,
  footer,
  icon,
  onPress,
  subtitle,
  title,
}: MapCalloutProps) {
  return (
    <Callout onPress={onPress} tooltip>
      <View collapsable={false} style={styles.wrapper}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={[styles.iconBubble, { backgroundColor: accentColor }]}>
              <Text style={styles.icon}>{icon}</Text>
            </View>

            <View style={styles.headerText}>
              <Text numberOfLines={2} style={styles.title}>
                {title}
              </Text>
              {subtitle ? (
                <Text style={[styles.subtitle, { color: getAccentTextColor(accentColor) }]}>
                  {subtitle}
                </Text>
              ) : null}
            </View>
          </View>

          <View style={styles.content}>{children}</View>

          {footer ? (
            <View style={styles.footer}>
              <Text style={styles.footerText}>📍 {footer}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Callout>
  );
}

/**
 * Les couleurs d'accent claires (ex. jaune Yélo) sont illisibles en texte
 * sur fond blanc : on retombe alors sur un gris fonce.
 */
function getAccentTextColor(accentColor: string): string {
  return getReadableTextColor(accentColor) === '#0F172A' ? '#475569' : accentColor;
}

const styles = StyleSheet.create({
  wrapper: {
    width: CALLOUT_WIDTH,
    // Marge pour que l'ombre de la carte ne soit pas rognee.
    padding: 4,
    paddingBottom: 8,
  },
  card: {
    alignSelf: 'stretch',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 8,
  },
  iconBubble: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 17,
  },
  headerText: {
    flex: 1,
    gap: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    gap: 5,
    paddingHorizontal: 12,
    paddingBottom: 10,
  },
  footer: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F8FAFC',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  footerText: {
    fontSize: 12,
    color: '#64748B',
  },
});
