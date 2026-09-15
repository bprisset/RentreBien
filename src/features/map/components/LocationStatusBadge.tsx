import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import type { LocationStatus } from '@/features/location';

type VisibleLocationStatus = Extract<LocationStatus, 'requesting' | 'unavailable'>;

type LocationStatusBadgeProps = {
  status: VisibleLocationStatus;
};

const STATUS_MESSAGE: Record<VisibleLocationStatus, string> = {
  requesting: 'Recherche de votre position…',
  unavailable: 'Position indisponible · carte centrée sur La Rochelle',
};

export function LocationStatusBadge({ status }: LocationStatusBadgeProps) {
  return (
    <View accessibilityLiveRegion="polite" style={styles.container}>
      {status === 'requesting' ? (
        <ActivityIndicator color="#208AEF" size="small" />
      ) : (
        <View style={styles.statusDot} />
      )}
      <Text style={styles.text}>{STATUS_MESSAGE[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    minHeight: 36,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 3,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#64748B',
  },
  text: {
    flexShrink: 1,
    color: '#334155',
    fontSize: 13,
    fontWeight: '600',
  },
});
