import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { supabase } from '../lib/supabase';

export interface CacheEntry<T> {
  data: T | null;
  timestamp: number;
  loading: boolean;
  error: string | null;
  backgroundFetching?: boolean;
}

interface DataCache {
  [key: string]: CacheEntry<any>;
}

interface DataCacheContextType {
  getCachedData: <T>(key: string, fetcher: () => Promise<T>, maxAge?: number) => Promise<T>;
  invalidateCache: (key: string) => void;
  invalidateAllCache: () => void;
  forceRefetch: (key: string) => void;
  updateCache: (key: string, data: any) => void;
  getCacheState: (key: string) => CacheEntry<any>;
}

const DataCacheContext = createContext<DataCacheContextType | undefined>(undefined);

const CacheSubscriptionContext = createContext<{
  subscribeKey: (key: string, onChange: () => void) => () => void;
  getEntry: (key: string) => CacheEntry<any>;
} | null>(null);

// Cache duration: 30 minutes (ensures stable pages during navigation without constant refreshes)
const CACHE_DURATION = 30 * 60 * 1000;

/** Stable snapshot for missing keys — required for useSyncExternalStore (new objects each read cause infinite loops). */
const EMPTY_CACHE_ENTRY: CacheEntry<any> = Object.freeze({
  data: null,
  timestamp: 0,
  loading: false,
  error: null,
});

const CONTRACTOR_REALTIME_PATHS = [
  '/dashboard',
  '/contracts',
  '/projects',
  '/compliance',
  '/tenders',
  '/company-profile',
  '/onboarding',
];

function isContractorRealtimePath(pathname: string): boolean {
  return CONTRACTOR_REALTIME_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export function DataCacheProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  const contractorRealtimeEnabled = useMemo(
    () => isContractorRealtimePath(location.pathname),
    [location.pathname]
  );

  const cacheRef = useRef<DataCache>({});
  const listenersRef = useRef<Map<string, Set<() => void>>>(new Map());
  const fetchTimeoutRef = useRef<Map<string, NodeJS.Timeout>>(new Map());
  const fetchingRef = useRef<Set<string>>(new Set());
  const pendingFetchRef = useRef<Map<string, Promise<any>>>(new Map());
  const subscriptionsRef = useRef<Map<string, any>>(new Map());

  const notifyKey = useCallback((key: string) => {
    const set = listenersRef.current.get(key);
    if (set) {
      set.forEach((fn) => fn());
    }
  }, []);

  const subscribeKey = useCallback((key: string, onChange: () => void) => {
    if (!listenersRef.current.has(key)) {
      listenersRef.current.set(key, new Set());
    }
    listenersRef.current.get(key)!.add(onChange);
    return () => {
      listenersRef.current.get(key)?.delete(onChange);
    };
  }, []);

  const getEntry = useCallback((key: string) => {
    return cacheRef.current[key] ?? EMPTY_CACHE_ENTRY;
  }, []);

  // Setup realtime subscriptions only on contractor-relevant routes
  useEffect(() => {
    if (!user || !contractorRealtimeEnabled) {
      subscriptionsRef.current.forEach((sub) => {
        try {
          supabase.removeChannel(sub);
        } catch (err) {
          console.warn('Error removing subscription:', err);
        }
      });
      subscriptionsRef.current.clear();
      return;
    }

    const subscriptions = subscriptionsRef.current;
    const refreshTimeoutRef = new Map<string, NodeJS.Timeout>();

    const setupSubscription = (tableName: string, channelName: string) => {
      try {
        const channelConfig = {
          event: '*' as const,
          schema: 'public',
          table: tableName,
        };

        const channel = supabase
          .channel(channelName, { config: { broadcast: { self: true } } })
          .on('postgres_changes', channelConfig, () => {
            const tableLower = tableName.toLowerCase();
            Object.keys(cacheRef.current).forEach((key) => {
              const entry = cacheRef.current[key];
              if (!entry) return;

              const keyMatchesTable = key.includes(tableLower);
              const milestoneFamily =
                tableLower === 'contract_milestones' ||
                tableLower === 'milestone_tasks' ||
                tableLower === 'field_verification';
              const contractFamily = tableLower === 'contracts';

              const shouldInvalidate =
                keyMatchesTable ||
                (milestoneFamily &&
                  (key.startsWith('contracts_') ||
                    key.startsWith('projects_ongoing_') ||
                    key.startsWith('projects_completed_') ||
                    key.startsWith('dashboard_'))) ||
                (contractFamily &&
                  (key.startsWith('contracts_') ||
                    key.startsWith('dashboard_') ||
                    key.startsWith('projects_ongoing_') ||
                    key.startsWith('projects_completed_')));

              if (shouldInvalidate) {
                cacheRef.current[key] = { ...entry, timestamp: 0 };
                notifyKey(key);
              }
            });
          })
          .subscribe();

        subscriptions.set(channelName, channel);
      } catch (err) {
        console.warn(`Failed to setup subscription for ${tableName}:`, err);
      }
    };

    setupSubscription('contracts', `contracts_${user.id}`);
    setupSubscription('contract_milestones', 'contract_milestones');
    setupSubscription('milestone_tasks', 'milestone_tasks');
    setupSubscription('field_verification', 'field_verification');
    setupSubscription('contractor_profiles', `contractor_${user.id}`);

    return () => {
      subscriptions.forEach((sub) => {
        try {
          supabase.removeChannel(sub);
        } catch (err) {
          console.warn('Error removing subscription:', err);
        }
      });
      subscriptions.clear();
      refreshTimeoutRef.forEach((timeout) => clearTimeout(timeout));
      refreshTimeoutRef.clear();
    };
  }, [user, contractorRealtimeEnabled, notifyKey]);

  useEffect(() => {
    return () => {
      fetchTimeoutRef.current.forEach((timeout) => clearTimeout(timeout));
      fetchTimeoutRef.current.clear();
    };
  }, []);

  const isCacheValid = (entry: CacheEntry<any> | undefined, maxAge: number) => {
    return Boolean(entry && Date.now() - entry.timestamp < maxAge && !entry.loading);
  };

  const getCachedData = useCallback(
    async <T,>(key: string, fetcher: () => Promise<T>, maxAge: number = CACHE_DURATION): Promise<T> => {
      const existingEntry = cacheRef.current[key];

      if (
        existingEntry?.data !== undefined &&
        existingEntry?.data !== null &&
        isCacheValid(existingEntry, maxAge)
      ) {
        return existingEntry.data as T;
      }

      const inflight = pendingFetchRef.current.get(key);
      if (inflight) {
        return inflight as Promise<T>;
      }

      const fetchPromise = (async (): Promise<T> => {
        fetchingRef.current.add(key);

        if (!existingEntry?.loading) {
          cacheRef.current[key] = {
            data: cacheRef.current[key]?.data ?? null,
            timestamp: cacheRef.current[key]?.timestamp ?? 0,
            loading: true,
            error: null,
          };
          notifyKey(key);
        }

        try {
          const data = await fetcher();
          cacheRef.current[key] = {
            data,
            timestamp: Date.now(),
            loading: false,
            error: null,
          };
          notifyKey(key);
          return data;
        } catch (err: any) {
          const errorMsg = err.message || 'Failed to fetch data';
          cacheRef.current[key] = {
            ...cacheRef.current[key],
            loading: false,
            error: errorMsg,
          };
          notifyKey(key);
          throw err;
        } finally {
          fetchingRef.current.delete(key);
          pendingFetchRef.current.delete(key);
        }
      })();

      pendingFetchRef.current.set(key, fetchPromise);
      return fetchPromise;
    },
    [notifyKey]
  );

  const invalidateCache = useCallback(
    (key: string) => {
      const prev = cacheRef.current[key];
      if (prev) {
        cacheRef.current[key] = { ...prev, timestamp: 0 };
        notifyKey(key);
      }
    },
    [notifyKey]
  );

  const invalidateAllCache = useCallback(() => {
    Object.keys(cacheRef.current).forEach((key) => {
      cacheRef.current[key] = { ...cacheRef.current[key], timestamp: 0 };
      notifyKey(key);
    });
  }, [notifyKey]);

  const forceRefetch = useCallback(
    (key: string) => {
      const prev = cacheRef.current[key] ?? { ...EMPTY_CACHE_ENTRY };
      cacheRef.current[key] = { ...prev, timestamp: 0, loading: true };
      notifyKey(key);
    },
    [notifyKey]
  );

  const updateCache = useCallback(
    (key: string, data: any) => {
      cacheRef.current[key] = {
        data,
        timestamp: Date.now(),
        loading: false,
        error: null,
      };
      notifyKey(key);
    },
    [notifyKey]
  );

  const getCacheState = useCallback((key: string) => {
    return cacheRef.current[key] ?? EMPTY_CACHE_ENTRY;
  }, []);

  const value: DataCacheContextType = useMemo(
    () => ({
      getCachedData,
      invalidateCache,
      invalidateAllCache,
      forceRefetch,
      updateCache,
      getCacheState,
    }),
    [getCachedData, invalidateCache, invalidateAllCache, forceRefetch, updateCache, getCacheState]
  );

  const subscriptionValue = useMemo(
    () => ({ subscribeKey, getEntry }),
    [subscribeKey, getEntry]
  );

  return (
    <DataCacheContext.Provider value={value}>
      <CacheSubscriptionContext.Provider value={subscriptionValue}>
        {children}
      </CacheSubscriptionContext.Provider>
    </DataCacheContext.Provider>
  );
}

export function useDataCache() {
  const context = useContext(DataCacheContext);
  if (context === undefined) {
    throw new Error('useDataCache must be used within DataCacheProvider');
  }
  return context;
}

/**
 * Subscribe to a single cache key — re-renders only when that key changes.
 */
export function useCacheKey(key: string | null): CacheEntry<any> {
  const store = useContext(CacheSubscriptionContext);
  if (!store) {
    throw new Error('useCacheKey must be used within DataCacheProvider');
  }

  const { subscribeKey, getEntry } = store;

  return useSyncExternalStore(
    (onStoreChange) => (key ? subscribeKey(key, onStoreChange) : () => {}),
    () => (key ? getEntry(key) : EMPTY_CACHE_ENTRY),
    () => (key ? getEntry(key) : EMPTY_CACHE_ENTRY)
  );
}
