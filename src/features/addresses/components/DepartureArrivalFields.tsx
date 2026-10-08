import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AddressField } from '@/features/addresses/components/AddressField';
import type { DepartureArrival } from '@/features/addresses/hooks/useDepartureArrival';

type DepartureArrivalFieldsProps = {
  trip: DepartureArrival;
};

/** Champs départ et arrivée, avec le bouton d'inversion. */
export function DepartureArrivalFields({ trip }: DepartureArrivalFieldsProps) {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.fields}>
          <AddressField
            label="Départ"
            onChange={(value) => trip.setField('departure', value)}
            onFocus={() => trip.setFocusedPoint('departure')}
            placeholder="Saisis ton point de départ"
            value={trip.departure}
          />
          <AddressField
            label="Arrivée"
            onChange={(value) => trip.setField('arrival', value)}
            onFocus={() => trip.setFocusedPoint('arrival')}
            placeholder="Saisis ta destination"
            value={trip.arrival}
          />
        </View>

        <Pressable
          accessibilityLabel="Inverser départ et arrivée"
          accessibilityRole="button"
          hitSlop={8}
          onPress={trip.swap}
          style={({ pressed }) => [styles.swapButton, pressed && styles.pressed]}>
          <Text style={styles.swapIcon}>⇅</Text>
        </Pressable>
      </View>

      <Text style={styles.hint}>Astuce : appui long sur la carte pour placer un point.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fields: {
    flex: 1,
    gap: 8,
  },
  swapButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E2F1FF',
  },
  swapIcon: {
    color: '#0B5FA5',
    fontSize: 22,
    fontWeight: '800',
  },
  hint: {
    color: '#64748B',
    fontSize: 12,
  },
  pressed: {
    opacity: 0.78,
  },
});
