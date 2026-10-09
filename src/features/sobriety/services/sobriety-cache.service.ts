import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  SobrietyLevel,
  TRANSPORT_MODES,
  type TransportModeId,
} from '@/features/sobriety/constants/sobriety.constants';

const SOBRIETY_FORM_CACHE_KEY = '@rentrebien/sobriety-form';

export type SobrietyFormCache = {
  level: SobrietyLevel | null;
  selectedMode: TransportModeId;
};

function isSobrietyLevel(value: unknown): value is SobrietyLevel {
  return (
    value === SobrietyLevel.Sober ||
    value === SobrietyLevel.Drinking ||
    value === SobrietyLevel.Drunk
  );
}

function isTransportModeId(value: unknown): value is TransportModeId {
  return (
    typeof value === 'string' && TRANSPORT_MODES.some((mode) => mode.id === value)
  );
}

function normalizeSobrietyFormCache(value: unknown): SobrietyFormCache | null {
  if (typeof value !== 'object' || value === null) return null;

  const candidate = value as Partial<SobrietyFormCache> & { selected?: unknown };
  const hasValidLevel = candidate.level === null || isSobrietyLevel(candidate.level);

  if (!hasValidLevel) return null;

  if (isTransportModeId(candidate.selectedMode)) {
    return { level: candidate.level ?? null, selectedMode: candidate.selectedMode };
  }

  // L'ancien cache autorisait plusieurs choix : on repart sur la marche afin
  // d'appliquer sans ambiguïté la nouvelle valeur par défaut.
  if (Array.isArray(candidate.selected) && candidate.selected.every(isTransportModeId)) {
    return {
      level: candidate.level ?? null,
      selectedMode: 'walk',
    };
  }

  return null;
}

export async function loadSobrietyFormCache(): Promise<SobrietyFormCache | null> {
  const serializedCache = await AsyncStorage.getItem(SOBRIETY_FORM_CACHE_KEY);

  if (serializedCache === null) return null;

  try {
    const cache: unknown = JSON.parse(serializedCache);
    return normalizeSobrietyFormCache(cache);
  } catch {
    return null;
  }
}

export async function saveSobrietyFormCache(cache: SobrietyFormCache): Promise<void> {
  await AsyncStorage.setItem(SOBRIETY_FORM_CACHE_KEY, JSON.stringify(cache));
}
