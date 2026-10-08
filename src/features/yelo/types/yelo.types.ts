export type YeloStation = {
  id: string;
  name: string | null;
  latitude: number;
  longitude: number;
  placesDisponibles: number | null;
  velosDisponibles: number | null;
  distanceMetres: number | null;
};

export type YeloStationApiResponse = {
  id: string | null;
  name: string | null;
  lat: number | null;
  lon: number | null;
  places_disponibles: number | null;
  velos_disponibles: number | null;
  distance_metres: number | null;
};

export type NearbyYeloStationsApiResponse = {
  updated_at: string | null;
  stations: YeloStationApiResponse[];
};
