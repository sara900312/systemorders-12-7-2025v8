import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface AssignOrderRequest {
  order_id: string;
  store_id: string;
  admin_id?: string;
}

interface AssignOrderResponse {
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

async function assignOrderToStore(
  supabaseClient: any,
  orderId: string,
  storeId: string
): Promise<AssignOrderResponse> {
  try {
    console.log(`🏪 [Beauty] Assigning order ${orderId} to store ${storeId}`);

    // ✅ Step 1: Verify order exists in Beauty project
    const { data: order, error: orderError } = await supabaseClient
      .from('orders')
      .select('id, order_status, customer_name, total_amount')
      .eq('id', orderId)
      .single();

    if (orderError || !order) {
      console.error(`❌ [Beauty] Order not found: ${orderId}`);
      return {
        success: false,
        error: `الطلب غير موجود: ${orderId}`
      };
    }

    // ✅ Step 2: Verify store exists in Beauty project
    const { data: store, error: storeError } = await supabaseClient
      .from('stores')
      .select('id, name, status')
      .eq('id', storeId)
      .single();

    if (storeError || !store) {
      console.error(`❌ [Beauty] Store not found: ${storeId}`);
      return {
        success: false,
        error: `المتجر غير موجود: ${storeId}`
      };
    }

    if (store.status !== 'active') {
      console.error(`❌ [Beauty] Store is not active: ${storeId}`);
      return {
        success: false,
        error: `المتجر غير نشط: ${store.name}`
      };
    }

    // ✅ Step 3: Assign order to store (Beauty project only)
    const { error: assignError } = await supabaseClient
      .from('orders')
      .update({
        assigned_store_id: storeId,
        order_status: 'assigned',
        updated_at: new Date().toISOString()
      })
      .eq('id', orderId);

    if (assignError) {
      console.error(`❌ [Beauty] Failed to assign order:`, assignError);
      return {
        success: false,
        error: `خطأ في التعيين: ${assignError.message}`
      };
    }

    console.log(`✅ [Beauty] Order ${orderId} assigned to store ${store.name}`);

    return {
      success: true,
      message: `تم تعيين الطلب بنجاح إلى متجر ${store.name}`,
      data: {
        order_id: orderId,
        store_id: storeId,
        store_name: store.name,
        assigned_at: new Date().toISOString()
      }
    };

  } catch (error) {
    console.error('❌ [Beauty] Error in assignOrderToStore:', error);
    return {
      success: false,
      error: `خطأ غير متوقع: ${error.message}`
    };
  }
}

serve(async (req) => {
  // ✅ Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // ✅ Use SUPABASE_SERVICE_ROLE_KEY from BEAUTY project environment
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const requestData: AssignOrderRequest = await req.json();
    console.log('📥 [Beauty] Assign order request:', requestData);

    // ✅ Validate request
    if (!requestData.order_id || !requestData.store_id) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'order_id و store_id مطلوبة'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400
        }
      );
    }

    // ✅ Execute assignment
    const result = await assignOrderToStore(
      supabaseClient,
      requestData.order_id,
      requestData.store_id
    );

    return new Response(
      JSON.stringify(result),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: result.success ? 200 : 400
      }
    );

  } catch (error) {
    console.error('❌ [Beauty] Error in assign-order function:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: `خطأ في الخادم: ${error.message}`
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    );
  }
});
