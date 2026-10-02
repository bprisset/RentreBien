import { Platform, StyleSheet } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

import { LA_ROCHELLE_INITIAL_REGION } from '@/features/map/constants/map.constants';
import type { DepartureArrival } from '@/features/addresses/hooks/useDepartureArrival';

type AddressesMapProps = {
  bottomPadding: number;
  showsUserLocation: boolean;
  topPadding: number;
  trip: DepartureArrival;
};

/** Carte de saisie : un appui long place un point, les marqueurs montrent départ et arrivée. */
export function AddressesMap({
  bottomPadding,
  showsUserLocation,
  topPadding,
  trip,
}: AddressesMapProps) {
  const { arrival, departure } = trip;

  return (
    <MapView
      initialRegion={LA_ROCHELLE_INITIAL_REGION}
      mapPadding={{ top: topPadding, right: 12, bottom: bottomPadding, left: 12 }}
      onLongPress={(event) => void trip.fillFromMap(event.nativeEvent.coordinate)}
      provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
      showsUserLocation={showsUserLocation}
      style={StyleSheet.absoluteFill}
      toolbarEnabled={false}>
      {departure.address && <Marker coordinate={departure.address.coordinates} pinColor="green" />}
      {arrival.address && <Marker coordinate={arrival.address.coordinates} pinColor="red" />}
    </MapView>
  );
}
