import { useEffect, useState } from 'react';

const TRACKING_DURATION_MS = 500;

/**
 * Valeur a passer a `tracksViewChanges` d'un `Marker` a vue personnalisee.
 * Le suivi est actif brievement a chaque changement de `contentKey` (le
 * temps que la nouvelle vue soit capturee), puis coupe pour eviter de
 * redessiner tous les marqueurs en continu.
 */
export function useTracksViewChanges(contentKey: string): boolean {
  const [capturedKey, setCapturedKey] = useState<string | null>(null);

  useEffect(() => {
    const timeout = setTimeout(() => setCapturedKey(contentKey), TRACKING_DURATION_MS);

    return () => clearTimeout(timeout);
  }, [contentKey]);

  return capturedKey !== contentKey;
}
