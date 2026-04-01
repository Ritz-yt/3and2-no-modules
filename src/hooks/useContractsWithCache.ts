import { useEffect, useState, useMemo, useCallback } from 'react';
import { useDataCache, useCacheKey } from '../context/DataCacheContext';
import { supabase } from '../lib/supabase';

export interface ContractMilestone {
  id: string;
  contract_id: string;
  milestone_number: number;
  milestone_name: string;
  percentage_of_contract: number;
  amount_ugx: number;
  currency_code: string;
  description?: string;
  due_date: string;
  status: string;
  field_verification?: any;
  milestone_tasks?: any[];
}

export interface Contract {
  id: string;
  contract_number: string;
  client_name: string;
  client_email?: string;
  client_contact_person?: string;
  contract_amount: number;
  currency_code: string;
  contract_start_date: string;
  contract_end_date: string;
  status: string;
  contract_document_url?: string;
  created_at?: string;
  updated_at?: string;
  milestones: ContractMilestone[];
}

/**
 * Hook that provides instant contract loading with real-time background updates
 * Returns cached data immediately, fetches fresh data in background
 */
export function useContractsWithCache(contractorId: string | null) {
  const { getCachedData, forceRefetch, getCacheState } = useDataCache();
  const cacheKey = contractorId ? `contracts_${contractorId}` : null;
  const entry = useCacheKey(cacheKey);
  const [loading, setLoading] = useState(() => {
    // If we have data in the cache, don't start in a loading state
    if (cacheKey) {
      if (entry.data !== undefined && entry.data !== null) {
        return false;
      }
    }
    return true;
  });
  const [error, setError] = useState<string | null>(null);

  const fetchContracts = useCallback(async (force = false) => {
    if (!contractorId || !cacheKey) return;
    
    // Only set local loading if we're not already loading in cache
    if (force || !getCacheState(cacheKey).loading) {
      setLoading(true);
    }

    try {
      await getCachedData(
        cacheKey,
        async () => {
          const { data: contractsData, error: contractsError } = await supabase
            .from('contracts')
            .select('id, contract_number, client_name, client_email, client_contact_person, contract_amount, currency_code, contract_start_date, contract_end_date, status, contract_document_url, created_at, updated_at')
            .eq('contractor_id', contractorId)
            .order('contract_start_date', { ascending: false });

          if (contractsError) throw contractsError;

          const contractsWithMilestones = await Promise.all(
            (contractsData || []).map(async (contract) => {
              const { data: milestonesData } = await supabase
                .from('contract_milestones')
                .select('id, contract_id, milestone_number, milestone_name, percentage_of_contract, amount_ugx, currency_code, description, due_date, status')
                .eq('contract_id', contract.id)
                .order('milestone_number', { ascending: true });

              const milestonesWithData = await Promise.all(
                (milestonesData || []).map(async (milestone) => {
                  const { data: verificationsData } = await supabase
                    .from('field_verification')
                    .select('id, milestone_id, photo_upload_timestamp, task_name, verification_status, photo_url, gps_latitude, gps_longitude')
                    .eq('milestone_id', milestone.id)
                    .order('photo_upload_timestamp', { ascending: false })
                    .limit(1);

                  const { data: tasksData } = await supabase
                    .from('milestone_tasks')
                    .select('id, milestone_id, title, status, task_order, due_date, priority, evidence_submitted_at, verified_at, invoiced_at')
                    .eq('milestone_id', milestone.id)
                    .order('task_order', { ascending: true });

                  return {
                    ...milestone,
                    field_verification: verificationsData?.[0] || null,
                    milestone_tasks: tasksData || [],
                  };
                })
              );

              return {
                ...contract,
                milestones: milestonesWithData,
              };
            })
          );

          return contractsWithMilestones;
        }
      );
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load contracts');
      console.error('Error loading contracts:', err);
    } finally {
      setLoading(false);
    }
  }, [contractorId, cacheKey, getCachedData, getCacheState]);

  useEffect(() => {
    if (contractorId && cacheKey) {
      // Check if we need to fetch
      const e = getCacheState(cacheKey);
      if (!e.timestamp || Date.now() - e.timestamp > 30 * 60 * 1000 || e.timestamp === 0) {
        fetchContracts();
      } else {
        setLoading(false);
      }
    }
  }, [contractorId, cacheKey, fetchContracts, getCacheState]);

  const contracts = (entry.data as Contract[]) || [];
  const isActuallyLoading = loading || (cacheKey ? entry.loading : false);

  return useMemo(() => ({
    contracts,
    loading: isActuallyLoading,
    error: error || (cacheKey ? entry.error : null),
    refetch: async () => {
      if (!cacheKey) return;
      forceRefetch(cacheKey);
      await fetchContracts(true);
    },
  }), [contracts, isActuallyLoading, error, cacheKey, forceRefetch, fetchContracts, entry.error, entry.loading]);
}
