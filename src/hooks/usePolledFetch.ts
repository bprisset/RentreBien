import { useEffect, useRef, useState } from 'react';

const DEFAULT_POLL_INTERVAL_MS = 60_000;

/**
 * Appelle `fetcher(params)` immediatement puis toutes les `intervalMs`
 * tant que `params` n'est pas `null`. `fetcher` doit etre une reference
 * stable (fonction de module, pas une closure recreee a chaque rendu).
 */
export function usePolledFetch<TParams, TResult>(
  params: TParams | null,
  fetcher: (params: TParams) => Promise<TResult>,
  initialValue: TResult,
  intervalMs: number = DEFAULT_POLL_INTERVAL_MS,
): TResult {
  const [result, setResult] = useState<TResult>(initialValue);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;

    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (params === null) return;

    let isCancelled = false;

    const load = () => {
      fetcher(params)
        .then((data) => {
          if (isMounted.current && !isCancelled) setResult(data);
        })
        .catch((error: unknown) => {
          console.warn('usePolledFetch: la requête a échoué.', error);
        });
    };

    load();
    const interval = setInterval(load, intervalMs);

    return () => {
      isCancelled = true;
      clearInterval(interval);
    };
  }, [params, fetcher, intervalMs]);

  return result;
}
