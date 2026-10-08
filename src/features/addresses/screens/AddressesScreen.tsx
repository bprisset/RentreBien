import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useUserLocation } from '@/features/location';
import { DepartureArrivalFields } from '@/features/addresses/components/DepartureArrivalFields';
import { AddressesMap } from '@/features/addresses/components/AddressesMap';
import { useDepartureArrival } from '@/features/addresses/hooks/useDepartureArrival';

const MAP_TOP_PADDING = 230;
const MAP_BOTTOM_PADDING = 96;

export function AddressesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const location = useUserLocation();
  const trip = useDepartureArrival(location.coordinates);
  const departure = trip.departure.address;
  const arrival = trip.arrival.address;

  const calculate = () => {
    if (!departure || !arrival) return;

    if (__DEV__) {
      console.info('[Addresses] Départ :', { label: departure.label, ...departure.coordinates });
      console.info('[Addresses] Arrivée :', { label: arrival.label, ...arrival.coordinates });
    }

    router.dismissTo('/');
  };

  return (
    <View style={styles.container}>
      <AddressesMap
        bottomPadding={insets.bottom + MAP_BOTTOM_PADDING}
        showsUserLocation={location.hasPermission}
        topPadding={insets.top + MAP_TOP_PADDING}
        trip={trip}
      />

      <View style={[styles.panel, { paddingTop: insets.top + 8 }]}>
        <View style={styles.header}>
          <Pressable
            accessibilityLabel="Revenir à la déclaration"
            accessibilityRole="button"
            hitSlop={10}
            onPress={router.back}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
            <Text style={styles.backIcon}>‹</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Mon trajet</Text>
        </View>

        <DepartureArrivalFields trip={trip} />
      </View>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 12 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !trip.isComplete }}
          disabled={!trip.isComplete}
          onPress={calculate}
          style={({ pressed }) => [
            styles.calculateButton,
            !trip.isComplete && styles.calculateButtonDisabled,
            pressed && styles.pressed,
          ]}>
          <Text style={[styles.calculateText, !trip.isComplete && styles.calculateTextDisabled]}>
            Calculer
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
