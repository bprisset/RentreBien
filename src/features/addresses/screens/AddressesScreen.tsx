import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AddressesMap } from '@/features/addresses/components/AddressesMap';
import { DepartureArrivalFields } from '@/features/addresses/components/DepartureArrivalFields';
import { useDepartureArrival } from '@/features/addresses/hooks/useDepartureArrival';
import {
  fetchItinerary,
  isItineraryProfile,
  ItinerarySummary,
  NavigationHeader,
  useNavigationLocation,
  type Itinerary,
} from '@/features/itinerary';
import { useUserLocation } from '@/features/location';

const MAP_TOP_PADDING = 230;
const MAP_BOTTOM_PADDING = 96;

export function AddressesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile: requestedProfile } = useLocalSearchParams<{ profile?: string }>();
  const location = useUserLocation();
  const trip = useDepartureArrival(location.coordinates);
  const departure = trip.departure.address;
  const arrival = trip.arrival.address;
  const profile = isItineraryProfile(requestedProfile) ? requestedProfile : 'foot-walking';
  const [itineraryResult, setItineraryResult] = useState<{
    itinerary: Itinerary;
    tripKey: string;
  } | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [mapTopPadding, setMapTopPadding] = useState(insets.top + MAP_TOP_PADDING);
  const requestController = useRef<AbortController | null>(null);
  const tripKey = [
    profile,
    departure?.coordinates.latitude,
    departure?.coordinates.longitude,
    arrival?.coordinates.latitude,
    arrival?.coordinates.longitude,
  ].join('|');
  const itinerary = itineraryResult?.tripKey === tripKey ? itineraryResult.itinerary : null;
  const navigation = useNavigationLocation(isNavigating);
  const navigationCoordinates = navigation.location?.coordinates ?? location.coordinates;

  useEffect(() => {
    requestController.current?.abort();
  }, [tripKey]);

  useEffect(
    () => () => {
      const controller = requestController.current;
      requestController.current = null;
      controller?.abort();
    },
    [],
  );

  const calculate = async () => {
    if (!departure || !arrival) return;

    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    setIsCalculating(true);
    setItineraryResult(null);

    try {
      const nextItinerary = await fetchItinerary({
        arrival: arrival.coordinates,
        departure: departure.coordinates,
        profile,
        signal: controller.signal,
      });

      if (requestController.current === controller) {
        setItineraryResult({ itinerary: nextItinerary, tripKey });
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) {
        Alert.alert(
          'Itinéraire indisponible',
          error instanceof Error ? error.message : "Le calcul d'itinéraire a échoué.",
        );
      }
    } finally {
      if (requestController.current === controller) {
        requestController.current = null;
        setIsCalculating(false);
      }
    }
  };

  const startNavigation = () => {
    if (!itinerary) return;

    if (!location.hasPermission) {
      Alert.alert(
        'Localisation nécessaire',
        'Active la localisation pour suivre ta position pendant le trajet.',
        [
          { style: 'cancel', text: 'Annuler' },
          {
            onPress: () => void location.handlePermissionAction(),
            text: 'Activer',
          },
        ],
      );
      return;
    }

    setIsNavigating(true);
  };

  const confirmStopNavigation = () => {
    Alert.alert('Arrêter le guidage ?', 'Le trajet calculé restera disponible.', [
      { style: 'cancel', text: 'Continuer' },
      { onPress: () => setIsNavigating(false), style: 'destructive', text: 'Arrêter' },
    ]);
  };

  const handlePrimaryAction = () => {
    if (isNavigating) {
      confirmStopNavigation();
      return;
    }

    if (itinerary) {
      startNavigation();
      return;
    }

    void calculate();
  };

  return (
    <View style={styles.container}>
      <AddressesMap
        bottomPadding={insets.bottom + MAP_BOTTOM_PADDING}
        showsUserLocation={location.hasPermission}
        topPadding={mapTopPadding}
        trip={trip}
        itinerary={itinerary}
        isNavigating={isNavigating}
        navigationLocation={navigation.location}
      />

      <View
        onLayout={(event) => setMapTopPadding(event.nativeEvent.layout.height + 12)}
        style={[styles.panel, { paddingTop: insets.top + 8 }]}>
        <View style={styles.header}>
          <Pressable
            accessibilityLabel={isNavigating ? 'Arrêter le guidage' : 'Revenir à la déclaration'}
            accessibilityRole="button"
            hitSlop={10}
            onPress={isNavigating ? confirmStopNavigation : router.back}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
            <Text style={styles.backIcon}>{isNavigating ? '×' : '‹'}</Text>
          </Pressable>
          <Text style={styles.headerTitle}>
            {isNavigating ? 'Navigation en cours' : 'Mon trajet'}
          </Text>
        </View>

        {isNavigating && itinerary ? (
          <NavigationHeader
            coordinates={navigationCoordinates}
            itinerary={itinerary}
            trackingError={navigation.error}
          />
        ) : (
          <>
            <DepartureArrivalFields trip={trip} />
            {itinerary ? <ItinerarySummary itinerary={itinerary} /> : null}
          </>
        )}
      </View>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 12 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ busy: isCalculating, disabled: !trip.isComplete || isCalculating }}
          disabled={!trip.isComplete || isCalculating}
          onPress={handlePrimaryAction}
          style={({ pressed }) => [
            styles.calculateButton,
            isNavigating && styles.stopButton,
            (!trip.isComplete || isCalculating) && styles.calculateButtonDisabled,
            pressed && styles.pressed,
          ]}>
          {isCalculating ? <ActivityIndicator color="#64748B" size="small" /> : null}
          <Text
            style={[
              styles.calculateText,
              (!trip.isComplete || isCalculating) && styles.calculateTextDisabled,
            ]}>
            {isCalculating ? 'Calcul en cours…' : isNavigating ? 'Arrêter' : itinerary ? 'Démarrer' : 'Calculer'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E7EEF4',
  },
  panel: {
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0,
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    backgroundColor: '#F8FAFC',
    elevation: 6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
  },
  backIcon: {
    color: '#334155',
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 28,
  },
  headerTitle: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '800',
  },
  footer: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    left: 0,
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  calculateButton: {
    flexDirection: 'row',
    gap: 8,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    borderRadius: 14,
    backgroundColor: '#208AEF',
  },
  calculateButtonDisabled: {
    backgroundColor: '#E2E8F0',
  },
  stopButton: {
    backgroundColor: '#DC2626',
  },
  calculateText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  calculateTextDisabled: {
    color: '#94A3B8',
  },
  pressed: {
    opacity: 0.78,
  },
});
