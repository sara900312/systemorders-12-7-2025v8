# Isolated Order Assignment System Setup

## Overview

This system creates completely isolated order assignment flows for Beauty and PC projects, preventing cross-project conflicts and ensuring data integrity.

### Key Features

✅ **Project Isolation**: Beauty and PC projects operate independently  
✅ **Dedicated Edge Functions**: Each project has its own assignment function  
✅ **Service Role Keys**: Each function uses only its project's SUPABASE_SERVICE_ROLE_KEY  
✅ **No Cross-Project Access**: Tables are only accessed within their project  
✅ **Error Prevention**: Proper validation prevents Unauthorized/Foreign Key errors  

---

## Architecture

### Edge Functions

#### Beauty Project
- **Function Name**: `assign-order-beauty`
- **URL**: `https://ykyzviqwscrjjkucorlp.supabase.co/functions/v1/assign-order-beauty`
- **Service Role**: Beauty project's SUPABASE_SERVICE_ROLE_KEY
- **Tables**: Only accesses Beauty project's `orders` and `stores` tables

#### PC Project
- **Function Name**: `assign-order-pc`
- **URL**: `https://wkzjovhlljeaqzoytpeb.supabase.co/functions/v1/assign-order-pc`
- **Service Role**: PC project's SUPABASE_SERVICE_ROLE_KEY
- **Tables**: Only accesses PC project's `orders` and `stores` tables

### Frontend Service

**File**: `src/services/projectSpecificAssignmentService.ts`

Handles:
- Routing requests to correct Edge Function based on project
- Using correct API keys per project
- Error handling and logging
- Bulk operations

### React Hooks

**File**: `src/hooks/useProjectAssignment.ts`

Usage:
```typescript
const { assignOrder, isAssigning, error } = useProjectAssignment('beauty');
const result = await assignOrder('order-id', 'store-id');
```

### Components

**Beauty**: `src/components/orders/BeautyOrderAssigner.tsx`  
**PC**: `src/components/orders/PCOrderAssigner.tsx`

---

## Deployment Steps

### 1. Deploy Edge Functions

Deploy the functions to their respective Supabase projects:

```bash
# Navigate to the functions directory
cd code/supabase/functions

# Deploy Beauty function
supabase functions deploy assign-order-beauty --project-ref ykyzviqwscrjjkucorlp

# Deploy PC function
supabase functions deploy assign-order-pc --project-ref wkzjovhlljeaqzoytpeb
```

### 2. Environment Variables

Set in your `.env` file or via DevServerControl:

```
# Beauty Project
VITE_SUPABASE_BEAUTY_URL=https://ykyzviqwscrjjkucorlp.supabase.co
VITE_SUPABASE_BEAUTY_ANON_KEY=your_beauty_anon_key

# PC Project
VITE_SUPABASE_PC_URL=https://wkzjovhlljeaqzoytpeb.supabase.co
VITE_SUPABASE_PC_ANON_KEY=your_pc_anon_key
```

---

## Usage Examples

### Example 1: Basic Order Assignment

```typescript
import { useProjectAssignment } from '@/hooks/useProjectAssignment';

function BeautyDashboard() {
  const { assignOrder, isAssigning } = useProjectAssignment('beauty');

  const handleAssign = async () => {
    const result = await assignOrder('order-123', 'store-456');
    if (result.success) {
      console.log('✅ Order assigned to:', result.data?.store_name);
    }
  };

  return (
    <button onClick={handleAssign} disabled={isAssigning}>
      Assign Order
    </button>
  );
}
```

### Example 2: Using Components

```typescript
import { BeautyOrderAssigner } from '@/components/orders/BeautyOrderAssigner';

function AdminBeautyDashboard() {
  return (
    <div>
      {orders.map(order => (
        <div key={order.id}>
          <BeautyOrderAssigner
            order={order}
            stores={stores}
            onAssignmentSuccess={() => {
              // Refresh orders list
            }}
          />
        </div>
      ))}
    </div>
  );
}
```

### Example 3: Bulk Assignment

```typescript
const { bulkAssignOrders } = useProjectAssignment('pc');

const requests = [
  { order_id: 'order-1', store_id: 'store-1' },
  { order_id: 'order-2', store_id: 'store-2' },
  { order_id: 'order-3', store_id: 'store-3' },
];

const results = await bulkAssignOrders(requests);
console.log(`Assigned: ${results.assigned.length}, Failed: ${results.failed.length}`);
```

---

## API Request/Response

### Request

```json
POST /functions/v1/assign-order-{beauty|pc}

{
  "order_id": "uuid-string",
  "store_id": "uuid-string",
  "admin_id": "optional-uuid"
}
```

### Success Response

```json
{
  "success": true,
  "message": "تم تعيين الطلب بنجاح إلى متجر الجمال",
  "data": {
    "order_id": "uuid-string",
    "store_id": "uuid-string",
    "store_name": "Beauty Store Name",
    "assigned_at": "2024-01-15T10:30:00Z"
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": "الطلب غير موجود: order-123"
}
```

---

## Error Handling

### Common Errors and Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| `الطلب غير موجود` | Order doesn't exist in project | Verify order_id and correct project |
| `المتجر غير موجود` | Store doesn't exist in project | Verify store_id and correct project |
| `المتجر غير نشط` | Store status is not 'active' | Activate store in admin panel |
| `خطأ في الاتصال` | Network/CORS issue | Check function URL and CORS headers |
| `Unauthorized` | Invalid API key | Verify VITE_SUPABASE_*_ANON_KEY |

### Debugging

Enable console logs:
```typescript
// All logs start with [BEAUTY] or [PC] prefix for easy filtering
// 🔵 = request started
// ✅ = success
// ❌ = error
```

---

## Testing

### Manual Test with Curl

```bash
# Beauty Project
curl -X POST https://ykyzviqwscrjjkucorlp.supabase.co/functions/v1/assign-order-beauty \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_BEAUTY_ANON_KEY" \
  -d '{
    "order_id": "your-order-id",
    "store_id": "your-store-id"
  }'

# PC Project
curl -X POST https://wkzjovhlljeaqzoytpeb.supabase.co/functions/v1/assign-order-pc \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_PC_ANON_KEY" \
  -d '{
    "order_id": "your-order-id",
    "store_id": "your-store-id"
  }'
```

---

## Integration with Existing Dashboards

### For AdminBeautyDashboard.tsx

1. Import the component:
```typescript
import { BeautyOrderAssigner } from '@/components/orders/BeautyOrderAssigner';
```

2. Add to order card:
```typescript
<BeautyOrderAssigner 
  order={order} 
  stores={beautyStores}
  onAssignmentSuccess={() => {
    // Refresh orders or update state
  }}
/>
```

### For AdminPCDashboard.tsx

1. Import the component:
```typescript
import { PCOrderAssigner } from '@/components/orders/PCOrderAssigner';
```

2. Add to order card:
```typescript
<PCOrderAssigner 
  order={order} 
  stores={pcStores}
  onAssignmentSuccess={() => {
    // Refresh orders or update state
  }}
/>
```

---

## File Structure

```
code/
├── supabase/functions/
│   ├── assign-order-beauty/
│   │   └── index.ts          # Beauty project edge function
│   └── assign-order-pc/
│       └── index.ts          # PC project edge function
├── src/
│   ├── services/
│   │   └── projectSpecificAssignmentService.ts
│   ├── hooks/
│   │   └── useProjectAssignment.ts
│   └── components/orders/
│       ├── BeautyOrderAssigner.tsx
│       └── PCOrderAssigner.tsx
└── ISOLATED_ORDER_ASSIGNMENT_SETUP.md
```

---

## Security Notes

✅ **Service Role Keys**: Edge functions use SUPABASE_SERVICE_ROLE_KEY (server-side, never exposed)  
✅ **Anonymous Keys**: Frontend uses VITE_SUPABASE_*_ANON_KEY (safe for public use)  
✅ **Project Isolation**: No function can access another project's data  
✅ **Validation**: All inputs are validated before database operations  

---

## Troubleshooting

### Issue: CORS Error

**Solution**: Ensure the Edge Function returns proper CORS headers (already configured in code)

### Issue: "Unauthorized" Error

**Solution**: 
1. Verify correct API key for project in .env
2. Check token hasn't expired
3. Verify function is deployed

### Issue: "Store Not Found"

**Solution**:
1. Verify store exists in correct project
2. Check store_id matches exactly (case-sensitive)
3. Verify store.status === 'active'

### Issue: Order not assigned despite success response

**Solution**:
1. Check order actually belongs to same project
2. Verify no other process is rolling back the transaction
3. Check database logs for constraint violations

---

## Success Checklist

- [ ] Edge functions deployed to both projects
- [ ] Environment variables configured
- [ ] BeautyOrderAssigner component renders correctly
- [ ] PCOrderAssigner component renders correctly
- [ ] Can assign orders from Beauty dashboard
- [ ] Can assign orders from PC dashboard
- [ ] No cross-project conflicts
- [ ] Error messages display correctly
- [ ] Toast notifications work
- [ ] All logs prefixed with [BEAUTY] or [PC]
