// Small hook: loads data from the API, optionally refreshing every few seconds
import { useState, useEffect, useCallback } from 'react';
import api, { errMsg } from './api';

export default function useFetch(url, interval) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (silent) => {
    try {
      if (silent !== true) setLoading(true);
      const res = await api.get(url);
      setData(res.data);
      setError('');
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    load();
    if (!interval) return undefined;
    const timer = setInterval(() => load(true), interval);
    return () => clearInterval(timer);
  }, [load, interval]);

  return { data, loading, error, reload: () => load(true) };
}
