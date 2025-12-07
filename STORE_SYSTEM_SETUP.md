# Store Creation System Setup Guide

## Overview

This document provides complete instructions for setting up the two-project store creation system for Beauty and PC projects.

---

## Project Configuration

### Supabase Projects

**PC Project (Main):**
- URL: `https://wkzjovhlljeaqzoytpeb.supabase.co`
- Anon Key: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndrempvdmhsbGplYXF6b3l0cGViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDkwNDY2MjIsImV4cCI6MjA2NDYyMjYyMn0.mx8PnQJaMochaPbjYUmwzlVNIULM05LUDBIM7OFFjZ8`

**Beauty Project (Secondary):**
- URL: `https://ykyzviqwscrjjkucorlp.supabase.co`
- Anon Key: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlreXp2aXF3c2NyamprdWNvcmxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2NzA1NjcsImV4cCI6MjA3OTI0NjU2N30.sXpyumNFfZ_bqqZt28LOQQjDM040y7R-9-jIXy_KIps`

---

## Part 1: Database Schema

Each Supabase project should have the following table structure:

```sql
create table public.stores (
  id uuid not null default gen_random_uuid(),
  name text not null,
  created_at timestamp with time zone default timezone('utc', now()),
  password text not null,
  owner_email text null,
  constraint stores_pkey primary key (id)
);

-- Create unique constraint on store name
alter table public.stores add constraint stores_name_key unique (name);
```

### Execute this SQL in both Supabase projects:

1. Open Supabase Dashboard
2. Go to SQL Editor
3. Create a new query
4. Paste the SQL above
5. Execute

---

## Part 2: Edge Functions Deployment

### Prerequisites

```bash
npm install -g supabase
supabase login
```

### Deploy Beauty Store Function

```bash
# From project root
cd supabase/functions/create-beauty-store
# No need to create deno.json, it uses the parent directory config

# Deploy the function
supabase functions deploy --project-id ykyzviqwscrjjkucorlp
```

**Expected Response:**
```
✓ Function create-beauty-store deployed successfully at:
  https://ykyzviqwscrjjkucorlp.supabase.co/functions/v1/create-beauty-store
```

### Deploy PC Store Function

```bash
cd supabase/functions/create-pc-store

# Deploy the function
supabase functions deploy --project-id wkzjovhlljeaqzoytpeb
```

**Expected Response:**
```
✓ Function create-pc-store deployed successfully at:
  https://wkzjovhlljeaqzoytpeb.supabase.co/functions/v1/create-pc-store
```

---

## Part 3: Environment Variables

Add these environment variables to your frontend build system:

### .env.local (for local development)
```
VITE_SUPABASE_URL=https://wkzjovhlljeaqzoytpeb.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndrempvdmhsbGplYXF6b3l0cGViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDkwNDY2MjIsImV4cCI6MjA2NDYyMjYyMn0.mx8PnQJaMochaPbjYUmwzlVNIULM05LUDBIM7OFFjZ8

VITE_SUPABASE_URL_SECOND=https://ykyzviqwscrjjkucorlp.supabase.co
VITE_SUPABASE_ANON_KEY_SECOND=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlreXp2aXF3c2NyamprdWNvcmxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2NzA1NjcsImV4cCI6MjA3OTI0NjU2N30.sXpyumNFfZ_bqqZt28LOQQjDM040y7R-9-jIXy_KIps

VITE_SUPABASE_BEAUTY_URL=https://ykyzviqwscrjjkucorlp.supabase.co
VITE_SUPABASE_BEAUTY_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlreXp2aXF3c2NyamprdWNvcmxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2NzA1NjcsImV4cCI6MjA3OTI0NjU2N30.sXpyumNFfZ_bqqZt28LOQQjDM040y7R-9-jIXy_KIps
```

### Fly.io or Production Environment Variables

Set the same variables in your deployment platform (Fly.io, Vercel, etc.):

```bash
# For Fly.io
fly secrets set VITE_SUPABASE_URL=https://wkzjovhlljeaqzoytpeb.supabase.co
fly secrets set VITE_SUPABASE_PUBLISHABLE_KEY=...
fly secrets set VITE_SUPABASE_URL_SECOND=https://ykyzviqwscrjjkucorlp.supabase.co
fly secrets set VITE_SUPABASE_ANON_KEY_SECOND=...
fly secrets set VITE_SUPABASE_BEAUTY_URL=https://ykyzviqwscrjjkucorlp.supabase.co
fly secrets set VITE_SUPABASE_BEAUTY_ANON_KEY=...
```

---

## Part 4: Frontend Routes

The following routes have been added to the application:

### Store Creation Pages

- **Beauty Store Creation:** `/admin/beauty/create-store`
  - Accessible from: Beauty Admin Dashboard > "إنشاء متجر" button
  - Uses: Beauty project's `create-beauty-store` edge function

- **PC Store Creation:** `/admin/pc/create-store`
  - Accessible from: PC Admin Dashboard > "إنشاء متجر" button
  - Uses: PC project's `create-pc-store` edge function

### Store Login

- **Store Project Selector:** `/store-project-selector`
  - Select between Beauty or PC project
  
- **Store Login:** `/store-login?project=beauty` or `/store-login?project=pc`
  - Uses stored credentials (name + password)
  - No hashing, direct comparison
  
---

## Part 5: Frontend Components

### New Files Created

```
code/
  supabase/functions/
    create-beauty-store/
      index.ts          (Edge function for Beauty)
    create-pc-store/
      index.ts          (Edge function for PC)
  
  src/
    pages/
      admin/
        beauty/
          create-store.tsx    (Beauty store creation page)
        pc/
          create-store.tsx    (PC store creation page)
    
    services/
      storeService.ts        (Store management service)
    
    hooks/
      useStores.ts          (Custom hook for fetching stores)
```

### Updated Files

```
code/src/
  App.tsx                     (Added routes)
  pages/
    AdminBeautyDashboard.tsx  (Added "Create Store" button)
    AdminPCDashboard.tsx      (Added "Create Store" button)
    StoreLoginPage.tsx        (No changes needed - already working)
```

---

## Part 6: How the System Works

### Store Creation Flow

1. **Admin clicks "إنشاء متجر" button** in the admin dashboard
2. **Form appears** with fields:
   - Store Name (required, must be unique)
   - Password (required, min 4 characters)
   - Confirm Password (must match)
3. **Form validation** on frontend
4. **POST request** sent to edge function:
   - Beauty: `https://ykyzviqwscrjjkucorlp.supabase.co/functions/v1/create-beauty-store`
   - PC: `https://wkzjovhlljeaqzoytpeb.supabase.co/functions/v1/create-pc-store`
5. **Edge function validates:**
   - Name not empty
   - Password not empty
   - Store name is unique
   - Inserts into correct project's stores table
6. **Success response** returns store ID
7. **Toast notification** shows store creation success
8. **Redirect** to admin dashboard after 1.5 seconds

### Store Login Flow

1. **User selects project** (Beauty or PC)
2. **User enters credentials:**
   - Store Name
   - Password
3. **Query stores table** using project-specific Supabase client
4. **Password comparison** (no hashing)
5. **On success:**
   - Store data saved to localStorage
   - Redirect to store dashboard
6. **On failure:**
   - Error toast shown
   - User stays on login page

### Store Assignment

- Each admin dashboard fetches stores from only its project
- OrderCard receives stores as prop
- When assigning, only that project's stores are available
- No cross-project store assignment possible

---

## Part 7: Edge Function Endpoints

### Create Beauty Store
**Endpoint:** `POST https://ykyzviqwscrjjkucorlp.supabase.co/functions/v1/create-beauty-store`

**Request:**
```json
{
  "name": "متجر الجمال الأول",
  "password": "password123",
  "owner_email": null
}
```

**Success Response (200):**
```json
{
  "success": true,
  "store_id": "uuid-here",
  "message": "Store created successfully"
}
```

**Error Response (400/500):**
```json
{
  "success": false,
  "error": "A store with this name already exists"
}
```

### Create PC Store
**Endpoint:** `POST https://wkzjovhlljeaqzoytpeb.supabase.co/functions/v1/create-pc-store`

**Same request/response format as Beauty**

---

## Part 8: Testing

### Test Store Creation (Beauty)

1. Navigate to: http://localhost:5173/admin/beauty/create-store
2. Fill form:
   - Store Name: "Test Beauty Store"
   - Password: "test1234"
   - Confirm: "test1234"
3. Click "إنشاء المتجر"
4. Should see success toast with store ID
5. Check Supabase dashboard → stores table to verify

### Test Store Login

1. Navigate to: http://localhost:5173/store-project-selector
2. Select "Beauty" or "PC"
3. Enter credentials from newly created store
4. Should login successfully

### Test Admin Dashboard Store Fetching

1. Login to admin dashboard (Beauty or PC)
2. Stores should load automatically
3. Stores should be from correct project only
4. Can assign orders to stores

---

## Part 9: Troubleshooting

### Edge Function Not Found (404)

**Problem:** Getting 404 when calling edge function

**Solution:**
- Verify edge function is deployed
- Check project ID in deployment command
- Ensure function names match exactly
- Check Supabase dashboard → Edge Functions → Deployment logs

### Store Name Already Exists

**Problem:** Error "A store with this name already exists"

**Solution:**
- Name must be unique in that project
- Check the stores table for duplicate names
- Use a different store name

### Password Not Matching on Login

**Problem:** Login fails with correct credentials

**Solution:**
- Password is case-sensitive
- Password is plain text (no hashing)
- Check for extra spaces in password

### Cross-Project Store Mix-up

**Problem:** Beauty stores appearing in PC dashboard

**Solution:**
- Verify each client is using correct Supabase project
- Check environment variables
- Verify fetchStores() uses correct client
- Review AdminBeautyDashboard vs AdminPCDashboard imports

---

## Part 10: Security Notes

⚠️ **Important Security Considerations:**

1. **Passwords are stored in plain text** - This is intentional per requirements
2. **No email validation** - owner_email is optional
3. **No authentication system** - Simple name + password login
4. **CORS enabled** - Edge functions allow all origins
5. **No rate limiting** - Consider adding in production
6. **Production deployment** - Use proper secrets management (never commit keys)

---

## Support & Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Edge Functions Guide](https://supabase.com/docs/guides/functions)
- [React Router Documentation](https://reactrouter.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

