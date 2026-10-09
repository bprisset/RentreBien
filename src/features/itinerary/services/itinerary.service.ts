import type { Coordinates } from '@/features/location';
import type {
  Itinerary,
  ItineraryApiResponse,
  ItineraryArrivalStation,
  ItineraryDepartureStation,
  ItineraryProfile,
} from '@/features/itinerary/types/itinerary.types';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8082/api';

type FetchItineraryParameters = {
  arrival: Coordinates;
  departure: Coordinates;
  profile: ItineraryProfile;
  signal?: AbortSignal;
};

export async function fetchItinerary({
  arrival,
  departure,
  profile,
  signal,
}: FetchItineraryParameters): Promise<Itinerary> {
  const query = new URLSearchParams({
    'depart[lat]': String(departure.latitude),
    'depart[lon]': String(departure.longitude),
    'arrivee[lat]': String(arrival.latitude),
    'arrivee[lon]': String(arrival.longitude),
    profil: profile,
  });

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/itineraire?${query}`, { signal });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw error;
    throw new Error("Impossible de joindre le service de calcul d'itinéraire.");
  }

  const payload = (await response.json().catch(() => ({}))) as ItineraryApiResponse;

  if (!response.ok) {
    throw new Error(payload.message ?? `Le calcul d'itinéraire a échoué (${response.status}).`);
  }

  return normalizeItinerary(payload, profile);
}

export function isItineraryProfile(value: unknown): value is ItineraryProfile {
  return value === 'foot-walking' || value === 'cycling' || value === 'bus';
}

function normalizeItinerary(
  payload: ItineraryApiResponse,
  requestedProfile: ItineraryProfile,
): Itinerary {
  const trace = (payload.trace ?? [])
    .filter(
      (point): point is { lat: number; lon: number } =>
        isFiniteNumber(point.lat) && isFiniteNumber(point.lon),
    )
    .map((point) => ({ latitude: point.lat, longitude: point.lon }));

  if (
    !isFiniteNumber(payload.distance_metres) ||
    !isFiniteNumber(payload.duree_secondes) ||
    trace.length < 2
  ) {
    throw new Error("L'itinéraire reçu est invalide.");
  }

  const departureStation = normalizeDepartureStation(payload.station_depart);
  const arrivalStation = normalizeArrivalStation(payload.station_arrivee);

  if (requestedProfile === 'cycling' && (!departureStation || !arrivalStation)) {
    throw new Error("L'itinéraire vélo ne contient pas ses stations de départ et de retour.");
  }

  return {
    arrivalStation,
    departureStation,
    distanceMetres: payload.distance_metres,
    durationSeconds: payload.duree_secondes,
    profile: isItineraryProfile(payload.profil) ? payload.profil : requestedProfile,
    trace,
  };
}

function normalizeDepartureStation(
  station: ItineraryApiResponse['station_depart'],
): ItineraryDepartureStation | null {
  if (
    !station ||
    !isFiniteNumber(station.lat) ||
    !isFiniteNumber(station.lon) ||
    !isFiniteNumber(station.velos_disponibles) ||
    !isFiniteNumber(station.distance_depart_metres)
  ) {
    return null;
  }

  return {
    bikesAvailable: station.velos_disponibles,
    coordinates: { latitude: station.lat, longitude: station.lon },
    distanceFromDepartureMetres: station.distance_depart_metres,
    id: station.id ?? null,
    name: station.name ?? null,
  };
}

function normalizeArrivalStation(
  station: ItineraryApiResponse['station_arrivee'],
): ItineraryArrivalStation | null {
  if (
    !station ||
    !isFiniteNumber(station.lat) ||
    !isFiniteNumber(station.lon) ||
    !isFiniteNumber(station.places_disponibles) ||
    !isFiniteNumber(station.distance_arrivee_metres)
  ) {
    return null;
  }

  return {
    coordinates: { latitude: station.lat, longitude: station.lon },
    distanceToArrivalMetres: station.distance_arrivee_metres,
    id: station.id ?? null,
    name: station.name ?? null,
    placesDisponibles: station.places_disponibles,
  };
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}
