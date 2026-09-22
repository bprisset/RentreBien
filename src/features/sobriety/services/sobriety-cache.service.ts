import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  SobrietyLevel,
  TRANSPORT_MODES,
  type TransportModeId,
} from '@/features/sobriety/constants/sobriety.constants';

const SOBRIETY_FORM_CACHE_KEY = '@rentrebien/sobriety-form';

export type SobrietyFormCache = {
  level: SobrietyLevel | null;
  selected: TransportModeId[];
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

function isSobrietyFormCache(value: unknown): value is SobrietyFormCache {
  if (typeof value !== 'object' || value === null) return false;

  const candidate = value as Partial<SobrietyFormCache>;
  const hasValidLevel = candidate.level === null || isSobrietyLevel(candidate.level);
  const hasValidSelection =
    Array.isArray(candidate.selected) && candidate.selected.every(isTransportModeId);

  return (
    hasValidLevel &&
    hasValidSelection &&
    (candidate.level !== null || candidate.selected?.length === 0)
  );
}

export async function loadSobrietyFormCache(): Promise<SobrietyFormCache | null> {
  const serializedCache = await AsyncStorage.getItem(SOBRIETY_FORM_CACHE_KEY);

  if (serializedCache === null) return null;

  try {
    const cache: unknown = JSON.parse(serializedCache);
    return isSobrietyFormCache(cache) ? cache : null;
  } catch {
    return null;
  }
}

export async function saveSobrietyFormCache(cache: SobrietyFormCache): Promise<void> {
  await AsyncStorage.setItem(SOBRIETY_FORM_CACHE_KEY, JSON.stringify(cache));
}
