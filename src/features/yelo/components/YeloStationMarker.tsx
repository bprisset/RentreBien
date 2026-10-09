import { StyleSheet, Text, View } from 'react-native';
import { Marker } from 'react-native-maps';

import { MapCallout } from '@/components/MapCallout';
import { MapMarkerBadge } from '@/components/MapMarkerBadge';
import {
  YELO_STATION_STATUS_COLORS,
  getYeloStationStatus,
  type YeloStationStatus,
} from '@/features/yelo/constants/yelo.constants';
import type { YeloStation } from '@/features/yelo/types/yelo.types';
import { useTracksViewChanges } from '@/hooks/useTracksViewChanges';
import { formatDistance } from '@/lib/format-distance';
import { sumNullable } from '@/lib/numbers';

type YeloStationMarkerProps = {
  station: YeloStation;
};

export function YeloStationMarker({ station }: YeloStationMarkerProps) {
  const status = getYeloStationStatus(station);
  const totalPlaces = sumNullable([station.velosDisponibles, station.placesDisponibles]);
  const color = YELO_STATION_STATUS_COLORS[status];
  const label = `${station.velosDisponibles ?? '?'}/${totalPlaces ?? '?'}`;
  const tracksViewChanges = useTracksViewChanges(`${color}|${label}`);

  return (
    <Marker
      anchor={{ x: 0.5, y: 1 }}
      coordinate={{ latitude: station.latitude, longitude: station.longitude }}
      tracksViewChanges={tracksViewChanges}>
      <MapMarkerBadge color={color} icon="🚲" label={label} />

      <MapCallout
        accentColor={color}
        footer={station.distanceMetres !== null ? formatDistance(station.distanceMetres) : null}
        icon="🚲"
        subtitle={`Station Yélo · ${STATUS_LABELS[status]}`}
        title={station.name ?? 'Station Yélo'}>
        <View style={styles.stats}>
          <StatTile label="Vélos" value={station.velosDisponibles} />
          <StatTile label="Places libres" value={station.placesDisponibles} />
        </View>

        <Text style={styles.capacity}>Capacité totale : {totalPlaces ?? '?'}</Text>
      </MapCallout>
    </Marker>
  );
}

const STATUS_LABELS: Record<YeloStationStatus, string> = {
  available: 'Disponible',
  noBikes: 'Aucun vélo',
  full: 'Station pleine',
};

function StatTile({ label, value }: { label: string; value: number | null }) {
  return (
    <View style={styles.statTile}>
      <Text style={styles.statValue}>{value ?? '?'}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stats: {
    flexDirection: 'row',
    gap: 8,
  },
  statTile: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  capacity: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },
});
