import { StyleSheet, Text, View } from 'react-native';

import type { Itinerary } from '@/features/itinerary/types/itinerary.types';
import { formatDistance } from '@/lib/format-distance';

type ItinerarySummaryProps = {
  itinerary: Itinerary;
};

export function ItinerarySummary({ itinerary }: ItinerarySummaryProps) {
  const departureStation = itinerary.departureStation;
  const arrivalStation = itinerary.arrivalStation;

  return (
    <View style={styles.container}>
      <Text style={styles.summary}>
        {PROFILE_ICONS[itinerary.profile]} {formatDistance(itinerary.distanceMetres)} ·{' '}
        {formatDuration(itinerary.durationSeconds)}
      </Text>

      {departureStation && arrivalStation ? (
        <View style={styles.stations}>
          <View style={[styles.stationCard, styles.departureStationCard]}>
            <Text style={[styles.stationTitle, styles.departureStationTitle]}>
              🚲 Prendre un vélo ici
            </Text>
            <Text numberOfLines={1} style={styles.stationName}>
              {departureStation.name ?? 'Station Yélo'}
            </Text>
            <Text style={[styles.stationDetails, styles.departureStationDetails]}>
              {formatAvailableBikes(departureStation.bikesAvailable)} ·{' '}
              {formatDistance(departureStation.distanceFromDepartureMetres)} du départ
            </Text>
          </View>

          <View style={styles.stationCard}>
            <Text style={styles.stationTitle}>🚲 Rendre le vélo ici</Text>
            <Text numberOfLines={1} style={styles.stationName}>
              {arrivalStation.name ?? 'Station Yélo'}
            </Text>
            <Text style={styles.stationDetails}>
              {formatAvailableDocks(arrivalStation.placesDisponibles)} ·{' '}
              {formatDistance(arrivalStation.distanceToArrivalMetres)} de l&apos;arrivée
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const PROFILE_ICONS: Record<Itinerary['profile'], string> = {
  'foot-walking': '🚶',
  cycling: '🚲',
  bus: '🚌',
};

function formatDuration(durationSeconds: number): string {
  const minutes = Math.max(1, Math.round(durationSeconds / 60));
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) return `${minutes} min`;
  if (remainingMinutes === 0) return `${hours} h`;

  return `${hours} h ${remainingMinutes} min`;
}

function formatAvailableDocks(placesDisponibles: number): string {
  return `${placesDisponibles} place${placesDisponibles > 1 ? 's' : ''} libre${placesDisponibles > 1 ? 's' : ''}`;
}

function formatAvailableBikes(bikesAvailable: number): string {
  return `${bikesAvailable} vélo${bikesAvailable > 1 ? 's' : ''} disponible${bikesAvailable > 1 ? 's' : ''}`;
}

const styles = StyleSheet.create({
  container: {
    gap: 7,
  },
  summary: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
  },
  stations: {
    gap: 6,
  },
  stationCard: {
    gap: 2,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#EAB308',
    borderRadius: 12,
    backgroundColor: '#FEFCE8',
  },
  departureStationCard: {
    borderColor: '#22C55E',
    backgroundColor: '#F0FDF4',
  },
  stationTitle: {
    color: '#854D0E',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  departureStationTitle: {
    color: '#166534',
  },
  stationName: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
  },
  stationDetails: {
    color: '#713F12',
    fontSize: 12,
  },
  departureStationDetails: {
    color: '#166534',
  },
});
