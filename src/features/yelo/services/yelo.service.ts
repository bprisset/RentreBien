import type { Coordinates } from '@/features/location';
import type {
  NearbyYeloStationsApiResponse,
  YeloStation,
  YeloStationApiResponse,
} from '@/features/yelo/types/yelo.types';
import { average, minNullable, sumNullable } from '@/lib/numbers';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8082/api';

export async function fetchNearbyYeloStations(
  coordinates: Coordinates,
): Promise<YeloStation[]> {
  const url =
    `${API_BASE_URL}/yelo/stations/nearby` +
    `?lat=${encodeURIComponent(coordinates.latitude)}` +
    `&lon=${encodeURIComponent(coordinates.longitude)}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Yelo nearby stations request failed with status ${response.status}`);
  }

  const payload: NearbyYeloStationsApiResponse = await response.json();
  const normalizedStations = (payload.stations ?? []).map(normalizeStation);

  return mergeSplitStations(normalizedStations);
}

type NormalizedStation = YeloStation & { groupKey: string };

/**
 * Les noms Yélo sont prefixes par un numero de station (ex. "54 La Corniche"),
 * et certaines stations sont scindees en plusieurs bornes partageant ce meme
 * numero (ex. "02 Quai Valin 1" / "02 Quai valin 2"). On extrait ce numero
 * pour pouvoir regrouper, et on nettoie le nom affiche (prefixe + suffixe
 * d'index) en consequence.
 */
function parseStationName(rawName: string): { groupKey: string; displayName: string } {
  const match = rawName.match(/^(\d+)\s*(.*)$/);

  if (!match) {
    return { groupKey: rawName, displayName: rawName };
  }

  const [, leadingId, rest] = match;
  const displayName = rest.replace(/\s+\d+$/, '').trim();

  return { groupKey: leadingId, displayName: displayName || rest.trim() };
}

function normalizeStation(station: YeloStationApiResponse): NormalizedStation {
  const { groupKey, displayName } = parseStationName(station.name ?? '');

  return {
    id: station.id ?? '',
    name: displayName || null,
    latitude: station.lat ?? 0,
    longitude: station.lon ?? 0,
    placesDisponibles: station.places_disponibles,
    velosDisponibles: station.velos_disponibles,
    distanceMetres: station.distance_metres,
    groupKey,
  };
}

function mergeSplitStations(stations: NormalizedStation[]): YeloStation[] {
  const groups = new Map<string, NormalizedStation[]>();

  for (const station of stations) {
    const existingGroup = groups.get(station.groupKey) ?? [];
    existingGroup.push(station);
    groups.set(station.groupKey, existingGroup);
  }

  return Array.from(groups.values()).map(mergeStationGroup);
}

function mergeStationGroup(group: NormalizedStation[]): YeloStation {
  return {
    id: group.map((station) => station.id).join('+'),
    name: group[0].name,
    latitude: average(group.map((station) => station.latitude)),
    longitude: average(group.map((station) => station.longitude)),
    placesDisponibles: sumNullable(group.map((station) => station.placesDisponibles)),
    velosDisponibles: sumNullable(group.map((station) => station.velosDisponibles)),
    distanceMetres: minNullable(group.map((station) => station.distanceMetres)),
  };
}
