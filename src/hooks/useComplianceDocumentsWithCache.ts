import { useEffect, useState, useMemo, useCallback } from 'react';
import { useDataCache, useCacheKey } from '../context/DataCacheContext';
import { supabase } from '../lib/supabase';

export interface ComplianceDocument {
  id: string;
  reminder_type: string;
  document_name: string;
  expiry_date: string;
  status: string;
  document_url: string;
  created_at: string;
  last_reminder_sent_at: string | null;
}

export function useComplianceDocumentsWithCache(userId: string | null) {
  const { getCachedData, forceRefetch, getCacheState } = useDataCache();
  const cacheKey = userId ? `compliance_documents_${userId}` : null;
  const entry = useCacheKey(cacheKey);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDocuments = useCallback(async (force = false) => {
    if (!userId || !cacheKey) return;
    
    // Only set local loading if we're not already loading in cache
    if (force || !getCacheState(cacheKey).loading) {
      setLoading(true);
    }

    try {
      await getCachedData(cacheKey, async () => {
        const { data, error: fetchError } = await supabase
          .from('tax_reminders')
          .select('*')
          .eq('contractor_id', userId)
          .order('expiry_date', { ascending: true });

        if (fetchError) throw fetchError;
        return data || [];
      });
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load documents');
    } finally {
      setLoading(false);
    }
  }, [userId, cacheKey, getCachedData, getCacheState]);

  useEffect(() => {
    if (userId && cacheKey) {
      const e = getCacheState(cacheKey);
      if (!e.timestamp || Date.now() - e.timestamp > 30 * 60 * 1000 || e.timestamp === 0) {
        fetchDocuments();
      } else {
        setLoading(false);
      }
    }
  }, [userId, cacheKey, fetchDocuments, getCacheState]);

  const documents = ((cacheKey && entry.data) || []) as ComplianceDocument[];
  const isActuallyLoading = loading || (cacheKey ? entry.loading : false);

  return useMemo(() => ({
    documents,
    loading: isActuallyLoading,
    error: error || (cacheKey ? entry.error : null),
    refetch: async () => {
      if (!cacheKey) return;
      forceRefetch(cacheKey);
      await fetchDocuments(true);
    },
  }), [documents, isActuallyLoading, error, cacheKey, forceRefetch, fetchDocuments, entry.error, entry.loading]);
}
