import { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';

export function useShortcuts(params = {}) {
  const [data, setData] = useState({ items: [], total: 0, page: 1, limit: 20 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const paramsKey = JSON.stringify(params);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.getShortcuts(params);
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [paramsKey]);

  useEffect(() => { refresh(); }, [refresh]);

  return { ...data, loading, error, refresh };
}
