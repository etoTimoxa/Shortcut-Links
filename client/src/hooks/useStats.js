import { useState, useEffect } from 'react';
import { api } from '../utils/api';

export function useStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return { stats, loading, refresh: () => api.getStats().then(setStats) };
}
