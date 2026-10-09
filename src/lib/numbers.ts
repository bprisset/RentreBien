export function average(values: number[]): number {
  return values.reduce((total, value) => total + value, 0) / values.length;
}

export function sumNullable(values: (number | null)[]): number | null {
  const presentValues = values.filter((value): value is number => value !== null);

  return presentValues.length > 0
    ? presentValues.reduce((total, value) => total + value, 0)
    : null;
}

export function minNullable(values: (number | null)[]): number | null {
  const presentValues = values.filter((value): value is number => value !== null);

  return presentValues.length > 0 ? Math.min(...presentValues) : null;
}
