import type { ItineraryProfile } from '@/features/itinerary/types/itinerary.types';

/** États de fin de soirée déclarables, exclusifs entre eux. */
export enum SobrietyLevel {
  Sober = 0,
  Drinking = 1,
  Drunk = 2,
}

export type TransportModeId = 'walk' | 'bike' | 'bus';

/** Une tuile de moyen de transport telle que l'écran doit l'afficher. */
export type TransportOption = {
  icon: string;
  id: TransportModeId;
  isDiscouraged: boolean;
  isSelected: boolean;
  label: string;
  /** Phrase affichée lorsque ce moyen est déconseillé. */
  reason: string | null;
};

export const SOBRIETY_LEVELS: { hint: string; label: string; level: SobrietyLevel }[] = [
  {
    hint: "Je n'ai pas bu d'alcool ce soir.",
    label: 'Sobre',
    level: SobrietyLevel.Sober,
  },
  {
    hint: "J'ai bu, je me sens encore lucide.",
    label: 'Alcoolisé',
    level: SobrietyLevel.Drinking,
  },
  {
    hint: 'Je suis ivre, mes réflexes sont altérés.',
    label: "État d'ivresse",
    level: SobrietyLevel.Drunk,
  },
];

export const TRANSPORT_MODES: { icon: string; id: TransportModeId; label: string }[] = [
  { icon: '🚶', id: 'walk', label: 'Marche' },
  { icon: '🚲', id: 'bike', label: 'Vélo Yélo' },
  { icon: '🚌', id: 'bus', label: 'Bus' },
];

export const TRANSPORT_PROFILES: Record<TransportModeId, ItineraryProfile> = {
  walk: 'foot-walking',
  bike: 'cycling',
  bus: 'bus',
};

const BIKE_LAW_REASON = 'Conduire un vélo alcoolisé est sanctionné par la loi.';

/**
 * Matrice de recommandation de l'US 2 : `null` = recommandé, une phrase =
 * déconseillé avec sa raison. Table unique de vérité, la modifier suffit à
 * changer les badges et les avertissements de l'écran.
 */
export const TRANSPORT_ADVICE_MATRIX: Record<
  SobrietyLevel,
  Record<TransportModeId, string | null>
> = {
  [SobrietyLevel.Sober]: { walk: null, bike: null, bus: null },
  [SobrietyLevel.Drinking]: { walk: null, bike: BIKE_LAW_REASON, bus: null },
  [SobrietyLevel.Drunk]: { walk: "Marcher seul en état d'ivresse expose aux chutes et aux accidents.", bike: BIKE_LAW_REASON, bus: null },
};
