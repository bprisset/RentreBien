import { StyleSheet, Text, View } from 'react-native';

import type { LocationStatus } from '@/features/location';
import { LocationPermissionBanner } from '@/features/map/components/LocationPermissionBanner';
import { LocationStatusBadge } from '@/features/map/components/LocationStatusBadge';

type MapTopOverlayProps = {
  canAskAgain: boolean;
  locationStatus: LocationStatus;
  onPermissionAction: () => void;
  topInset: number;
};

export function MapTopOverlay({
  canAskAgain,
  locationStatus,
  onPermissionAction,
  topInset,
}: MapTopOverlayProps) {
  const isLocationDenied = locationStatus === 'denied';
  const showsStatusBadge =
    locationStatus === 'requesting' || locationStatus === 'unavailable';

  return (
    <View pointerEvents="box-none" style={[styles.overlay, { top: topInset + 12 }]}>
      {isLocationDenied ? (
        <LocationPermissionBanner
          canAskAgain={canAskAgain}
          onPermissionAction={onPermissionAction}
        />
      ) : null}

      <View pointerEvents="none" style={styles.header}>
        <Text style={styles.title}>RentreBien</Text>
        {showsStatusBadge ? <LocationStatusBadge status={locationStatus} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 16,
    right: 16,
    gap: 10,
    zIndex: 1,
  },
  header: {
    alignSelf: 'flex-start',
    gap: 8,
  },
  title: {
    color: '#111827',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(255, 255, 255, 0.95)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
});
