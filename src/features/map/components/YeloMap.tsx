import { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet } from 'react-native';
import MapView, { Polygon, PROVIDER_GOOGLE } from 'react-native-maps';

import type { Coordinates } from '@/features/location';
import {
  LA_ROCHELLE_INITIAL_REGION,
  USER_LOCATION_REGION_DELTA,
  YELO_SERVICE_AREA,
} from '@/features/map/constants/map.constants';

type YeloMapProps = {
  bottomPadding: number;
  showsUserLocation: boolean;
  topPadding: number;
  userCoordinates: Coordinates | null;
};

export function YeloMap({
  bottomPadding,
  showsUserLocation,
  topPadding,
  userCoordinates,
}: YeloMapProps) {
  const mapRef = useRef<MapView>(null);
  const [isMapReady, setIsMapReady] = useState(false);

  useEffect(() => {
    if (!isMapReady || !userCoordinates) return;

    mapRef.current?.animateToRegion(
      {
        ...userCoordinates,
        ...USER_LOCATION_REGION_DELTA,
      },
      700,
    );
  }, [isMapReady, userCoordinates]);

  return (
    <MapView
      ref={mapRef}
      initialRegion={LA_ROCHELLE_INITIAL_REGION}
      loadingEnabled
      mapPadding={{
        top: topPadding,
        right: 12,
        bottom: bottomPadding,
        left: 12,
      }}
      onMapReady={() => setIsMapReady(true)}
      provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
      showsMyLocationButton={showsUserLocation}
      showsUserLocation={showsUserLocation}
      style={styles.map}
      toolbarEnabled={false}>
      <Polygon
        coordinates={YELO_SERVICE_AREA}
        fillColor="rgba(32, 138, 239, 0.10)"
        strokeColor="#208AEF"
        strokeWidth={3}
      />
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
});
