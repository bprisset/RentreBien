import { Pressable, StyleSheet, Text, View } from 'react-native';

import type {
  TransportModeId,
  TransportOption,
} from '@/features/sobriety/constants/sobriety.constants';


type TransportModeTileProps = {
  onToggle: (mode: TransportModeId) => void;
  option: TransportOption;
};

export function TransportModeTile({ onToggle, option }: TransportModeTileProps) {
  const { isDiscouraged, isSelected } = option;

  return (
    <Pressable
      accessibilityHint={option.reason ?? undefined}
      accessibilityLabel={option.label}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isSelected }}
      onPress={() => onToggle(option.id)}
      style={({ pressed }) => [
        styles.tile,
        isSelected && styles.tileSelected,
        pressed && styles.tilePressed,
      ]}>
      <View style={styles.header}>
        <Text style={styles.icon}>{option.icon}</Text>

        <View style={styles.titles}>
          <Text style={styles.label}>{option.label}</Text>

          <View style={[styles.badge, isDiscouraged && styles.badgeDiscouraged]}>
            <Text style={[styles.badgeText, isDiscouraged && styles.badgeTextDiscouraged]}>
              {isDiscouraged ? 'Déconseillé' : 'Recommandé'}
            </Text>
          </View>
        </View>

        <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
          {isSelected ? <Text style={styles.checkmark}>✓</Text> : null}
        </View>
      </View>

      {option.reason ? (
        <Text style={[styles.reason, isDiscouraged && styles.reasonDiscouraged]}>
          {option.reason}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  tileSelected: {
    borderColor: '#208AEF',
    backgroundColor: '#EFF7FF',
  },
  tilePressed: {
    opacity: 0.82,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  icon: {
    fontSize: 20,
  },
  titles: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '800',
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 9,
    backgroundColor: '#E2F1FF',
  },
  badgeDiscouraged: {
    backgroundColor: '#FFF1E7',
  },
  badgeText: {
    color: '#0B5FA5',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  badgeTextDiscouraged: {
    color: '#9A3412',
  },
  checkbox: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#94A3B8',
    borderRadius: 8,
  },
  checkboxSelected: {
    borderColor: '#208AEF',
    backgroundColor: '#208AEF',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 18,
  },
  reason: {
    color: '#475569',
    fontSize: 12,
    lineHeight: 16,
    paddingLeft: 30,
  },
  reasonDiscouraged: {
    color: '#9A3412',
  },
});
