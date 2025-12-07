import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.42.0';

// CORS headers for browser requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, apikey',
  'Access-Control-Max-Age': '86400',
  'Content-Type': 'application/json'
};

interface CreateStoreRequest {
  name?: string;
  password?: string;
  owner_email?: string;
}

interface CreateStoreResponse {
  success: boolean;
  store_id?: string;
  message?: string;
  error?: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: corsHeaders
    });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({
      success: false,
      error: 'Method not allowed. Use POST.'
    } as CreateStoreResponse), {
      status: 405,
      headers: corsHeaders
    });
  }

  try {
    // Initialize Supabase client for Beauty project
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!supabaseUrl || !serviceRoleKey) {
      console.error('❌ Missing Supabase configuration');
      return new Response(JSON.stringify({
        success: false,
        error: 'Server configuration error'
      } as CreateStoreResponse), {
        status: 500,
        headers: corsHeaders
      });
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false }
    });

    // Parse request body
    const body: CreateStoreRequest = await req.json();
    const { name, password, owner_email } = body;

    console.log('🔵 Create Beauty Store Request:', {
      name,
      hasPassword: !!password,
      owner_email,
      timestamp: new Date().toISOString()
    });

    // Validation: name is required
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Store name is required and must be a non-empty string'
      } as CreateStoreResponse), {
        status: 400,
        headers: corsHeaders
      });
    }

    // Validation: password is required
    if (!password || typeof password !== 'string' || password.trim().length === 0) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Password is required and must be a non-empty string'
      } as CreateStoreResponse), {
        status: 400,
        headers: corsHeaders
      });
    }

    const trimmedName = name.trim();
    const trimmedPassword = password.trim();

    // Check if store with the same name already exists
    const { data: existingStores, error: queryError } = await supabase
      .from('stores')
      .select('id, name')
      .eq('name', trimmedName);

    if (queryError) {
      console.error('❌ Error checking existing stores:', queryError);
      return new Response(JSON.stringify({
        success: false,
        error: 'Database error while checking store name'
      } as CreateStoreResponse), {
        status: 500,
        headers: corsHeaders
      });
    }

    if (existingStores && existingStores.length > 0) {
      return new Response(JSON.stringify({
        success: false,
        error: 'A store with this name already exists'
      } as CreateStoreResponse), {
        status: 400,
        headers: corsHeaders
      });
    }

    // Insert new store into Beauty project's stores table
    const { data: newStore, error: insertError } = await supabase
      .from('stores')
      .insert({
        name: trimmedName,
        password: trimmedPassword,
        owner_email: owner_email && owner_email.trim() ? owner_email.trim() : null,
        created_at: new Date().toISOString()
      })
      .select('id, name, created_at')
      .single();

    if (insertError) {
      console.error('❌ Error creating store:', insertError);
      return new Response(JSON.stringify({
        success: false,
        error: 'Failed to create store in database'
      } as CreateStoreResponse), {
        status: 500,
        headers: corsHeaders
      });
    }

    console.log('✅ Beauty store created successfully:', {
      store_id: newStore.id,
      name: newStore.name,
      created_at: newStore.created_at
    });

    return new Response(JSON.stringify({
      success: true,
      store_id: newStore.id,
      message: 'Store created successfully'
    } as CreateStoreResponse), {
      status: 200,
      headers: corsHeaders
    });

  } catch (error) {
    console.error('❌ Create Beauty Store edge function error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error'
    } as CreateStoreResponse), {
      status: 500,
      headers: corsHeaders
    });
  }
});
