import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAddressSuggestions } from '@/features/addresses/hooks/useAddressSuggestions';
import type { AddressFieldValue } from '@/features/addresses/types/addresses.types';

type AddressFieldProps = {
  label: string;
  onChange: (value: AddressFieldValue) => void;
  onFocus: () => void;
  placeholder: string;
  value: AddressFieldValue;
};

/** Champ adresse avec ses suggestions et son message d'erreur. */
export function AddressField({ label, onChange, onFocus, placeholder, value }: AddressFieldProps) {
  const { error, suggestions } = useAddressSuggestions(value);

  return (
    <View style={styles.container}>
      <TextInput
        accessibilityLabel={label}
        autoCorrect={false}
        onChangeText={(text) => onChange({ address: null, text })}
        onFocus={onFocus}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        selectTextOnFocus
        style={[styles.input, value.address && styles.inputValid]}
        value={value.text}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {suggestions.map((address) => (
        <Pressable
          accessibilityRole="button"
          key={`${address.label}-${address.coordinates.latitude}`}
          onPress={() => {
            Keyboard.dismiss();
            onChange({ address, text: address.label });
          }}
          style={({ pressed }) => [styles.suggestion, pressed && styles.pressed]}>
          <Text numberOfLines={1} style={styles.suggestionText}>
            {address.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
  },
  input: {
    minHeight: 46,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    color: '#111827',
    fontSize: 15,
  },
  inputValid: {
    borderColor: '#208AEF',
  },
  error: {
    color: '#B91C1C',
    fontSize: 12,
    fontWeight: '700',
    paddingLeft: 4,
  },
  suggestion: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
  },
  suggestionText: {
    color: '#111827',
    fontSize: 14,
  },
  pressed: {
    opacity: 0.7,
  },
});
