import type { YeloStation } from "@/features/yelo/types/yelo.types";

export type YeloStationStatus = "available" | "noBikes" | "full";

export const YELO_STATION_STATUS_COLORS: Record<YeloStationStatus, string> = {
  available: "#ffdd00",
  noBikes: "#64748B",
  full: "#DC2626",
};

export function getYeloStationStatus(station: YeloStation): YeloStationStatus {
  if (!station.placesDisponibles) return "full";
  if (!station.velosDisponibles) return "noBikes";
  return "available";
}
