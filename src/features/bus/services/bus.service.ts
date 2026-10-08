import type { Coordinates } from '@/features/location';
import type {
  BusDeparture,
  BusDepartureApiResponse,
  BusStop,
  BusStopApiResponse,
  NearbyBusStopsApiResponse,
} from '@/features/bus/types/bus.types';
import { average, minNullable } from '@/lib/numbers';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8082/api';

export async function fetchNearbyBusStops(coordinates: Coordinates): Promise<BusStop[]> {
  const now = new Date();

  const url =
    `${API_BASE_URL}/bus/stops/nearby` +
    `?lat=${encodeURIComponent(coordinates.latitude)}` +
    `&lon=${encodeURIComponent(coordinates.longitude)}` +
    `&horaire=${encodeURIComponent(formatHoraire(now))}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Bus nearby stops request failed with status ${response.status}`);
  }

  const payload: NearbyBusStopsApiResponse = await response.json();
  const departuresByStopName = groupDeparturesByStopName(payload.bus ?? [], now);
  const stops = (payload.arrets ?? []).map((stop) => normalizeStop(stop, departuresByStopName));

  // L'API ne renvoie que les departs des 15 prochaines minutes : un arret
  // sans depart a venir n'a pas d'interet sur la carte.
  return mergeStopsBySameName(stops).filter((stop) =>
    stop.departures.some((departure) => departure.minutesUntilDeparture >= 0),
  );
}

/**
 * Un meme arret physique (ex. de chaque cote de la route) peut etre expose
 * comme plusieurs quais distincts partageant le meme nom. On les regroupe en
 * un seul point, puisqu'ils representent le meme lieu pour l'utilisateur.
 */
function mergeStopsBySameName(stops: BusStop[]): BusStop[] {
  const groups = new Map<string, BusStop[]>();

  for (const stop of stops) {
    const key = stop.name?.trim() || stop.id;
    const existingGroup = groups.get(key) ?? [];
    existingGroup.push(stop);
    groups.set(key, existingGroup);
  }

  return Array.from(groups.values()).map(mergeStopGroup);
}

function mergeStopGroup(group: BusStop[]): BusStop {
  return {
    id: group.map((stop) => stop.id).join('+'),
    name: group[0].name,
    latitude: average(group.map((stop) => stop.latitude)),
    longitude: average(group.map((stop) => stop.longitude)),
    distanceMetres: minNullable(group.map((stop) => stop.distanceMetres)),
    departures: dedupeDepartures(group.flatMap((stop) => stop.departures)),
  };
}

function dedupeDepartures(departures: BusDeparture[]): BusDeparture[] {
  const departureByKey = new Map<string, BusDeparture>();

  for (const departure of departures) {
    const key = `${departure.ligne ?? ''}|${departure.heureDepart}`;
    if (!departureByKey.has(key)) departureByKey.set(key, departure);
  }

  return Array.from(departureByKey.values());
}

function formatHoraire(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${hours}:${minutes}`;
}

function groupDeparturesByStopName(
  departures: BusDepartureApiResponse[],
  now: Date,
): Map<string, BusDeparture[]> {
  const departuresByStopName = new Map<string, BusDeparture[]>();

  for (const departure of departures) {
    if (!departure.arret || !departure.heure_depart) continue;

    const normalized: BusDeparture = {
      ligne: departure.ligne,
      destination: departure.destination,
      heureDepart: departure.heure_depart,
      minutesUntilDeparture: getMinutesUntilDeparture(departure.heure_depart, now),
    };

    const existingDepartures = departuresByStopName.get(departure.arret) ?? [];
    existingDepartures.push(normalized);
    departuresByStopName.set(departure.arret, existingDepartures);
  }

  return departuresByStopName;
}

function getMinutesUntilDeparture(heureDepart: string, now: Date): number {
  const [hours, minutes, seconds] = heureDepart.split(':').map(Number);
  const departure = new Date(now);
  departure.setHours(hours, minutes, seconds || 0, 0);

  return Math.round((departure.getTime() - now.getTime()) / 60_000);
}

function normalizeStop(
  stop: BusStopApiResponse,
  departuresByStopName: Map<string, BusDeparture[]>,
): BusStop {
  return {
    id: stop.id ?? '',
    name: stop.name,
    latitude: stop.lat ?? 0,
    longitude: stop.lon ?? 0,
    distanceMetres: stop.distance_metres,
    departures: (stop.name ? departuresByStopName.get(stop.name) : undefined) ?? [],
  };
}
