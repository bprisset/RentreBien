import type { LatLng, Region } from 'react-native-maps';

export const LA_ROCHELLE_CENTER: LatLng = {
  latitude: 46.1591,
  longitude: -1.152,
};

export const LA_ROCHELLE_INITIAL_REGION: Region = {
  ...LA_ROCHELLE_CENTER,
  // Garde La Rochelle au centre tout en rendant visible le contour Yélo.
  latitudeDelta: 0.3,
  longitudeDelta: 0.48,
};

export const USER_LOCATION_REGION_DELTA = {
  latitudeDelta: 0.025,
  longitudeDelta: 0.025,
};

/**
 * Enveloppe visuelle des tracés du réseau Yélo.
 *
 * Calculée le 15 septembre 2026 à partir des formes du GTFS officiel diffusé
 * par Nouvelle-Aquitaine Mobilités et produit par Yélo (mise à jour du
 * 7 septembre 2026). Cette zone informe l'utilisateur mais ne limite pas les
 * mouvements de la carte.
 *
 * Source : https://transport.data.gouv.fr/datasets/arrets-horaires-et-parcours-theoriques-des-reseaux-naq-lro-nva-m-1
 */
export const YELO_SERVICE_AREA: LatLng[] = [
  { latitude: 46.149406, longitude: -1.220466 },
  { latitude: 46.017185, longitude: -1.048603 },
  { latitude: 46.06713, longitude: -0.98439 },
  { latitude: 46.08272, longitude: -0.96498 },
  { latitude: 46.13188, longitude: -0.923319 },
  { latitude: 46.13581, longitude: -0.92409 },
  { latitude: 46.13649, longitude: -0.92436 },
  { latitude: 46.15391, longitude: -0.93272 },
  { latitude: 46.17806, longitude: -0.95014 },
  { latitude: 46.19182, longitude: -0.96428 },
  { latitude: 46.21527, longitude: -0.98973 },
  { latitude: 46.21537, longitude: -0.98985 },
  { latitude: 46.21545, longitude: -0.99002 },
  { latitude: 46.25261, longitude: -1.114062 },
  { latitude: 46.25262, longitude: -1.11412 },
  { latitude: 46.2526, longitude: -1.114155 },
  { latitude: 46.20875, longitude: -1.18672 },
  { latitude: 46.1751, longitude: -1.218843 },
  { latitude: 46.174084, longitude: -1.219472 },
  { latitude: 46.162075, longitude: -1.220133 },
];
