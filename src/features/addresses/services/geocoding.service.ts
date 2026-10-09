import type { Coordinates } from '@/features/location';
import type { GeocodedAddress } from '@/features/addresses/types/addresses.types';

/** Géoplateforme IGN (ex API Adresse) : gratuite, sans clé. */
const GEOCODER_URL = 'https://data.geopf.fr/geocodage';

/** En dessous, l'IGN refuse la recherche : aucune requête n'est envoyée. */
export const MIN_QUERY_LENGTH = 3;

/**
 * Codes INSEE des 28 communes de la Communauté d'agglomération de La Rochelle.
 * Source : https://geo.api.gouv.fr/epcis/241700434/communes
 */
const AGGLOMERATION_CITYCODES = [
  '17010', '17028', '17059', '17094', '17109', '17136', '17142', '17153', '17190', '17193',
  '17194', '17200', '17222', '17245', '17264', '17274', '17291', '17300', '17315', '17373',
  '17391', '17407', '17413', '17414', '17420', '17443', '17466', '17483',
].join(',');

type GeocoderFeature = {
  geometry: { coordinates: [number, number] };
  properties: {
    city?: string | string[];
    label?: string;
    street?: string;
    toponym?: string;
  };
};

function toGeocodedAddress({ geometry, properties }: GeocoderFeature): GeocodedAddress {
  const [longitude, latitude] = geometry.coordinates;
  // Les lieux nommés (« les Minimes ») n'ont pas de `label`, seulement un toponyme et une ville.
  const city = [properties.city].flat()[0];

  return {
    coordinates: { latitude, longitude },
    label: properties.label ?? `${properties.toponym}, ${city}`,
    street: properties.street ?? null,
  };
}

async function geocode(
  path: string,
  params: Record<string, string>,
  signal?: AbortSignal,
): Promise<GeocodedAddress[]> {
  const response = await fetch(`${GEOCODER_URL}${path}?${new URLSearchParams(params)}`, { signal });

  if (!response.ok) throw new Error(`Géocodeur IGN indisponible (${response.status})`);

  const { features } = (await response.json()) as { features: GeocoderFeature[] };
  return features.map(toGeocodedAddress);
}

const words = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/);

/**
 * L'IGN renvoie toujours des approximations (« Rue du Machin » -> « Rue du Maigre ») :
 * chaque mot saisi de 3 lettres ou plus doit commencer un mot du résultat.
 */
function matchesQuery(query: string) {
  const queryWords = words(query).filter((word) => word.length >= 3);

  return ({ label }: GeocodedAddress) => {
    const labelWords = words(label);
    return queryWords.every((word) => labelWords.some((labelWord) => labelWord.startsWith(word)));
  };
}

/** Autocomplétion : rues, numéros et lieux nommés de l'agglomération. */
export async function searchAddresses(query: string, signal?: AbortSignal) {
  const addresses = await geocode(
    '/search',
    { citycode: AGGLOMERATION_CITYCODES, index: 'address,poi', limit: '15', q: query },
    signal,
  );

  return addresses.filter(matchesQuery(query)).slice(0, 8);
}

/** Adresse d'un point, `null` si aucune. */
export async function reverseAddress({ latitude, longitude }: Coordinates) {
  const [address] = await geocode('/reverse', {
    index: 'address',
    lat: String(latitude),
    limit: '1',
    lon: String(longitude),
  });

  return address ?? null;
}
