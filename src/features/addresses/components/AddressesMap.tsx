import { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

import type { DepartureArrival } from '@/features/addresses/hooks/useDepartureArrival';
import {
  ItineraryStationMarker,
  type Itinerary,
  type NavigationLocation,
} from '@/features/itinerary';
import { LA_ROCHELLE_INITIAL_REGION } from '@/features/map/constants/map.constants';

type AddressesMapProps = {
  bottomPadding: number;
  isNavigating: boolean;
  itinerary: Itinerary | null;
  navigationLocation: NavigationLocation | null;
  showsUserLocation: boolean;
  topPadding: number;
  trip: DepartureArrival;
};

/** Carte de saisie : un appui long place un point, les marqueurs montrent départ et arrivée. */
export function AddressesMap({
  bottomPadding,
  isNavigating,
  itinerary,
  navigationLocation,
  showsUserLocation,
  topPadding,
  trip,
}: AddressesMapProps) {
  const { arrival, departure } = trip;
  const mapRef = useRef<MapView>(null);
  const [isMapReady, setIsMapReady] = useState(false);

  useEffect(() => {
    if (isNavigating || !isMapReady || !itinerary || itinerary.trace.length < 2) return;

    mapRef.current?.fitToCoordinates(itinerary.trace, {
      animated: true,
      edgePadding: {
        top: topPadding + 16,
        right: 28,
        bottom: bottomPadding + 16,
        left: 28,
      },
    });
  }, [bottomPadding, isMapReady, isNavigating, itinerary, topPadding]);

  useEffect(() => {
    if (!isMapReady || !isNavigating || !navigationLocation) return;

    mapRef.current?.animateCamera(
      {
        center: navigationLocation.coordinates,
        heading: navigationLocation.heading ?? 0,
        pitch: 45,
        zoom: 17,
      },
      { duration: 700 },
    );
  }, [isMapReady, isNavigating, navigationLocation]);

  return (
    <MapView
      ref={mapRef}
      {...(isMapReady
        ? { mapPadding: { top: topPadding, right: 12, bottom: bottomPadding, left: 12 } }
        : {})}
      initialRegion={LA_ROCHELLE_INITIAL_REGION}
      onLongPress={(event) => void trip.fillFromMap(event.nativeEvent.coordinate)}
      onMapReady={() => setIsMapReady(true)}
      provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
      showsUserLocation={showsUserLocation}
      style={StyleSheet.absoluteFill}
      toolbarEnabled={false}>
      {itinerary ? (
        <Polyline coordinates={itinerary.trace} strokeColor="#208AEF" strokeWidth={6} />
      ) : null}

      {departure.address && <Marker coordinate={departure.address.coordinates} pinColor="green" />}
      {arrival.address && <Marker coordinate={arrival.address.coordinates} pinColor="red" />}

      {itinerary?.departureStation ? (
        <ItineraryStationMarker kind="departure" station={itinerary.departureStation} />
      ) : null}

      {itinerary?.arrivalStation ? (
        <ItineraryStationMarker kind="arrival" station={itinerary.arrivalStation} />
      ) : null}
    </MapView>
  );
}
