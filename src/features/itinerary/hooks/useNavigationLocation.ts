import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

import type { Coordinates } from '@/features/location';

export type NavigationLocation = {
  coordinates: Coordinates;
  heading: number | null;
};

export function useNavigationLocation(enabled: boolean) {
  const [location, setLocation] = useState<NavigationLocation | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let isActive = true;
    let subscription: Location.LocationSubscription | null = null;

    void Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        distanceInterval: 3,
        timeInterval: 1_500,
      },
      (position) => {
        if (!isActive) return;

        setLocation({
          coordinates: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
          heading:
            position.coords.heading !== null && position.coords.heading >= 0
              ? position.coords.heading
              : null,
        });
        setError(null);
      },
    )
      .then((nextSubscription) => {
        if (!isActive) {
          nextSubscription.remove();
          return;
        }

        subscription = nextSubscription;
      })
      .catch(() => {
        if (isActive) setError('Signal GPS indisponible. Vérifie ta localisation.');
      });

    return () => {
      isActive = false;
      subscription?.remove();
    };
  }, [enabled]);

  return {
    error: enabled ? error : null,
    location: enabled ? location : null,
  };
}
