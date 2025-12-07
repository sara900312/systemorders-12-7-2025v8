import { supabaseMain, supabaseSecond } from '@/lib/supabaseClients';

export interface Store {
  id: string;
  name: string;
  password?: string;
  created_at?: string;
  owner_email?: string | null;
}

export type ProjectType = 'pc' | 'beauty';

/**
 * Get the appropriate Supabase client based on project type
 */
export const getProjectClient = (projectType: ProjectType) => {
  return projectType === 'beauty' ? supabaseSecond : supabaseMain;
};

/**
 * Fetch stores for a specific project
 */
export const fetchStores = async (projectType: ProjectType): Promise<{ stores: Store[]; error: string | null }> => {
  try {
    const client = getProjectClient(projectType);
    
    console.log(`🔵 Fetching ${projectType} stores...`);

    const { data: stores, error } = await client
      .from('stores')
      .select('id, name, created_at, owner_email')
      .order('created_at', { ascending: false });

    if (error) {
      console.error(`❌ Error fetching ${projectType} stores:`, error);
      return {
        stores: [],
        error: `Failed to fetch ${projectType} stores: ${error.message}`
      };
    }

    console.log(`✅ Fetched ${stores?.length || 0} ${projectType} stores`);

    return {
      stores: stores || [],
      error: null
    };
  } catch (error) {
    console.error(`❌ Unexpected error fetching ${projectType} stores:`, error);
    return {
      stores: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

/**
 * Fetch a single store by ID
 */
export const fetchStoreById = async (projectType: ProjectType, storeId: string): Promise<{ store: Store | null; error: string | null }> => {
  try {
    const client = getProjectClient(projectType);
    
    const { data: store, error } = await client
      .from('stores')
      .select('id, name, created_at, owner_email')
      .eq('id', storeId)
      .single();

    if (error) {
      console.error(`❌ Error fetching ${projectType} store by ID:`, error);
      return {
        store: null,
        error: `Failed to fetch store: ${error.message}`
      };
    }

    return {
      store: store || null,
      error: null
    };
  } catch (error) {
    console.error(`❌ Unexpected error fetching ${projectType} store:`, error);
    return {
      store: null,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

/**
 * Fetch store by name (for login)
 */
export const fetchStoreByName = async (projectType: ProjectType, name: string): Promise<{ store: Store | null; error: string | null }> => {
  try {
    const client = getProjectClient(projectType);
    
    const { data: stores, error } = await client
      .from('stores')
      .select('id, name, password, created_at, owner_email')
      .eq('name', name.trim());

    if (error) {
      console.error(`❌ Error fetching ${projectType} store by name:`, error);
      return {
        store: null,
        error: `Failed to fetch store: ${error.message}`
      };
    }

    const store = stores && stores.length > 0 ? stores[0] : null;

    return {
      store,
      error: null
    };
  } catch (error) {
    console.error(`❌ Unexpected error fetching ${projectType} store:`, error);
    return {
      store: null,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

/**
 * Validate store ownership and password
 */
export const validateStoreCredentials = (store: Store | null, password: string): boolean => {
  if (!store) {
    return false;
  }

  return store.password === password;
};

/**
 * Check if store exists in the correct project
 */
export const validateStoreInProject = async (projectType: ProjectType, storeId: string): Promise<boolean> => {
  try {
    const { store, error } = await fetchStoreById(projectType, storeId);
    return !error && store !== null;
  } catch {
    return false;
  }
};
