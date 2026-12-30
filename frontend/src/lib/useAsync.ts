import { useCallback, useEffect, useState } from 'react';

interface Settled<T> {
  load: () => Promise<T>;
  attempt: number;
  data: T | null;
  error: string | null;
}

export interface AsyncResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

/**
 * Runs `load` whenever its identity changes (memoize it with useCallback) and
 * tracks the result. Loading is derived from whether the latest settled result
 * belongs to the current `load`, so no state is set synchronously in the
 * effect and responses from superseded requests are ignored. Pass `null` to
 * skip loading.
 */
export function useAsync<T>(
  load: (() => Promise<T>) | null,
  errorMessage: string,
): AsyncResult<T> {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  useEffect(() => {
    if (!load) return;
    let cancelled = false;
    load().then(
      (data) => {
        if (!cancelled) setSettled({ load, attempt, data, error: null });
      },
      (err: unknown) => {
        if (!cancelled) {
          setSettled({
            load,
            attempt,
            data: null,
            error: err instanceof Error ? err.message : errorMessage,
          });
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [load, attempt, errorMessage]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  const current =
    settled !== null && settled.load === load && settled.attempt === attempt;
  return {
    data: current ? settled.data : null,
    loading: load !== null && !current,
    error: current ? settled.error : null,
    reload,
  };
}
