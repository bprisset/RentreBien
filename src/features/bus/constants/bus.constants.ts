import type { BusStop } from '@/features/bus/types/bus.types';

export type BusStopStatus = 'imminent' | 'normal';

export const BUS_STOP_STATUS_COLORS: Record<BusStopStatus, string> = {
  imminent: '#208AEF',
  normal: '#64748B',
};

export const IMMINENT_DEPARTURE_THRESHOLD_MINUTES = 5;

export function getBusStopStatus(stop: BusStop): BusStopStatus {
  const hasImminentDeparture = stop.departures.some(
    (departure) =>
      departure.minutesUntilDeparture >= 0 &&
      departure.minutesUntilDeparture <= IMMINENT_DEPARTURE_THRESHOLD_MINUTES,
  );

  return hasImminentDeparture ? 'imminent' : 'normal';
}
