import { useState, useEffect } from 'react';
import { fetchStores, Store, ProjectType } from '@/services/storeService';

interface UseStoresResult {
  stores: Store[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Custom hook to fetch and manage stores for a specific project
 * @param projectType - 'pc' or 'beauty'
 */
export const useStores = (projectType: ProjectType): UseStoresResult => {
  const [stores, setStores] = useState<Store[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAndSetStores = async () => {
    setIsLoading(true);
    setError(null);

    const { stores: fetchedStores, error: fetchError } = await fetchStores(projectType);

    if (fetchError) {
      setError(fetchError);
      setStores([]);
    } else {
      setStores(fetchedStores);
      setError(null);
    }

    setIsLoading(false);
  };

  useEffect(() => {
    fetchAndSetStores();
  }, [projectType]);

  const refetch = async () => {
    await fetchAndSetStores();
  };

  return {
    stores,
    isLoading,
    error,
    refetch,
  };
};
