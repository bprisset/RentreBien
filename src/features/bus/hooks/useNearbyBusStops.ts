import { usePolledFetch } from '@/hooks/usePolledFetch';
import { fetchNearbyBusStops } from '@/features/bus/services/bus.service';
import type { BusStop } from '@/features/bus/types/bus.types';
import type { Coordinates } from '@/features/location';

const EMPTY_STOPS: BusStop[] = [];

export function useNearbyBusStops(coordinates: Coordinates | null): BusStop[] {
  return usePolledFetch(coordinates, fetchNearbyBusStops, EMPTY_STOPS);
}
