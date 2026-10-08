import { useEffect, useState } from 'react';

import type { Coordinates } from '@/features/location';
import { reverseAddress } from '@/features/addresses/services/geocoding.service';
import type {
  AddressFieldValue,
  TripPoint,
} from '@/features/addresses/types/addresses.types';

const EMPTY_FIELD: AddressFieldValue = { address: null, text: '' };

/** État des champs départ et arrivée. */
export function useDepartureArrival(userCoordinates: Coordinates | null) {
  const [fields, setFields] = useState<Record<TripPoint, AddressFieldValue>>({
    arrival: EMPTY_FIELD,
    departure: EMPTY_FIELD,
  });
  const [focusedPoint, setFocusedPoint] = useState<TripPoint | null>(null);

  const setField = (point: TripPoint, value: AddressFieldValue) =>
    setFields((current) => ({ ...current, [point]: value }));

  // Départ pré-rempli avec la position actuelle, tant qu'il est vide.
  useEffect(() => {
    if (!userCoordinates) return;

    void reverseAddress(userCoordinates)
      .catch(() => null)
      .then((address) => {
        const label = address?.street ? `Ma position (${address.street})` : 'Ma position';

        // L'utilisateur a pu commencer à saisir pendant le géocodage : on ne l'écrase pas.
        setFields((current) =>
          current.departure.text
            ? current
            : {
                ...current,
                departure: {
                  address: { coordinates: userCoordinates, label, street: address?.street ?? null },
                  text: label,
                },
              },
        );
      });
  }, [userCoordinates]);

  /** Appui long sur la carte : remplit le champ actif s'il est vide, sinon le premier champ vide. */
  const fillFromMap = async (coordinates: Coordinates) => {
    const firstEmptyPoint = (['departure', 'arrival'] as const).find(
      (point) => !fields[point].address,
    );
    const point =
      focusedPoint && !fields[focusedPoint].address
        ? focusedPoint
        : (firstEmptyPoint ?? focusedPoint ?? 'arrival');
    const address = await reverseAddress(coordinates).catch(() => null);
    const label = address?.label ?? 'Point choisi sur la carte';

    setField(point, { address: { coordinates, label, street: address?.street ?? null }, text: label });
  };

  const swap = () =>
    setFields(({ arrival, departure }) => ({ arrival: departure, departure: arrival }));

  return {
    ...fields,
    fillFromMap,
    isComplete: !!fields.departure.address && !!fields.arrival.address,
    setField,
    setFocusedPoint,
    swap,
  };
}

export type DepartureArrival = ReturnType<typeof useDepartureArrival>;
