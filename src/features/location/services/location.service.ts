import * as Location from 'expo-location';
import { Linking } from 'react-native';

import type {
  Coordinates,
  ForegroundLocationPermission,
} from '@/features/location/types/location.types';

export async function getForegroundLocationPermission(
  shouldRequestPermission: boolean,
): Promise<ForegroundLocationPermission> {
  const permission = shouldRequestPermission
    ? await Location.requestForegroundPermissionsAsync()
    : await Location.getForegroundPermissionsAsync();

  return {
    canAskAgain: permission.canAskAgain,
    isGranted: permission.status === Location.PermissionStatus.GRANTED,
  };
}

export async function getCurrentUserCoordinates(): Promise<Coordinates> {
  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };
}

export function openApplicationSettings(): Promise<void> {
  return Linking.openSettings();
}
