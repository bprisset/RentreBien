/**
 * Choisit une couleur de texte (blanc ou sombre) lisible par-dessus
 * `backgroundColor`, en se basant sur la luminance relative (WCAG,
 * simplifiee). Evite le texte blanc illisible sur des couleurs de statut
 * claires (ex. jaune).
 */
export function getReadableTextColor(backgroundColor: string): '#FFFFFF' | '#0F172A' {
  return getRelativeLuminance(backgroundColor) > 0.5 ? '#0F172A' : '#FFFFFF';
}

function getRelativeLuminance(hexColor: string): number {
  const { r, g, b } = hexToRgb(hexColor);
  const [rl, gl, bl] = [r, g, b].map((channel) => {
    const normalized = channel / 255;

    return normalized <= 0.03928
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const sanitized = hex.replace('#', '');

  return {
    r: parseInt(sanitized.substring(0, 2), 16),
    g: parseInt(sanitized.substring(2, 4), 16),
    b: parseInt(sanitized.substring(4, 6), 16),
  };
}
