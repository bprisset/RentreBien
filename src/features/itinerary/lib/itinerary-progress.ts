import type { Coordinates } from '@/features/location';
import type { Itinerary } from '@/features/itinerary/types/itinerary.types';

const EARTH_RADIUS_METERS = 6_371_000;
const ARRIVAL_THRESHOLD_METERS = 30;
const STATION_THRESHOLD_METERS = 40;

export type ItineraryProgress = {
  hasReachedArrival: boolean;
  hasReachedArrivalStation: boolean;
  hasReachedDepartureStation: boolean;
  progressRatio: number;
  remainingDistanceMetres: number;
  remainingDurationSeconds: number;
};

export function getItineraryProgress(
  itinerary: Itinerary,
  coordinates: Coordinates,
): ItineraryProgress {
  const nearestIndex = findNearestPointIndex(itinerary.trace, coordinates);
  const totalTraceDistance = sumTraceDistance(itinerary.trace, 0);
  const remainingTraceDistance =
    distanceInMeters(coordinates, itinerary.trace[nearestIndex]) +
    sumTraceDistance(itinerary.trace, nearestIndex);
  const progressRatio =
    totalTraceDistance > 0
      ? Math.min(1, Math.max(0, 1 - remainingTraceDistance / totalTraceDistance))
      : 0;
  const arrivalCoordinates = itinerary.trace[itinerary.trace.length - 1];
  const station = itinerary.arrivalStation;
  const departureStation = itinerary.departureStation;
  const arrivalStationIndex = station
    ? findNearestPointIndex(itinerary.trace, station.coordinates)
    : -1;
  const departureStationIndex = departureStation
    ? findNearestPointIndex(itinerary.trace, departureStation.coordinates)
    : -1;

  return {
    hasReachedArrival:
      distanceInMeters(coordinates, arrivalCoordinates) <= ARRIVAL_THRESHOLD_METERS,
    hasReachedArrivalStation:
      station === null ||
      nearestIndex >= arrivalStationIndex ||
      distanceInMeters(coordinates, station.coordinates) <= STATION_THRESHOLD_METERS,
    hasReachedDepartureStation:
      departureStation === null ||
      nearestIndex >= departureStationIndex ||
      distanceInMeters(coordinates, departureStation.coordinates) <= STATION_THRESHOLD_METERS,
    progressRatio,
    remainingDistanceMetres: Math.max(0, Math.round(itinerary.distanceMetres * (1 - progressRatio))),
    remainingDurationSeconds: Math.max(
      0,
      Math.round(itinerary.durationSeconds * (1 - progressRatio)),
    ),
  };
}

function findNearestPointIndex(trace: Coordinates[], coordinates: Coordinates): number {
  let nearestIndex = 0;
  let nearestDistance = Number.POSITIVE_INFINITY;

  trace.forEach((point, index) => {
    const distance = distanceInMeters(coordinates, point);

    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestIndex = index;
    }
  });

  return nearestIndex;
}

function sumTraceDistance(trace: Coordinates[], startIndex: number): number {
  let distance = 0;

  for (let index = startIndex; index < trace.length - 1; index += 1) {
    distance += distanceInMeters(trace[index], trace[index + 1]);
  }

  return distance;
}

function distanceInMeters(from: Coordinates, to: Coordinates): number {
  const latitude1 = degreesToRadians(from.latitude);
  const latitude2 = degreesToRadians(to.latitude);
  const latitudeDelta = degreesToRadians(to.latitude - from.latitude);
  const longitudeDelta = degreesToRadians(to.longitude - from.longitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(latitude1) * Math.cos(latitude2) * Math.sin(longitudeDelta / 2) ** 2;

  return EARTH_RADIUS_METERS * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}
