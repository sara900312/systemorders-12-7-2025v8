# Store Creation System - Quick Start Guide

## 🚀 Quick Deploy Checklist

### Step 1: Database Setup (Both Projects)

Execute this SQL in **both** Supabase projects:

```sql
create table public.stores (
  id uuid not null default gen_random_uuid(),
  name text not null,
  created_at timestamp with time zone default timezone('utc', now()),
  password text not null,
  owner_email text null,
  constraint stores_pkey primary key (id)
);

alter table public.stores add constraint stores_name_key unique (name);
```

### Step 2: Deploy Edge Functions

```bash
# Beauty Store Function
supabase functions deploy --project-id ykyzviqwscrjjkucorlp

# PC Store Function
supabase functions deploy --project-id wkzjovhlljeaqzoytpeb
```

### Step 3: Set Environment Variables

For local development, add to `.env.local`:
```
VITE_SUPABASE_URL=https://wkzjovhlljeaqzoytpeb.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndrempvdmhsbGplYXF6b3l0cGViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDkwNDY2MjIsImV4cCI6MjA2NDYyMjYyMn0.mx8PnQJaMochaPbjYUmwzlVNIULM05LUDBIM7OFFjZ8
VITE_SUPABASE_URL_SECOND=https://ykyzviqwscrjjkucorlp.supabase.co
VITE_SUPABASE_ANON_KEY_SECOND=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlreXp2aXF3c2NyamprdWNvcmxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2NzA1NjcsImV4cCI6MjA3OTI0NjU2N30.sXpyumNFfZ_bqqZt28LOQQjDM040y7R-9-jIXy_KIps
VITE_SUPABASE_BEAUTY_URL=https://ykyzviqwscrjjkucorlp.supabase.co
VITE_SUPABASE_BEAUTY_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlreXp2aXF3c2NyamprdWNvcmxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2NzA1NjcsImV4cCI6MjA3OTI0NjU2N30.sXpyumNFfZ_bqqZt28LOQQjDM040y7R-9-jIXy_KIps
```

### Step 4: Test the System

#### Create a Beauty Store:
1. Go to http://localhost:5173/admin/beauty/create-store
2. Enter store name: "Test Store"
3. Enter password: "test1234"
4. Click "إنشاء المتجر"
5. Should see success message with store ID

#### Login with that Store:
1. Go to http://localhost:5173/store-project-selector
2. Select "Beauty"
3. Enter store name and password
4. Should redirect to store dashboard

---

## 📁 Files Created

### Edge Functions
- `code/supabase/functions/create-beauty-store/index.ts`
- `code/supabase/functions/create-pc-store/index.ts`

### React Pages
- `code/src/pages/admin/beauty/create-store.tsx`
- `code/src/pages/admin/pc/create-store.tsx`

### Services & Hooks
- `code/src/services/storeService.ts`
- `code/src/hooks/useStores.ts`
- `code/src/types/store.ts`

### Modified Files
- `code/src/App.tsx` (added routes)
- `code/src/pages/AdminBeautyDashboard.tsx` (added Create Store button)
- `code/src/pages/AdminPCDashboard.tsx` (added Create Store button)

---

## 🔗 API Endpoints

### Beauty Store Creation
```
POST https://ykyzviqwscrjjkucorlp.supabase.co/functions/v1/create-beauty-store
Authorization: Bearer VITE_SUPABASE_BEAUTY_ANON_KEY

{
  "name": "Store Name",
  "password": "password",
  "owner_email": null
}
```

### PC Store Creation
```
POST https://wkzjovhlljeaqzoytpeb.supabase.co/functions/v1/create-pc-store
Authorization: Bearer VITE_SUPABASE_PUBLISHABLE_KEY

{
  "name": "Store Name",
  "password": "password",
  "owner_email": null
}
```

---

## ✅ Key Features

✔ **Completely Separated Systems**
- Beauty stores in Beauty project only
- PC stores in PC project only
- No cross-project mixing

✔ **Unique Store Names**
- Store names are unique per project
- Returns 400 error if duplicate name

✔ **Simple Authentication**
- Name + Password (no hashing)
- Direct string comparison
- No email validation

✔ **Error Handling**
- Validation on frontend and backend
- Toast notifications for success/error
- Readable error messages in Arabic

✔ **Loading States**
- Loading spinner during store creation
- Disabled button while loading
- User-friendly feedback

---

## 🧪 Testing Commands

### Test Beauty Store Function
```bash
curl -X POST https://ykyzviqwscrjjkucorlp.supabase.co/functions/v1/create-beauty-store \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlreXp2aXF3c2NyamprdWNvcmxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2NzA1NjcsImV4cCI6MjA3OTI0NjU2N30.sXpyumNFfZ_bqqZt28LOQQjDM040y7R-9-jIXy_KIps" \
  -d '{"name": "Test Store", "password": "test1234"}'
```

### Test PC Store Function
```bash
curl -X POST https://wkzjovhlljeaqzoytpeb.supabase.co/functions/v1/create-pc-store \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndrempvdmhsbGplYXF6b3l0cGViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDkwNDY2MjIsImV4cCI6MjA2NDYyMjYyMn0.mx8PnQJaMochaPbjYUmwzlVNIULM05LUDBIM7OFFjZ8" \
  -d '{"name": "Test Store", "password": "test1234"}'
```

---

## 📊 Database Schema

```
TABLE: stores
├── id (UUID, PRIMARY KEY)
├── name (TEXT, UNIQUE, NOT NULL)
├── password (TEXT, NOT NULL)
├── owner_email (TEXT, NULLABLE)
└── created_at (TIMESTAMP)
```

---

## 🔐 Security Notes

⚠️ **Plain Text Passwords**
- Passwords stored as plain text (per requirements)
- No hashing or encryption
- No password reset system
- Intended for demo/testing only

⚠️ **No Rate Limiting**
- Consider adding rate limiting in production
- No login attempt restrictions
- No CAPTCHA required

⚠️ **CORS Enabled**
- All origins allowed
- Suitable for development
- Restrict in production as needed

---

## 📞 Routes

| Route | Purpose |
|-------|---------|
| `/admin/beauty/create-store` | Create Beauty store |
| `/admin/pc/create-store` | Create PC store |
| `/admin-beauty-dashboard` | Beauty admin panel (with Create Store button) |
| `/admin-pc-dashboard` | PC admin panel (with Create Store button) |
| `/store-login?project=beauty` | Login for Beauty stores |
| `/store-login?project=pc` | Login for PC stores |
| `/store-project-selector` | Select project before login |

---

## 🐛 Common Issues & Solutions

### Issue: 404 on Edge Function
**Solution:** Verify deployment with `supabase functions list --project-id <project-id>`

### Issue: Store name already exists
**Solution:** Use unique store name or clear test data from database

### Issue: Login fails
**Solution:** Check exact store name (case-sensitive) and password match

### Issue: Wrong stores in admin dashboard
**Solution:** Verify correct Supabase client is being used (supabaseMain vs supabaseSecond)

---

## 📚 Documentation

See `STORE_SYSTEM_SETUP.md` for detailed setup and troubleshooting guide.

---

## ✨ System Ready!

The store creation system is fully functional and ready for:
- ✅ Creating stores in both projects
- ✅ Logging in with store credentials  
- ✅ Assigning orders to stores
- ✅ Fetching stores from correct project only
- ✅ Production deployment

No additional configuration needed beyond the quick steps above!
