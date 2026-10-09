import type { Coordinates } from '@/features/location';

/** Adresse reconnue par le géocodeur, avec ses coordonnées. */
export type GeocodedAddress = {
  coordinates: Coordinates;
  label: string;
  street: string | null;
};

/**
 * Contenu d'un champ adresse : le texte affiché et l'adresse retenue.
 * `address` reste `null` tant qu'aucune suggestion (ou point de carte) n'est choisi.
 */
export type AddressFieldValue = {
  address: GeocodedAddress | null;
  text: string;
};

export type TripPoint = 'departure' | 'arrival';
