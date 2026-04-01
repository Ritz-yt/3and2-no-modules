import { useEffect, useState, useMemo, useCallback } from 'react';
import { useDataCache, useCacheKey } from '../context/DataCacheContext';
import { supabase } from '../lib/supabase';
import { EMPOWISE_PROJECTS_CACHE_EVENT } from '../lib/empowiseCacheEvents';

export interface ProjectVideo {
  id: string;
  milestone_id: string;
  url: string;
  thumbnail_url: string;
  title: string;
  timestamp: number;
  uploaded_at: string;
  playback_id: string;
}

export interface ProjectMilestone {
  id: string;
  contract_id: string;
  milestone_number: number;
  milestone_name: string;
  percentage_of_contract: number;
  amount_ugx: number;
  currency_code: string;
  description: string;
  due_date: string;
  status: string;
  videos: ProjectVideo[];
  field_verifications: any[];
  milestone_tasks?: any[];
}

export interface OngoingProject {
  id: string;
  contract_number: string;
  client_name: string;
  contract_amount: number;
  currency_code: string;
  contract_start_date: string;
  contract_end_date: string;
  status: string;
  milestones: ProjectMilestone[];
  progress_percentage: number;
}

export interface CompletedProject {
  id: string;
  contract_number: string;
  client_name: string;
  contract_amount: number;
  currency_code: string;
  contract_start_date: string;
  contract_end_date: string;
  completion_date: string;
  status: string;
  summary: string;
  key_achievements: string[];
  final_outcome: string;
  videos: ProjectVideo[];
  rating: number | null;
  testimonial: string | null;
}

const calculateProgress = (milestones: ProjectMilestone[]): number => {
  if (!milestones || milestones.length === 0) return 0;
  const completedMilestones = milestones.filter((m) => m.status === 'completed').length;
  return Math.round((completedMilestones / milestones.length) * 100);
};

/**
 * Hook that provides instant project loading with real-time background updates
 * Returns cached data immediately, fetches fresh data in background
 */
export function useProjectsWithCache(userId: string | null) {
  const { getCachedData, forceRefetch } = useDataCache();
  const ongoingKey = userId ? `projects_ongoing_${userId}` : null;
  const completedKey = userId ? `projects_completed_${userId}` : null;
  const ongoingEntry = useCacheKey(ongoingKey);
  const completedEntry = useCacheKey(completedKey);
  const [loading, setLoading] = useState(() => {
    // If we have data in the cache, don't start in a loading state
    if (ongoingKey && completedKey) {
      if (ongoingEntry.data !== undefined && ongoingEntry.data !== null) {
        return false;
      }
    }
    return true;
  });
  const [error, setError] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    if (!userId) return;
    try {
      setLoading(true);
      await Promise.all([
        getCachedData(`projects_ongoing_${userId}`, async () => {
          const { data: contractsData, error: contractsError } = await supabase
            .from('contracts')
            .select(`
                id,
                contract_number,
                client_name,
                contract_amount,
                currency_code,
                contract_start_date,
                contract_end_date,
                status,
                contract_milestones(*)
              `)
            .eq('status', 'active');

          if (contractsError) throw contractsError;

          const projects = await Promise.all(
            (contractsData || []).map(async (contract) => {
              const milestonesWithVideos = await Promise.all(
                (contract.contract_milestones || []).map(async (milestone: any) => {
                  const { data: videos } = await supabase
                    .from('project_milestone_videos')
                    .select('id, milestone_id, url, thumbnail_url, title, timestamp, uploaded_at, playback_id')
                    .eq('milestone_id', milestone.id);

                  const { data: verifications } = await supabase
                    .from('field_verification')
                    .select('id, milestone_id, photo_upload_timestamp, task_name, verification_status, photo_url, gps_latitude, gps_longitude')
                    .eq('milestone_id', milestone.id);

                  const { data: tasks } = await supabase
                    .from('milestone_tasks')
                    .select('id, milestone_id, title, status, task_order, due_date, priority, evidence_submitted_at, verified_at, invoiced_at')
                    .eq('milestone_id', milestone.id);

                  return {
                    ...milestone,
                    videos: videos || [],
                    field_verifications: verifications || [],
                    milestone_tasks: tasks || [],
                  };
                })
              );

              return {
                id: contract.id,
                contract_number: contract.contract_number,
                client_name: contract.client_name,
                contract_amount: contract.contract_amount,
                currency_code: contract.currency_code,
                contract_start_date: contract.contract_start_date,
                contract_end_date: contract.contract_end_date,
                status: contract.status,
                milestones: milestonesWithVideos,
                progress_percentage: calculateProgress(milestonesWithVideos),
              };
            })
          );

          return projects;
        }),
        getCachedData(`projects_completed_${userId}`, async () => {
          const { data: completedData, error: completedError } = await supabase
            .from('contracts')
            .select('id, contract_number, client_name, contract_amount, currency_code, contract_start_date, contract_end_date, updated_at, status')
            .eq('status', 'completed')
            .order('contract_end_date', { ascending: false })
            .limit(50);

          if (completedError) throw completedError;

          const projects =
            completedData?.map((contract) => ({
              id: contract.id,
              contract_number: contract.contract_number,
              client_name: contract.client_name,
              contract_amount: contract.contract_amount,
              currency_code: contract.currency_code,
              contract_start_date: contract.contract_start_date,
              contract_end_date: contract.contract_end_date,
              completion_date: contract.updated_at,
              status: contract.status,
              summary: '',
              key_achievements: [],
              final_outcome: '',
              videos: [],
              rating: null,
              testimonial: null,
            })) || [];

          return projects;
        }),
      ]);

      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load projects');
      console.error('Error loading projects:', err);
    } finally {
      setLoading(false);
    }
  }, [userId, getCachedData]);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }
    loadProjects();
  }, [userId, loadProjects]);

  useEffect(() => {
    if (!userId) return;
    const onInvalidate = () => {
      loadProjects();
    };
    window.addEventListener(EMPOWISE_PROJECTS_CACHE_EVENT, onInvalidate);
    return () => window.removeEventListener(EMPOWISE_PROJECTS_CACHE_EVENT, onInvalidate);
  }, [userId, loadProjects]);

  const ongoingProjects = (ongoingEntry.data as OngoingProject[]) || [];
  const completedProjects = (completedEntry.data as CompletedProject[]) || [];

  // Memoize return value to prevent infinite loops in components that depend on projects
  // Only include data values in dependencies, not functions (they're closed over)
  return useMemo(() => ({
    completedProjects,
    ongoingProjects,
    loading,
    error,
    refetch: async () => {
      if (!userId) return;
      forceRefetch(`projects_ongoing_${userId}`);
      forceRefetch(`projects_completed_${userId}`);
      await loadProjects();
    },
  }), [completedProjects, ongoingProjects, loading, error, userId, forceRefetch, loadProjects]);
}
