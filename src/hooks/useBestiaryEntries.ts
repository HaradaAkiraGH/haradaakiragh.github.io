import { useCallback, useEffect, useRef, useState } from 'react';
import { apiGetBestiary, type BestiaryEntry } from '../utils/api';

let cached: BestiaryEntry[] | undefined;
let expiresAt = 0;
let pending: Promise<BestiaryEntry[]> | undefined;

export function loadBestiary(refresh = false) {
  if (!refresh && pending) return pending;
  if (!refresh && cached && Date.now() < expiresAt) return Promise.resolve(cached);

  const request = apiGetBestiary().then(({ entries }) => {
    const result = entries ?? [];
    if (pending === request) {
      cached = result;
      expiresAt = Date.now() + 60_000;
    }
    return result;
  }).finally(() => {
    if (pending === request) pending = undefined;
  });
  pending = request;
  return request;
}

export function useBestiaryEntries() {
  const [entries, setEntries] = useState<BestiaryEntry[]>(cached ?? []);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState<string | null>(null);
  const latestRequest = useRef<symbol | null>(null);

  const fetchEntries = useCallback((refresh = false) => {
    const request = Symbol();
    latestRequest.current = request;
    return loadBestiary(refresh).then((result) => {
      if (request !== latestRequest.current) return;
      setEntries(result);
      setError(null);
    }).catch((cause: unknown) => {
      if (request === latestRequest.current) {
        setError(cause instanceof Error ? cause.message : 'Не удалось загрузить серверный бестиарий');
      }
    }).finally(() => {
      if (request === latestRequest.current) setLoading(false);
    });
  }, []);

  useEffect(() => {
    void fetchEntries();
    return () => { latestRequest.current = null; };
  }, [fetchEntries]);

  const reload = () => {
    setLoading(true);
    setError(null);
    return fetchEntries(true);
  };
  return { entries, error, loading, reload };
}
