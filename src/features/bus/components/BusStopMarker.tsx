import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Marker, type MapMarker } from 'react-native-maps';

import { MapCallout } from '@/components/MapCallout';
import { MapMarkerBadge } from '@/components/MapMarkerBadge';
import { getBusLineColors } from '@/features/bus/constants/bus-lines.constants';
import {
  BUS_STOP_STATUS_COLORS,
  IMMINENT_DEPARTURE_THRESHOLD_MINUTES,
  getBusStopStatus,
} from '@/features/bus/constants/bus.constants';
import type { BusStop } from '@/features/bus/types/bus.types';
import { useTracksViewChanges } from '@/hooks/useTracksViewChanges';
import { formatDistance } from '@/lib/format-distance';

const MAX_VISIBLE_DEPARTURES = 4;
/** Au-dela, la destination risque d'etre tronquee sur une seule ligne. */
const MAX_COLLAPSED_DESTINATION_LENGTH = 20;
/** Delai laisse a la carte pour creer le marqueur recree avant de rouvrir sa bulle. */
const CALLOUT_REOPEN_DELAY_MS = 50;

type BusStopMarkerProps = {
  stop: BusStop;
};

export function BusStopMarker({ stop }: BusStopMarkerProps) {
  const status = getBusStopStatus(stop);
  const upcomingDepartures = stop.departures.filter(
    (departure) => departure.minutesUntilDeparture >= 0,
  );
  const visibleDepartures = upcomingDepartures.slice(0, MAX_VISIBLE_DEPARTURES);
  const hiddenDeparturesCount = upcomingDepartures.length - visibleDepartures.length;
  const color = BUS_STOP_STATUS_COLORS[status];
  const label =
    upcomingDepartures.length > 0
      ? formatCompactMinutesUntilDeparture(upcomingDepartures[0].minutesUntilDeparture)
      : 'X';
  const hasLongDestination = visibleDepartures.some(
    (departure) => (departure.destination?.length ?? 0) > MAX_COLLAPSED_DESTINATION_LENGTH,
  );

  const markerRef = useRef<MapMarker>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const isReopenPending = useRef(false);

  // Sur Android, react-native-maps fige la taille de la bulle a sa premiere
  // ouverture et ne la recalcule jamais. On recree donc le marqueur des que
  // la hauteur de la bulle change (depliee/repliee, nombre de lignes).
  const calloutLayoutKey = [
    isExpanded ? 'expanded' : 'collapsed',
    visibleDepartures.length,
    hiddenDeparturesCount > 0,
    hasLongDestination,
  ].join('|');
  const tracksViewChanges = useTracksViewChanges(`${color}|${label}|${calloutLayoutKey}`);

  useEffect(() => {
    if (!isReopenPending.current) return;

    isReopenPending.current = false;
    const timeout = setTimeout(() => markerRef.current?.showCallout(), CALLOUT_REOPEN_DELAY_MS);

    return () => clearTimeout(timeout);
  }, [isExpanded]);

  const toggleExpanded = () => {
    if (!hasLongDestination) return;

    isReopenPending.current = true;
    setIsExpanded((previous) => !previous);
  };

  return (
    <Marker
      key={calloutLayoutKey}
      ref={markerRef}
      anchor={{ x: 0.5, y: 1 }}
      coordinate={{ latitude: stop.latitude, longitude: stop.longitude }}
      tracksViewChanges={tracksViewChanges}>
      <MapMarkerBadge color={color} icon="🚌" label={label} />

      <MapCallout
        accentColor={color}
        footer={stop.distanceMetres !== null ? formatDistance(stop.distanceMetres) : null}
        icon="🚌"
        onPress={toggleExpanded}
        subtitle={status === 'imminent' ? 'Départ imminent' : 'Prochains départs'}
        title={stop.name ?? 'Arrêt de bus'}>
        {visibleDepartures.map((departure, index) => {
          const isImminent = departure.minutesUntilDeparture <= IMMINENT_DEPARTURE_THRESHOLD_MINUTES;
          const lineColors = getBusLineColors(departure.ligne);

          return (
            <View
              key={`${departure.ligne ?? '?'}-${departure.heureDepart}-${index}`}
              style={styles.departureRow}>
              <View style={[styles.lineChip, { backgroundColor: lineColors.background }]}>
                <Text numberOfLines={1} style={[styles.lineChipText, { color: lineColors.text }]}>
                  {departure.ligne ?? '?'}
                </Text>
              </View>

              <Text numberOfLines={isExpanded ? undefined : 1} style={styles.destination}>
                {departure.destination ?? '?'}
              </Text>

              <Text style={[styles.time, isImminent && { color: BUS_STOP_STATUS_COLORS.imminent }]}>
                {formatMinutesUntilDeparture(departure.minutesUntilDeparture)}
              </Text>
            </View>
          );
        })}

        {hiddenDeparturesCount > 0 ? (
          <Text style={styles.more}>+{hiddenDeparturesCount} autre(s) bus</Text>
        ) : null}

        {hasLongDestination ? (
          <Text style={styles.hint}>
            {isExpanded ? 'Touchez pour réduire' : 'Touchez pour voir les destinations en entier'}
          </Text>
        ) : null}
      </MapCallout>
    </Marker>
  );
}

function formatMinutesUntilDeparture(minutes: number): string {
  return minutes <= 0 ? 'Imminent' : `${minutes} min`;
}

function formatCompactMinutesUntilDeparture(minutes: number): string {
  return minutes <= 0 ? '<1m' : `${minutes}m`;
}

const styles = StyleSheet.create({
  departureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  lineChip: {
    minWidth: 30,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    alignItems: 'center',
  },
  lineChipText: {
    fontSize: 12,
    fontWeight: '800',
  },
  destination: {
    flex: 1,
    fontSize: 13,
    color: '#334155',
  },
  time: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  more: {
    fontSize: 12,
    color: '#64748B',
  },
  hint: {
    fontSize: 11,
    fontStyle: 'italic',
    color: '#94A3B8',
    textAlign: 'center',
  },
});
