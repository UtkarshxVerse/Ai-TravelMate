import { useEffect, useState } from 'react';
import api from '../api/client';
export function useDestinations(params) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/destinations', { params }).then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);
  return { data, loading };
}
