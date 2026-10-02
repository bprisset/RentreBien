import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SobrietyLevelSelector } from '@/features/sobriety/components/SobrietyLevelSelector';
import { TransportModeTile } from '@/features/sobriety/components/TransportModeTile';
import {
  MANUALLY_REMOVED_REASON,
  TRANSPORT_ADVICE_MATRIX,
  TRANSPORT_MODES,
  type SobrietyLevel,
  type TransportModeId,
} from '@/features/sobriety/constants/sobriety.constants';
import {
  loadSobrietyFormCache,
  saveSobrietyFormCache,
} from '@/features/sobriety/services/sobriety-cache.service';

export function SobrietyDeclarationScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [level, setLevel] = useState<SobrietyLevel | null>(null);
  const [selected, setSelected] = useState<TransportModeId[]>([]);
  const [isCacheHydrated, setIsCacheHydrated] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const restoreCache = async () => {
      try {
        const cache = await loadSobrietyFormCache();

        if (!isMounted || cache === null) return;

        setLevel(cache.level);
        setSelected(cache.selected);

        // TODO: retirer ce log une fois la persistance validée sur l'appareil.
        if (__DEV__) console.info('[SobrietyCache] Formulaire restauré :', cache);
      } catch (error) {
        if (__DEV__) console.warn('[SobrietyCache] Échec de la restauration :', error);
      } finally {
        if (isMounted) setIsCacheHydrated(true);
      }
    };

    void restoreCache();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isCacheHydrated) return;

    const cache = { level, selected };

    void saveSobrietyFormCache(cache)
      .then(() => {
        // TODO: retirer ce log une fois la persistance validée sur l'appareil.
        if (__DEV__) console.info('[SobrietyCache] Formulaire sauvegardé :', cache);
      })
      .catch((error: unknown) => {
        if (__DEV__) console.warn('[SobrietyCache] Échec de la sauvegarde :', error);
      });
  }, [isCacheHydrated, level, selected]);

  const selectLevel = (nextLevel: SobrietyLevel) => {
    if (nextLevel === level) return;

    // Changer d'état repart des valeurs par défaut et perd les ajustements.
    setLevel(nextLevel);
    setSelected(
      TRANSPORT_MODES.filter((mode) => !TRANSPORT_ADVICE_MATRIX[nextLevel][mode.id]).map(
        (mode) => mode.id,
      ),
    );
  };

  const toggleMode = (mode: TransportModeId) => {
    if (level === null) return;

    if (selected.includes(mode)) {
      setSelected(selected.filter((id) => id !== mode));
      return;
    }

    const discouragedReason = TRANSPORT_ADVICE_MATRIX[level][mode];

    if (!discouragedReason) {
      setSelected([...selected, mode]);
      return;
    }

    Alert.alert('Moyen déconseillé', `${discouragedReason}\n\nConfirmer quand même ?`, [
      { style: 'cancel', text: 'Annuler' },
      { onPress: () => setSelected((current) => [...current, mode]), text: 'Confirmer' },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          accessibilityLabel="Revenir à la carte"
          accessibilityRole="button"
          hitSlop={10}
          onPress={router.back}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
          <Text style={styles.backIcon}>‹</Text>
        </Pressable>

        <Text style={styles.headerTitle}>Fin de soirée</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Comment te sens-tu&nbsp;?</Text>

        <SobrietyLevelSelector onSelectLevel={selectLevel} selectedLevel={level} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Moyens de transport</Text>

          {level === null ? (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderText}>
                Choisis d&apos;abord ton état pour voir les moyens de transport adaptés.
              </Text>
            </View>
          ) : (
            <View style={styles.options}>
              {TRANSPORT_MODES.map((mode) => {
                const discouragedReason = TRANSPORT_ADVICE_MATRIX[level][mode.id];
                const isSelected = selected.includes(mode.id);

                return (
                  <TransportModeTile
                    key={mode.id}
                    onToggle={toggleMode}
                    option={{
                      ...mode,
                      isDiscouraged: discouragedReason !== null,
                      isSelected,
                      reason:
                        discouragedReason ??
                        (isSelected ? null : MANUALLY_REMOVED_REASON),
                    }}
                  />
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 12 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: level === null }}
          disabled={level === null}
          onPress={() => router.push('/addresses')}
          style={({ pressed }) => [
            styles.continueButton,
            level === null && styles.continueButtonDisabled,
            pressed && styles.pressed,
          ]}>
          <Text style={[styles.continueText, level === null && styles.continueTextDisabled]}>
            Continuer
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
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
  content: {
    gap: 14,
    padding: 16,
    paddingBottom: 24,
  },
  title: {
    color: '#111827',
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '800',
  },
  options: {
    gap: 8,
  },
  placeholder: {
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
  },
  placeholderText: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 18,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  continueButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    borderRadius: 14,
    backgroundColor: '#208AEF',
  },
  continueButtonDisabled: {
    backgroundColor: '#E2E8F0',
  },
  continueText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  continueTextDisabled: {
    color: '#94A3B8',
  },
  pressed: {
    opacity: 0.78,
  },
});
