export type LocationStatus = 'requesting' | 'ready' | 'denied' | 'unavailable';

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type ForegroundLocationPermission = {
  canAskAgain: boolean;
  isGranted: boolean;
};

export type UserLocationState = {
  canAskAgain: boolean;
  coordinates: Coordinates | null;
  hasPermission: boolean;
  status: LocationStatus;
};
