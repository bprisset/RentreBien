import { StyleSheet, Text } from 'react-native';
import { Marker } from 'react-native-maps';

import { MapCallout } from '@/components/MapCallout';
import { MapMarkerBadge } from '@/components/MapMarkerBadge';
import type {
  ItineraryArrivalStation,
  ItineraryDepartureStation,
} from '@/features/itinerary/types/itinerary.types';
import { useTracksViewChanges } from '@/hooks/useTracksViewChanges';
import { formatDistance } from '@/lib/format-distance';

const DEPARTURE_STATION_COLOR = '#22C55E';
const ARRIVAL_STATION_COLOR = '#FFDD00';

type ItineraryStationMarkerProps =
  | { kind: 'departure'; station: ItineraryDepartureStation }
  | { kind: 'arrival'; station: ItineraryArrivalStation };

export function ItineraryStationMarker({ kind, station }: ItineraryStationMarkerProps) {
  const isDeparture = kind === 'departure';
  const color = isDeparture ? DEPARTURE_STATION_COLOR : ARRIVAL_STATION_COLOR;
  const distance = isDeparture
    ? station.distanceFromDepartureMetres
    : station.distanceToArrivalMetres;
  const tracksViewChanges = useTracksViewChanges(
    `${kind}|${station.id}|${distance}`,
  );

  return (
    <Marker
      anchor={{ x: 0.5, y: 1 }}
      coordinate={station.coordinates}
      tracksViewChanges={tracksViewChanges}
      zIndex={10}>
      <MapMarkerBadge
        color={color}
        icon="🚲"
        label={isDeparture ? 'PRISE' : 'RETOUR'}
      />

      <MapCallout
        accentColor={color}
        footer={`${formatDistance(distance)} ${isDeparture ? 'du départ' : "de l'arrivée"}`}
        icon="🚲"
        subtitle={isDeparture ? 'Station de prise Yélo' : 'Station de restitution Yélo'}
        title={station.name ?? 'Station Yélo'}>
        <Text style={styles.places}>
          {isDeparture
            ? `${station.bikesAvailable} vélo${station.bikesAvailable > 1 ? 's' : ''} disponible${station.bikesAvailable > 1 ? 's' : ''}`
            : `${station.placesDisponibles} place${station.placesDisponibles > 1 ? 's' : ''} libre${station.placesDisponibles > 1 ? 's' : ''}`}
        </Text>
      </MapCallout>
    </Marker>
  );
}

const styles = StyleSheet.create({
  places: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
  },
});
