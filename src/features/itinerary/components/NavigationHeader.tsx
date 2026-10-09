import { StyleSheet, Text, View } from 'react-native';

import type { Coordinates } from '@/features/location';
import { getItineraryProgress } from '@/features/itinerary/lib/itinerary-progress';
import type { Itinerary } from '@/features/itinerary/types/itinerary.types';
import { formatDistance } from '@/lib/format-distance';

type NavigationHeaderProps = {
  coordinates: Coordinates | null;
  itinerary: Itinerary;
  trackingError: string | null;
};

export function NavigationHeader({
  coordinates,
  itinerary,
  trackingError,
}: NavigationHeaderProps) {
  const progress = coordinates ? getItineraryProgress(itinerary, coordinates) : null;
  const departureStation = itinerary.departureStation;
  const station = itinerary.arrivalStation;
  const departureStationIsNext =
    departureStation !== null && !progress?.hasReachedDepartureStation;
  const arrivalStationIsNext =
    !departureStationIsNext && station !== null && !progress?.hasReachedArrivalStation;
  const title = getInstructionTitle(
    itinerary,
    progress?.hasReachedArrival ?? false,
    departureStationIsNext,
    arrivalStationIsNext,
  );
  const subtitle = getInstructionSubtitle(
    itinerary,
    departureStationIsNext,
    arrivalStationIsNext,
  );
  const remainingDistance = progress?.remainingDistanceMetres ?? itinerary.distanceMetres;
  const remainingDuration = progress?.remainingDurationSeconds ?? itinerary.durationSeconds;

  return (
    <View style={styles.container}>
      <Text numberOfLines={2} style={styles.instruction}>
        {title}
      </Text>
      <Text numberOfLines={2} style={styles.subtitle}>
        {subtitle}
      </Text>

      <View style={styles.stats}>
        <Text style={styles.stat}>{formatDistance(remainingDistance)}</Text>
        <Text style={styles.separator}>·</Text>
        <Text style={styles.stat}>{formatDuration(remainingDuration)}</Text>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${Math.round((progress?.progressRatio ?? 0) * 100)}%` },
          ]}
        />
      </View>

      {trackingError ? <Text style={styles.error}>{trackingError}</Text> : null}
    </View>
  );
}

function getInstructionTitle(
  itinerary: Itinerary,
  hasReachedArrival: boolean,
  departureStationIsNext: boolean,
  arrivalStationIsNext: boolean,
): string {
  if (hasReachedArrival) return 'Vous êtes arrivé';

  if (departureStationIsNext) {
    return `Marchez jusqu'à ${itinerary.departureStation?.name ?? 'la station Yélo'}`;
  }

  if (arrivalStationIsNext) {
    return `Roulez jusqu'à ${itinerary.arrivalStation?.name ?? 'la station Yélo'}`;
  }

  if (itinerary.arrivalStation) return "Continuez à pied jusqu'à l'arrivée";
  if (itinerary.profile === 'bus') return "Suivez l'itinéraire jusqu'à l'arrivée";

  return "Marchez jusqu'à l'arrivée";
}

function getInstructionSubtitle(
  itinerary: Itinerary,
  departureStationIsNext: boolean,
  arrivalStationIsNext: boolean,
): string {
  if (departureStationIsNext && itinerary.departureStation) {
    const bikes = itinerary.departureStation.bikesAvailable;
    return `Prenez un vélo ici · ${bikes} vélo${bikes > 1 ? 's' : ''} disponible${bikes > 1 ? 's' : ''}`;
  }

  if (arrivalStationIsNext && itinerary.arrivalStation) {
    const places = itinerary.arrivalStation.placesDisponibles;
    return `Rendez le vélo ici · ${places} place${places > 1 ? 's' : ''} libre${places > 1 ? 's' : ''}`;
  }

  if (itinerary.arrivalStation) return 'Dernière portion à pied';
  if (itinerary.profile === 'bus') return 'Trajet en bus sélectionné';

  return 'Navigation piétonne';
}

function formatDuration(durationSeconds: number): string {
  const minutes = Math.max(1, Math.round(durationSeconds / 60));
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) return `${minutes} min`;
  if (remainingMinutes === 0) return `${hours} h`;

  return `${hours} h ${remainingMinutes} min`;
}

const styles = StyleSheet.create({
  container: {
    gap: 5,
  },
  instruction: {
    color: '#0F172A',
    fontSize: 19,
    fontWeight: '900',
    lineHeight: 24,
  },
  subtitle: {
    color: '#475569',
    fontSize: 13,
    fontWeight: '600',
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  stat: {
    color: '#0B5FA5',
    fontSize: 15,
    fontWeight: '800',
  },
  separator: {
    color: '#94A3B8',
    fontSize: 15,
  },
  progressTrack: {
    height: 5,
    overflow: 'hidden',
    borderRadius: 3,
    backgroundColor: '#DBEAFE',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#208AEF',
  },
  error: {
    color: '#B91C1C',
    fontSize: 12,
    fontWeight: '700',
  },
});
