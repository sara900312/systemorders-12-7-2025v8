import { useState, useCallback, useEffect } from 'react';
import { supabaseMain, supabaseSecond } from '@/lib/supabaseClients';
import { getSecondOrders, type SecondProjectOrder } from '@/services/secondProjectOrdersService';
import { normalizeItems } from '@/utils/itemsNormalization';

export interface MergedOrder {
  id: string;
  order_id?: string;
  customer_name: string;
  customer_phone: string;
  customer_address?: string;
  customer_city?: string;
  created_at: string;
  items?: unknown; // Store as-is, normalize when rendering
  order_code: string;
  status: string;
  order_status: string;
  total_amount: number;
  main_store_name: string;
  project: 'pc' | 'beauty'; // Mark which project the order came from
  assigned_store_id?: string;
  assigned_store_name?: string;
  store_response_status?: string;
  store_response_at?: string;
  rejection_reason?: string;
  order_details?: string;
  customer_notes?: string;
  store_name?: string;
  product_price?: number;
  updated_at?: string;
  order_items?: any[];
  [key: string]: unknown;
}

interface UseMergedOrdersResult {
  mergedOrders: MergedOrder[] | null;
  loading: boolean;
  error: Error | null;
  refreshMergedOrders: () => Promise<void>;
}

/**
 * Hook to fetch and merge orders from both Supabase projects
 * Combines PC project orders (supabaseMain) with Beauty project orders (supabaseSecond)
 * Each order has a 'project' field indicating its source ('pc' or 'beauty')
 */
export function useMergedOrders(): UseMergedOrdersResult {
  const [mergedOrders, setMergedOrders] = useState<MergedOrder[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const refreshMergedOrders = useCallback(async () => {
    console.log('🎣 [useMergedOrders] Starting merge fetch...');

    setLoading(true);
    setError(null);

    try {
      // Fetch PC project orders from supabaseMain
      console.log('🎣 [useMergedOrders] Fetching PC project orders from supabaseMain...');
      const { data: mainData, error: mainError } = await supabaseMain
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (mainError) {
        console.error('❌ [useMergedOrders] Error fetching PC orders:', mainError);
        throw new Error(`Failed to fetch PC orders: ${mainError.message}`);
      }

      const mainOrders = (Array.isArray(mainData) ? mainData : (mainData ? [mainData] : [])) as MergedOrder[];
      console.log('✅ [useMergedOrders] PC orders fetched:', {
        count: mainOrders.length,
        sampleOrder: mainOrders[0] || 'No orders'
      });

      // Mark PC project orders with project = 'pc'
      const mainOrdersWithProject = mainOrders.map(order => ({
        ...order,
        project: 'pc' as const,
        order_id: order.id // Ensure order_id is set
      }));

      // Fetch Beauty project orders from supabaseSecond
      console.log('🎣 [useMergedOrders] Fetching Beauty project orders from supabaseSecond...');
      const { data: secondData, error: secondError } = await getSecondOrders();

      if (secondError) {
        console.error('❌ [useMergedOrders] Error fetching Beauty orders:', secondError);
        throw new Error(`Failed to fetch Beauty project orders: ${secondError.message}`);
      }

      const secondOrders = (Array.isArray(secondData) ? secondData : (secondData ? [secondData] : [])) as SecondProjectOrder[];
      console.log('✅ [useMergedOrders] Beauty orders fetched:', {
        count: secondOrders.length,
        sampleOrder: secondOrders[0] || 'No orders'
      });

      // Mark Beauty project orders with project = 'beauty'
      const secondOrdersWithProject = secondOrders.map(order => ({
        ...order,
        id: order.id,
        order_id: order.id, // Ensure order_id is set
        project: 'beauty' as const
      }));

      // Merge both arrays
      const merged = [...mainOrdersWithProject, ...secondOrdersWithProject] as MergedOrder[];

      console.log('📊 [useMergedOrders] Merged orders summary:', {
        totalCount: merged.length,
        pcCount: mainOrdersWithProject.length,
        beautyCount: secondOrdersWithProject.length,
        distribution: {
          byProject: {
            pc: mainOrdersWithProject.length,
            beauty: secondOrdersWithProject.length
          },
          byStatus: merged.reduce((acc, order) => {
            const status = order.order_status || 'unknown';
            acc[status] = (acc[status] || 0) + 1;
            return acc;
          }, {} as Record<string, number>)
        }
      });

      setMergedOrders(merged);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      console.error('❌ [useMergedOrders] Error merging orders:', error);
      setError(error);
      setMergedOrders(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch orders on mount
  useEffect(() => {
    console.log('🎣 [useMergedOrders] Component mounted, calling refreshMergedOrders');
    refreshMergedOrders();
  }, [refreshMergedOrders]);

  // Log state updates
  useEffect(() => {
    console.log('🎣 [useMergedOrders] State updated:', {
      mergedOrdersCount: mergedOrders?.length || 0,
      loading: loading,
      error: error?.message || null
    });
  }, [mergedOrders, loading, error]);

  return { mergedOrders, loading, error, refreshMergedOrders };
}
