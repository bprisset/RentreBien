import type { Coordinates } from '@/features/location';

export type ItineraryProfile = 'foot-walking' | 'cycling' | 'bus';

type BaseItineraryStation = {
  coordinates: Coordinates;
  id: string | null;
  name: string | null;
};

export type ItineraryDepartureStation = BaseItineraryStation & {
  bikesAvailable: number;
  distanceFromDepartureMetres: number;
};

export type ItineraryArrivalStation = BaseItineraryStation & {
  distanceToArrivalMetres: number;
  placesDisponibles: number;
};

export type Itinerary = {
  arrivalStation: ItineraryArrivalStation | null;
  departureStation: ItineraryDepartureStation | null;
  distanceMetres: number;
  durationSeconds: number;
  profile: ItineraryProfile;
  trace: Coordinates[];
};

export type ItineraryApiResponse = {
  distance_metres?: number;
  duree_secondes?: number;
  message?: string;
  profil?: string;
  station_depart?: {
    distance_depart_metres?: number;
    id?: string | null;
    lat?: number;
    lon?: number;
    name?: string | null;
    velos_disponibles?: number;
  };
  station_arrivee?: {
    distance_arrivee_metres?: number;
    id?: string | null;
    lat?: number;
    lon?: number;
    name?: string | null;
    places_disponibles?: number;
  };
  trace?: { lat?: number; lon?: number }[];
};
