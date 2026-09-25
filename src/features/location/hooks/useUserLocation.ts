import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import {
  getCurrentUserCoordinates,
  getForegroundLocationPermission,
  openApplicationSettings,
} from '@/features/location/services/location.service';
import type { UserLocationState } from '@/features/location/types/location.types';

const INITIAL_LOCATION_STATE: UserLocationState = {
  canAskAgain: true,
  coordinates: null,
  hasPermission: false,
  status: 'requesting',
};

export type UseUserLocationResult = UserLocationState & {
  handlePermissionAction: () => Promise<void>;
};

export function useUserLocation(): UseUserLocationResult {
  const isMounted = useRef(true);
  const isRequestInFlight = useRef(false);
  const previousAppState = useRef(AppState.currentState);
  const [location, setLocation] = useState<UserLocationState>(INITIAL_LOCATION_STATE);

  const updateLocation = useCallback(async (shouldRequestPermission: boolean) => {
    if (isRequestInFlight.current) return;

    isRequestInFlight.current = true;
    setLocation((current) => ({ ...current, status: 'requesting' }));

    try {
      const permission = await getForegroundLocationPermission(shouldRequestPermission);

      if (!isMounted.current) return;

      if (!permission.isGranted) {
        setLocation({
          canAskAgain: permission.canAskAgain,
          coordinates: null,
          hasPermission: false,
          status: 'denied',
        });
        return;
      }

      setLocation((current) => ({
        ...current,
        canAskAgain: permission.canAskAgain,
        hasPermission: true,
      }));

      const coordinates = await getCurrentUserCoordinates();

      if (!isMounted.current) return;

      setLocation({
        canAskAgain: permission.canAskAgain,
        coordinates,
        hasPermission: true,
        status: 'ready',
      });
    } catch {
      if (isMounted.current) {
        setLocation((current) => ({ ...current, status: 'unavailable' }));
      }
    } finally {
      isRequestInFlight.current = false;
    }
  }, []);

  useEffect(() => {
    isMounted.current = true;

    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => void updateLocation(true), 0);

    return () => clearTimeout(timeout);
  }, [updateLocation]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      const isReturningToApp =
        previousAppState.current !== 'active' && nextAppState === 'active';

      previousAppState.current = nextAppState;

      if (isReturningToApp) void updateLocation(false);
    });

    return () => subscription.remove();
  }, [updateLocation]);

  const handlePermissionAction = useCallback(async () => {
    if (location.canAskAgain) {
      await updateLocation(true);
      return;
    }

    try {
      await openApplicationSettings();
    } catch {
      if (isMounted.current) {
        setLocation((current) => ({ ...current, status: 'denied' }));
      }
    }
  }, [location.canAskAgain, updateLocation]);

  return {
    ...location,
    handlePermissionAction,
  };
}
