import { usePolledFetch } from '@/hooks/usePolledFetch';
import type { Coordinates } from '@/features/location';
import { fetchNearbyYeloStations } from '@/features/yelo/services/yelo.service';
import type { YeloStation } from '@/features/yelo/types/yelo.types';

const EMPTY_STATIONS: YeloStation[] = [];

export function useNearbyYeloStations(coordinates: Coordinates | null): YeloStation[] {
  return usePolledFetch(coordinates, fetchNearbyYeloStations, EMPTY_STATIONS);
}
