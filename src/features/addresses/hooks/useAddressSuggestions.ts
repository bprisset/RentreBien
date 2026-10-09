import { useEffect, useState } from 'react';

import {
  MIN_QUERY_LENGTH,
  searchAddresses,
} from '@/features/addresses/services/geocoding.service';
import type {
  AddressFieldValue,
  GeocodedAddress,
} from '@/features/addresses/types/addresses.types';

/** Attente après la dernière frappe avant d'interroger le géocodeur. */
const TYPING_DELAY_MS = 300;

type SuggestionsResult = { error: string | null; query: string; suggestions: GeocodedAddress[] };

/** Suggestions d'adresses pour un champ, tant qu'aucune adresse n'y est retenue. */
export function useAddressSuggestions(field: AddressFieldValue) {
  const [result, setResult] = useState<SuggestionsResult>();
  // Pas de recherche une fois une adresse retenue (suggestion, carte, inversion).
  const query = field.address ? '' : field.text.trim();

  useEffect(() => {
    if (query.length < MIN_QUERY_LENGTH) return;

    const controller = new AbortController();
    const timeout = setTimeout(() => {
      searchAddresses(query, controller.signal)
        .then((suggestions) =>
          setResult({
            error: suggestions.length === 0 ? 'Adresse introuvable à La Rochelle' : null,
            query,
            suggestions,
          }),
        )
        .catch(() => {
          if (!controller.signal.aborted) {
            setResult({ error: 'Recherche indisponible, réessaie.', query, suggestions: [] });
          }
        });
    }, TYPING_DELAY_MS);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  // Un résultat ne s'affiche que s'il correspond à la saisie actuelle.
  const { error = null, suggestions = [] } = result?.query === query ? result : {};

  return { error, suggestions };
}
