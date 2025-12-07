/**
 * React Hook for Project-Specific Order Assignment
 * 
 * Usage in components:
 * const { assignOrder, isAssigning, error } = useProjectAssignment('beauty');
 * await assignOrder('order-123', 'store-456');
 */

import { useState, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import {
  projectAssignmentService,
  AssignOrderRequest,
  AssignOrderResponse,
  ProjectType,
} from '@/services/projectSpecificAssignmentService';

interface UseProjectAssignmentResult {
  assignOrder: (orderId: string, storeId: string) => Promise<AssignOrderResponse>;
  bulkAssignOrders: (requests: AssignOrderRequest[]) => Promise<any>;
  isAssigning: boolean;
  error: string | null;
  clearError: () => void;
}

export function useProjectAssignment(
  project: ProjectType
): UseProjectAssignmentResult {
  const [isAssigning, setIsAssigning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const assignOrder = useCallback(
    async (orderId: string, storeId: string): Promise<AssignOrderResponse> => {
      setIsAssigning(true);
      setError(null);

      try {
        const result = await projectAssignmentService.assignOrder(project, {
          order_id: orderId,
          store_id: storeId,
        });

        if (result.success) {
          toast({
            title: 'نجح',
            description: result.message || 'تم تعيين الطلب بنجاح',
            variant: 'default',
          });
        } else {
          const errorMsg = result.error || 'فشل التعيين';
          setError(errorMsg);
          toast({
            title: 'خطأ',
            description: errorMsg,
            variant: 'destructive',
          });
        }

        return result;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'خطأ غير معروف';
        setError(errorMsg);
        toast({
          title: 'خطأ',
          description: errorMsg,
          variant: 'destructive',
        });
        return {
          success: false,
          error: errorMsg,
        };
      } finally {
        setIsAssigning(false);
      }
    },
    [project, toast]
  );

  const bulkAssignOrders = useCallback(
    async (requests: AssignOrderRequest[]) => {
      setIsAssigning(true);
      setError(null);

      try {
        const result = await projectAssignmentService.bulkAssignOrders(
          project,
          requests
        );

        if (result.success) {
          toast({
            title: 'نجح',
            description: `تم تعيين ${result.assigned.length} طلب بنجاح`,
            variant: 'default',
          });
        } else if (result.assigned.length > 0) {
          toast({
            title: 'نجح جزئياً',
            description: `تم تعيين ${result.assigned.length} من ${requests.length} طلب`,
            variant: 'default',
          });
        } else {
          const errorMsg = result.failed[0]?.error || 'فشل التعيين';
          setError(errorMsg);
          toast({
            title: 'خطأ',
            description: errorMsg,
            variant: 'destructive',
          });
        }

        return result;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'خطأ غير معروف';
        setError(errorMsg);
        toast({
          title: 'خطأ',
          description: errorMsg,
          variant: 'destructive',
        });
        return {
          success: false,
          assigned: [],
          failed: [],
        };
      } finally {
        setIsAssigning(false);
      }
    },
    [project, toast]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    assignOrder,
    bulkAssignOrders,
    isAssigning,
    error,
    clearError,
  };
}
