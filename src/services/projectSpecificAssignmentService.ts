/**
 * Project-Specific Order Assignment Service
 * 
 * Handles order assignments for Beauty and PC projects separately.
 * Each project calls its own dedicated Edge Function:
 * - Beauty: https://ykyzviqwscrjjkucorlp.supabase.co/functions/v1/assign-order-beauty
 * - PC: https://wkzjovhlljeaqzoytpeb.supabase.co/functions/v1/assign-order-pc
 */

export interface AssignOrderRequest {
  order_id: string;
  store_id: string;
  admin_id?: string;
}

export interface AssignOrderResponse {
  success: boolean;
  message?: string;
  error?: string;
  data?: {
    order_id: string;
    store_id: string;
    store_name: string;
    assigned_at: string;
  };
}

export type ProjectType = 'beauty' | 'pc';

class ProjectSpecificAssignmentService {
  /**
   * Get the correct Edge Function URL based on project
   */
  private getEdgeFunctionUrl(project: ProjectType): string {
    const baseUrls = {
      beauty: 'https://ykyzviqwscrjjkucorlp.supabase.co/functions/v1/assign-order-beauty',
      pc: 'https://wkzjovhlljeaqzoytpeb.supabase.co/functions/v1/assign-order-pc',
    };

    return baseUrls[project];
  }

  /**
   * Get the correct API key based on project
   */
  private getApiKey(project: ProjectType): string {
    const envVars = {
      beauty: import.meta.env.VITE_SUPABASE_BEAUTY_ANON_KEY,
      pc: import.meta.env.VITE_SUPABASE_PC_ANON_KEY,
    };

    // Fallback to hardcoded keys if env vars not set (for development)
    const fallbacks = {
      beauty: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlreXp2aXF3c2NyamprdWNvcmxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2NzA1NjcsImV4cCI6MjA3OTI0NjU2N30.sXpyumNFfZ_bqqZt28LOQQjDM040y7R-9-jIXy_KIps',
      pc: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndrempvdmhsbGplYXF6b3l0cGViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDkwNDY2MjIsImV4cCI6MjA2NDYyMjYyMn0.mx8PnQJaMochaPbjYUmwzlVNIULM05LUDBIM7OFFjZ8',
    };

    return envVars[project] || fallbacks[project];
  }

  /**
   * Assign a single order to a store in the specified project
   */
  async assignOrder(
    project: ProjectType,
    request: AssignOrderRequest
  ): Promise<AssignOrderResponse> {
    const url = this.getEdgeFunctionUrl(project);
    const apiKey = this.getApiKey(project);

    console.log(`🔵 [${project.toUpperCase()}] Assigning order:`, request);

    try {
      const response = await fetch(url, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify(request),
      });

      const data: AssignOrderResponse = await response.json();

      if (!response.ok) {
        console.error(`❌ [${project.toUpperCase()}] Assignment failed:`, data);
        return {
          success: false,
          error: data.error || `فشل التعيين: ${response.statusText}`,
        };
      }

      console.log(`✅ [${project.toUpperCase()}] Order assigned successfully:`, data);
      return data;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'خطأ غير معروف';
      console.error(`❌ [${project.toUpperCase()}] Fetch error:`, errorMessage);
      return {
        success: false,
        error: `خطأ في الاتصال: ${errorMessage}`,
      };
    }
  }

  /**
   * Bulk assign multiple orders to their respective stores
   */
  async bulkAssignOrders(
    project: ProjectType,
    requests: AssignOrderRequest[]
  ): Promise<{
    success: boolean;
    assigned: AssignOrderResponse[];
    failed: { request: AssignOrderRequest; error: string }[];
  }> {
    console.log(`🔵 [${project.toUpperCase()}] Bulk assigning ${requests.length} orders...`);

    const assigned: AssignOrderResponse[] = [];
    const failed: { request: AssignOrderRequest; error: string }[] = [];

    for (const request of requests) {
      const result = await this.assignOrder(project, request);

      if (result.success) {
        assigned.push(result);
      } else {
        failed.push({
          request,
          error: result.error || 'فشل غير معروف',
        });
      }
    }

    const allSuccess = failed.length === 0;
    console.log(`📊 [${project.toUpperCase()}] Bulk assignment results:`, {
      total: requests.length,
      assigned: assigned.length,
      failed: failed.length,
    });

    return {
      success: allSuccess,
      assigned,
      failed,
    };
  }
}

// ✅ Singleton instance
export const projectAssignmentService = new ProjectSpecificAssignmentService();
