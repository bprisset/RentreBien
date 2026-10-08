export type BusLineColors = {
  background: string;
  text: string;
};

const LIGHT_TEXT = '#FFFFFF';
const DARK_TEXT = '#333333';

/**
 * Code couleur officiel des lignes Yélo, repris de
 * https://yelo.agglo-larochelle.fr/lignes-et-plans/ (couleur de fond et de
 * texte des pastilles de ligne).
 */
const BUS_LINE_COLORS: Record<string, BusLineColors> = {
  // ILLICO
  '1': { background: '#005FAC', text: LIGHT_TEXT },
  '2': { background: '#E40613', text: LIGHT_TEXT },
  '3': { background: '#C95218', text: LIGHT_TEXT },
  '4': { background: '#047935', text: LIGHT_TEXT },
  // Lignes principales
  '5': { background: '#F7A70B', text: DARK_TEXT },
  '6': { background: '#742283', text: LIGHT_TEXT },
  '7': { background: '#E7007E', text: LIGHT_TEXT },
  '8': { background: '#00A0E4', text: LIGHT_TEXT },
  // Lignes de proximite
  '10': { background: '#D1BFFF', text: DARK_TEXT },
  '11': { background: '#F1879E', text: DARK_TEXT },
  '12': { background: '#CCB16C', text: DARK_TEXT },
  '13': { background: '#C5DC9C', text: DARK_TEXT },
  '14': { background: '#FFD297', text: DARK_TEXT },
  '15': { background: '#FFB7D0', text: DARK_TEXT },
  '16': { background: '#84C8AC', text: DARK_TEXT },
  '17': { background: '#FFEE77', text: DARK_TEXT },
  '18': { background: '#9FE4FF', text: DARK_TEXT },
  '19': { background: '#B2A9A9', text: DARK_TEXT },
  '20': { background: '#FF8B7F', text: DARK_TEXT },
  '21': { background: '#BE8B77', text: DARK_TEXT },
  '22': { background: '#91D0D2', text: DARK_TEXT },
  // Navette centre-ville
  NCV: { background: '#FFDD00', text: DARK_TEXT },
  // Lignes de nuit
  N1: { background: '#005FAC', text: LIGHT_TEXT },
  N2: { background: '#E40613', text: LIGHT_TEXT },
  N3: { background: '#C95218', text: LIGHT_TEXT },
  // Lignes du dimanche
  D1: { background: '#005FAC', text: LIGHT_TEXT },
  D2: { background: '#E40613', text: LIGHT_TEXT },
  D3: { background: '#C95218', text: LIGHT_TEXT },
  D4: { background: '#047935', text: LIGHT_TEXT },
  D9: { background: '#84C8AC', text: DARK_TEXT },
};

/** Lignes scolaires et periurbaines (201 a 4xx) : toutes en orange. */
const SECONDARY_LINE_COLORS: BusLineColors = { background: '#F28919', text: DARK_TEXT };
const SECONDARY_LINE_MIN_NUMBER = 200;

/** Lignes sans couleur officielle publiee (ex. Bus de mer, Passeur). */
const DEFAULT_LINE_COLORS: BusLineColors = { background: '#475569', text: LIGHT_TEXT };

export function getBusLineColors(line: string | null): BusLineColors {
  if (!line) return DEFAULT_LINE_COLORS;

  const normalizedLine = line.trim().toUpperCase();
  const officialColors = BUS_LINE_COLORS[normalizedLine];
  if (officialColors) return officialColors;

  const lineNumber = Number(normalizedLine);
  if (Number.isInteger(lineNumber) && lineNumber >= SECONDARY_LINE_MIN_NUMBER) {
    return SECONDARY_LINE_COLORS;
  }

  return DEFAULT_LINE_COLORS;
}
