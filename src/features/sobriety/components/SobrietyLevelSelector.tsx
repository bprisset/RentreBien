import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SOBRIETY_LEVELS } from '@/features/sobriety/constants/sobriety.constants';
import type { SobrietyLevel } from '@/features/sobriety/constants/sobriety.constants';

type SobrietyLevelSelectorProps = {
  onSelectLevel: (level: SobrietyLevel) => void;
  selectedLevel: SobrietyLevel | null;
};

export function SobrietyLevelSelector({
  onSelectLevel,
  selectedLevel,
}: SobrietyLevelSelectorProps) {
  return (
    <View accessibilityRole="radiogroup" style={styles.container}>
      {SOBRIETY_LEVELS.map(({ hint, label, level }) => {
        const isSelected = level === selectedLevel;

        return (
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected, selected: isSelected }}
            key={level}
            onPress={() => onSelectLevel(level)}
            style={({ pressed }) => [
              styles.option,
              isSelected && styles.optionSelected,
              pressed && styles.optionPressed,
            ]}>
            <View style={[styles.radio, isSelected && styles.radioSelected]}>
              {isSelected ? <View style={styles.radioDot} /> : null}
            </View>

            <View style={styles.texts}>
              <Text style={[styles.label, isSelected && styles.labelSelected]}>
                {label}
              </Text>
              <Text style={styles.hint}>{hint}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  optionSelected: {
    borderColor: '#208AEF',
    backgroundColor: '#EFF7FF',
  },
  optionPressed: {
    opacity: 0.82,
  },
  radio: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#94A3B8',
    borderRadius: 11,
  },
  radioSelected: {
    borderColor: '#208AEF',
  },
  radioDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: '#208AEF',
  },
  texts: {
    flexShrink: 1,
  },
  label: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '800',
  },
  labelSelected: {
    color: '#0B5FA5',
  },
  hint: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 16,
  },
});
