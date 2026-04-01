import { useEffect, useState, useMemo } from 'react';
import { useDataCache, useCacheKey } from '../context/DataCacheContext';
import { supabase } from '../lib/supabase';

export interface Tender {
  id: string;
  client_name: string;
  client_type: 'government' | 'ngo' | 'private';
  description: string;
  budget: number;
  currency: string;
  start_date: string;
  end_date: string;
  document_url: string;
  created_at: string;
}

const TENDERS_CACHE_KEY = 'tenders_all';

export function useTendersWithCache() {
  const { getCachedData, forceRefetch } = useDataCache();
  const entry = useCacheKey(TENDERS_CACHE_KEY);
  const [loading, setLoading] = useState(() => {
    // If we have data in the cache, don't start in a loading state
    if (entry.data !== undefined && entry.data !== null) {
      return false;
    }
    return true;
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTenders = async () => {
      try {
        await getCachedData(TENDERS_CACHE_KEY, async () => {
          const { data, error: fetchError } = await supabase
            .from('tenders')
            .select('*')
            .order('created_at', { ascending: false });

          if (fetchError) throw fetchError;
          return data || [];
        });

        setError(null);
        setLoading(false);
      } catch (err: any) {
        setError(err.message || 'Failed to load tenders');
        setLoading(false);
      }
    };

    fetchTenders();
  }, [getCachedData]);

  const tenders = (entry.data || []) as Tender[];

  // Memoize return value to prevent infinite loops in components that depend on tenders
  // Only include data values in dependencies, not functions (they're closed over)
  return useMemo(() => ({
    tenders,
    loading,
    error,
    refetch: async () => {
      forceRefetch(TENDERS_CACHE_KEY);
      setLoading(true);
    },
  }), [tenders, loading, error, forceRefetch]);
}
