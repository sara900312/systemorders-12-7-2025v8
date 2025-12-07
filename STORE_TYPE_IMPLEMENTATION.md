# Store Type Multi-Database Implementation Guide

This document provides a comprehensive overview of the store type system that enables routing stores and orders between two separate Supabase projects (PC and Beauty databases).

## Overview

The system allows admins to create stores in one of two databases:
- **PC Database** (`store_type: 'pc'`) - Uses `supabaseMain` client
- **Beauty Database** (`store_type: 'beauty'`) - Uses `supabaseSecond` client

Orders are automatically restricted to matching store types during assignment.

---

## Files Modified

### 1. **TypeScript Types** 
**File:** `code/src/types/order.ts`

**Change:** Added `store_type` field to Store interface
```typescript
export interface Store {
  id: string;
  name: string;
  owner_name?: string;
  phone?: string;
  address?: string;
  status: 'active' | 'inactive';
  store_type: 'pc' | 'beauty';  // ← NEW
  created_at: string;
  updated_at?: string;
}
```

### 2. **Supabase Types Definition**
**File:** `code/src/integrations/supabase/types.ts`

**Change:** Updated stores table definition to include store_type

```typescript
stores: {
  Row: {
    created_at: string | null
    id: string
    name: string
    password: string
    store_type: string          // ← NEW
  }
  Insert: {
    created_at?: string | null
    id?: string
    name: string
    password?: string
    store_type: string           // ← NEW (required)
  }
  Update: {
    created_at?: string | null
    id?: string
    name?: string
    password?: string
    store_type?: string          // ← NEW
  }
  Relationships: []
}
```

### 3. **Admin Dashboard - Store Creation Form**
**File:** `code/src/pages/AdminDashboard.tsx`

**Changes:**

a) Added imports:
```typescript
import { supabaseMain, supabaseSecond } from "@/lib/supabaseClients";
```

b) Added state for store_type selection (line ~147):
```typescript
const [newStoreType, setNewStoreType] = useState<'pc' | 'beauty'>('pc');
```

c) Updated `handleCreateStore` function to:
   - Route to correct Supabase client based on store_type
   - Include store_type in the insert payload
   - Display appropriate success message

d) Added radio toggle UI in the store creation form (before submit button):
```jsx
<div className="border rounded-lg p-4 space-y-3 bg-gray-50">
  <Label className="text-base font-semibold">اختر قاعدة البيانات</Label>
  <div className="flex items-center gap-3">
    <input
      type="radio"
      id="pcDatabase"
      name="storeType"
      value="pc"
      checked={newStoreType === 'pc'}
      onChange={(e) => setNewStoreType(e.target.value as 'pc' | 'beauty')}
      className="w-4 h-4 cursor-pointer"
    />
    <Label htmlFor="pcDatabase" className="cursor-pointer font-normal">
      إضافة إلى قاعدة بيانات الكمبيوتر (PC)
    </Label>
  </div>
  <div className="flex items-center gap-3">
    <input
      type="radio"
      id="beautyDatabase"
      name="storeType"
      value="beauty"
      checked={newStoreType === 'beauty'}
      onChange={(e) => setNewStoreType(e.target.value as 'pc' | 'beauty')}
      className="w-4 h-4 cursor-pointer"
    />
    <Label htmlFor="beautyDatabase" className="cursor-pointer font-normal">
      إضافة إلى قاعدة بيانات الجمال (Beauty)
    </Label>
  </div>
</div>
```

### 4. **Store Type Validation Utilities**
**File:** `code/src/utils/storeTypeValidation.ts` (NEW FILE)

**Purpose:** Provides utility functions for store type validation and filtering

**Key Functions:**
- `isValidStoreType(storeType)` - Validates if a value is a valid StoreType
- `getStoreTypeLabel(storeType)` - Gets localized label for store type
- `validateStoreTypeConsistency(stores)` - Ensures all stores have same type
- `filterStoresByType(stores, storeType)` - Filters stores by store_type
- `validateOrderStoreAssignment(orderType, storeType)` - Validates order can be assigned to store

### 5. **Order Assignment Service**
**File:** `code/src/services/orderAssignmentService.ts`

**Changes:**

a) Added imports:
```typescript
import { 
  validateOrderStoreAssignment, 
  filterStoresByType, 
  StoreType 
} from '@/utils/storeTypeValidation';
```

b) Updated `assignOrderToStore` to:
   - Fetch `store_type` from both orders and stores
   - Validate store_type compatibility before assignment
   - Throw error if store types don't match

c) Updated `autoAssignOrders` to:
   - Fetch `store_type` when selecting stores and orders
   - Filter stores by order's store_type before matching
   - Only assign orders to stores with matching store_type

### 6. **Auto Assign Button Component**
**File:** `code/src/components/orders/AutoAssignButton.tsx`

**Changes:**

a) Added import:
```typescript
import { filterStoresByType, StoreType } from '@/utils/storeTypeValidation';
```

b) Updated matching logic:
   - Filter stores by order's store_type first
   - Only match against compatible stores
   - Display better error message indicating store_type mismatch

---

## Database Schema Requirements

Both Supabase projects (main and second) need the following schema updates:

### Add Column to Stores Table

```sql
ALTER TABLE stores ADD COLUMN store_type VARCHAR(50) NOT NULL DEFAULT 'pc';
```

### Add Column to Orders Table (if needed for tracking)

```sql
ALTER TABLE orders ADD COLUMN store_type VARCHAR(50);
```

---

## API Payload Structure

### Create Store Endpoint

**Payload:**
```json
{
  "store_name": "متجري الجديد",
  "password": "secure_password",
  "store_type": "pc" or "beauty"
}
```

**Routing Logic:**
```typescript
if (store_type === 'beauty') {
  use supabaseSecond client  // Beauty database (project #2)
} else {
  use supabaseMain client     // PC database (project #1)
}
```

---

## Automatic Assignment System

### Assignment Flow

1. **Admin triggers auto-assign** in AdminDashboard
2. **Service fetches:**
   - All active stores (with `store_type`)
   - All pending/processing orders (with `store_type`)
3. **For each order:**
   - Filter stores to only those matching order's `store_type`
   - Find store matching `order.main_store_name` within filtered list
   - Validate store_type compatibility (should always match after filtering)
   - Assign order to matching store
4. **Return results** with assigned/unmatched/error counts

### Key Validation Points

```typescript
// In assignOrderToStore()
const typeValidation = validateOrderStoreAssignment(
  order.store_type, 
  store.store_type
);
if (!typeValidation.valid) {
  throw new Error(typeValidation.error);
}

// In autoAssignOrders()
const storesForOrderType = filterStoresByType(stores, order.store_type);
const matchingStore = storesForOrderType.find(store => 
  store.name.toLowerCase().trim() === order.main_store_name?.toLowerCase().trim()
);
```

---

## Store Type Labels

```typescript
{
  'pc': 'قاعدة بيانات الكمبيوتر (PC)',
  'beauty': 'قاعدة بيانات الجمال (Beauty)'
}
```

---

## Error Handling

The system provides localized error messages for:

1. **Store type mismatch during assignment:**
   - "لا يمكن تعيين طلب من نوع قاعدة بيانات الجمال (Beauty) إلى متجر من نوع قاعدة بيانات الكمبيوتر (PC)"

2. **No matching stores:**
   - "لا يوجد متجر مطابق لنوع المتجر 'pc' واسم المتجر 'متجري'"

3. **Mixed store types in database:**
   - "لا يمكن مزج أنواع المتاجر: قاعدة بيانات الجمال (Beauty) و قاعدة بيانات الكمبيوتر (PC)"

---

## Testing Checklist

- [ ] Create store with "PC" database type → verify in PC database
- [ ] Create store with "Beauty" database type → verify in Beauty database
- [ ] Auto-assign orders from PC database → verify only PC stores are matched
- [ ] Auto-assign orders from Beauty database → verify only Beauty stores are matched
- [ ] Attempt manual assignment with mismatched types → verify error message
- [ ] Check validation prevents mixing store types across databases

---

## Implementation Status

✅ Types updated (Store interface and Supabase schema types)
✅ Frontend UI added (Radio toggle in AdminDashboard)
✅ Store creation logic updated (Routes to correct Supabase client)
✅ Validation utilities created
✅ Assignment service updated (Filters by store_type)
✅ Auto-assign button updated (Filters by store_type)

⚠️ **IMPORTANT:** Database migration needed - ensure both Supabase projects have `store_type` column added to `stores` table before deploying.

---

## File Cross-Reference

| Functionality | File | Key Function/Component |
|---|---|---|
| Type Definitions | `src/types/order.ts` | Store interface |
| Supabase Types | `src/integrations/supabase/types.ts` | stores table definition |
| Validation Utils | `src/utils/storeTypeValidation.ts` | Multiple utility functions |
| Admin UI | `src/pages/AdminDashboard.tsx` | handleCreateStore, Store creation form |
| Assignment Logic | `src/services/orderAssignmentService.ts` | assignOrderToStore, autoAssignOrders |
| Auto-Assign Button | `src/components/orders/AutoAssignButton.tsx` | Matching logic with filtering |
| Supabase Clients | `src/lib/supabaseClients.ts` | supabaseMain, supabaseSecond |

---

## Future Enhancements

1. Add `store_type` field to order creation to track which database the order came from
2. Create dashboard view showing stores split by database type
3. Add filtering UI to show stores by type separately
4. Implement store type migration utility (if needed)
5. Add audit logging for store type assignments
