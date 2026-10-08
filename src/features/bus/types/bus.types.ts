export type BusDeparture = {
  ligne: string | null;
  destination: string | null;
  heureDepart: string;
  minutesUntilDeparture: number;
};

export type BusStop = {
  id: string;
  name: string | null;
  latitude: number;
  longitude: number;
  distanceMetres: number | null;
  departures: BusDeparture[];
};

export type BusStopApiResponse = {
  id: string | null;
  name: string | null;
  lat: number | null;
  lon: number | null;
  distance_metres: number | null;
};

export type BusDepartureApiResponse = {
  ligne: string | null;
  destination: string | null;
  arret: string | null;
  heure_depart: string | null;
};

export type NearbyBusStopsApiResponse = {
  arrets: BusStopApiResponse[];
  horaire?: string;
  horaire_max?: string;
  bus?: BusDepartureApiResponse[];
};
