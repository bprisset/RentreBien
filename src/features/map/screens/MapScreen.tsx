import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useNearbyBusStops } from '@/features/bus';
import { useUserLocation } from '@/features/location';
import { SobrietyDeclarationButton } from '@/features/map/components/SobrietyDeclarationButton';
import { MapLegend } from '@/features/map/components/MapLegend';
import { MapTopOverlay } from '@/features/map/components/MapTopOverlay';
import { YeloMap } from '@/features/map/components/YeloMap';
import { useNearbyYeloStations } from '@/features/yelo';

const MAP_DEFAULT_TOP_PADDING = 56;
const MAP_PERMISSION_BANNER_TOP_PADDING = 196;
const MAP_BOTTOM_PADDING = 52;

export function MapScreen() {
  const insets = useSafeAreaInsets();
  const location = useUserLocation();
  const isLocationDenied = location.status === 'denied';
  const stations = useNearbyYeloStations(location.coordinates);
  const busStops = useNearbyBusStops(location.coordinates);

  return (
    <View style={styles.container}>
      <YeloMap
        bottomPadding={insets.bottom + MAP_BOTTOM_PADDING}
        busStops={busStops}
        showsUserLocation={location.hasPermission}
        stations={stations}
        topPadding={
          insets.top +
          (isLocationDenied ? MAP_PERMISSION_BANNER_TOP_PADDING : MAP_DEFAULT_TOP_PADDING)
        }
        userCoordinates={location.coordinates}
      />

      <MapTopOverlay
        canAskAgain={location.canAskAgain}
        locationStatus={location.status}
        onPermissionAction={() => void location.handlePermissionAction()}
        topInset={insets.top}
      />

      <MapLegend bottomInset={insets.bottom} />
      <SobrietyDeclarationButton bottomInset={insets.bottom} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E7EEF4',
  },
});
