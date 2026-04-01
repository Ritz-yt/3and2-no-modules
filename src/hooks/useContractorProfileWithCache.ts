import { useEffect, useState, useMemo } from 'react';
import { useDataCache, useCacheKey } from '../context/DataCacheContext';
import { supabase } from '../lib/supabase';

export interface CachedContractorProfile {
  id: string;
  user_id: string;
  company_name: string;
  registration_number: string;
  company_type: string;
  industry_category: string;
  contact_person: string;
  phone: string;
  email: string;
  company_description: string;
  years_in_business: number;
  market_code: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export function useContractorProfileWithCache(userId: string | null) {
  const { getCachedData, forceRefetch, updateCache } = useDataCache();
  const cacheKey = userId ? `contractor_profile_${userId}` : null;
  const entry = useCacheKey(cacheKey);
  const [loading, setLoading] = useState(() => {
    // If we have data in the cache, don't start in a loading state
    if (cacheKey) {
      const existing = entry.data;
      if (existing !== undefined && existing !== null) {
        return false;
      }
    }
    return true;
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId || !cacheKey) {
      setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      try {
        const data = await getCachedData(cacheKey, async () => {
          const { data, error: fetchError } = await supabase
            .from('contractor_profiles')
            .select('*')
            .eq('user_id', userId)
            .maybeSingle();

          if (fetchError) throw fetchError;
          return data || null;
        });

        setError(null);
        setLoading(false);
      } catch (err: any) {
        setError(err.message || 'Failed to load contractor profile');
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId, cacheKey, getCachedData]);

  const profile = entry.data || null;

  // Memoize return value to prevent infinite loops in components that depend on profile
  // Only include data values in dependencies, not functions (they're closed over)
  return useMemo(() => ({
    profile: profile as CachedContractorProfile | null,
    contractorId: profile?.id || null,
    exists: Boolean(profile),
    loading,
    error,
    refetch: async () => {
      if (!cacheKey) return;
      forceRefetch(cacheKey);
      setLoading(true);
    },
    updateProfile: (nextProfile: CachedContractorProfile | null) => {
      if (!cacheKey) return;
      updateCache(cacheKey, nextProfile);
      setError(null);
      setLoading(false);
    },
  }), [profile, loading, error, cacheKey, forceRefetch, updateCache]);
}
