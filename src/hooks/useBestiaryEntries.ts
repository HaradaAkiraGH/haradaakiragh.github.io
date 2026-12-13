import { useCallback, useEffect, useRef, useState } from 'react';
import { apiGetBestiary, type BestiaryEntry } from '../utils/api';

export function useBestiaryEntries() {
  const [entries, setEntries] = useState<BestiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const latestRequest = useRef<symbol | null>(null);

  const fetchEntries = useCallback(() => {
    const request = Symbol();
    latestRequest.current = request;
    return apiGetBestiary().then((result) => {
      if (request !== latestRequest.current) return;
      setEntries(result.entries ?? []);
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
    return fetchEntries();
  };
  return { entries, error, loading, reload };
}
