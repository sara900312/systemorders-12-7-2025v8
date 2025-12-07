# Quick Start: Isolated Order Assignment System

## 🚀 What You Have

Complete system to assign orders with **zero cross-project conflicts**:

```
assign-order-beauty/   → Handles ONLY Beauty orders
assign-order-pc/       → Handles ONLY PC orders
```

Each function:
- Uses its own project's database  
- Uses its own SUPABASE_SERVICE_ROLE_KEY
- Cannot access other project's data
- Returns clear error messages

---

## ⚡ 5-Minute Integration

### Step 1: Set Environment Variables

Add to `.env` or via DevServerControl:

```env
VITE_SUPABASE_BEAUTY_URL=https://ykyzviqwscrjjkucorlp.supabase.co
VITE_SUPABASE_BEAUTY_ANON_KEY=eyJhbGci...

VITE_SUPABASE_PC_URL=https://wkzjovhlljeaqzoytpeb.supabase.co
VITE_SUPABASE_PC_ANON_KEY=eyJhbGci...
```

### Step 2: Deploy Functions

```bash
# Deploy to Beauty project
supabase functions deploy assign-order-beauty --project-ref ykyzviqwscrjjkucorlp

# Deploy to PC project
supabase functions deploy assign-order-pc --project-ref wkzjovhlljeaqzoytpeb
```

### Step 3: Use in Component

**Beauty Dashboard:**
```typescript
import { BeautyOrderAssigner } from '@/components/orders/BeautyOrderAssigner';

// Inside your order card component
<BeautyOrderAssigner 
  order={order} 
  stores={beautyStores}
/>
```

**PC Dashboard:**
```typescript
import { PCOrderAssigner } from '@/components/orders/PCOrderAssigner';

// Inside your order card component
<PCOrderAssigner 
  order={order} 
  stores={pcStores}
/>
```

Done! ✅

---

## 📂 Created Files

| File | Purpose |
|------|---------|
| `supabase/functions/assign-order-beauty/index.ts` | Beauty project edge function |
| `supabase/functions/assign-order-beauty/deno.json` | Beauty function config |
| `supabase/functions/assign-order-pc/index.ts` | PC project edge function |
| `supabase/functions/assign-order-pc/deno.json` | PC function config |
| `src/services/projectSpecificAssignmentService.ts` | Frontend service (routing, keys) |
| `src/hooks/useProjectAssignment.ts` | React hook for assignments |
| `src/components/orders/BeautyOrderAssigner.tsx` | Ready-to-use Beauty component |
| `src/components/orders/PCOrderAssigner.tsx` | Ready-to-use PC component |
| `ISOLATED_ORDER_ASSIGNMENT_SETUP.md` | Complete documentation |

---

## 🔍 How It Works

### User clicks "تعيين الطلب" (Assign Order)

```
┌─────────────────────────────────────┐
│  BeautyOrderAssigner Component      │  (User selects store)
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  useProjectAssignment('beauty')     │  (Gets correct API key)
└────────────┬────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────────────────┐
│  projectAssignmentService.assignOrder(...)              │
│                                                           │
│  1. Build URL: .../assign-order-beauty                  │
│  2. Add Authorization header with BEAUTY key            │
│  3. POST request with order_id & store_id               │
└────────────┬─────────────────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────────────────┐
│  Supabase: assign-order-beauty                           │
│                                                           │
│  1. Verify order exists in BEAUTY project               │
│  2. Verify store exists in BEAUTY project               │
│  3. Update orders table (BEAUTY project only)           │
│  4. Return success with store name                       │
└────────────┬─────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  Success Toast                      │
│  "تم تعيين الطلب بنجاح"            │
└─────────────────────────────────────┘
```

---

## 🛡️ Prevents These Errors

### ❌ Before: "Store Not Found"

```
User in Beauty dashboard assigns order to PC store
→ Foreign key error (store not in Beauty project)
→ Unauthorized error
→ Silent failure
```

### ✅ After: Clear Error Messages

```
User tries wrong store
→ Function checks: "Store not in Beauty project"
→ Returns: "المتجر غير موجود"
→ Toast shows error clearly
```

### ✅ Prevents Cross-Project Contamination

```
Beauty function ONLY accesses Beauty tables
PC function ONLY accesses PC tables
→ No Unauthorized errors
→ No Foreign key violations
→ No data leaks between projects
```

---

## 🧪 Test It Now

### Using the Component

```typescript
// AdminBeautyDashboard.tsx
const [orders, setOrders] = useState([]);
const [beautyStores, setBeautyStores] = useState([]);

return (
  <div className="grid gap-4">
    {orders.map(order => (
      <Card key={order.id}>
        <CardContent>
          <div>{order.customer_name}</div>
          <div>{order.total_amount} ر.س</div>
          
          <BeautyOrderAssigner 
            order={order}
            stores={beautyStores}
            onAssignmentSuccess={() => {
              // Refresh orders
              loadOrders();
            }}
          />
        </CardContent>
      </Card>
    ))}
  </div>
);
```

### Using the Hook Directly

```typescript
function MyComponent() {
  const { assignOrder, isAssigning, error } = useProjectAssignment('beauty');

  const handleClick = async () => {
    const result = await assignOrder('order-id', 'store-id');
    
    if (result.success) {
      console.log(`✅ Assigned to ${result.data.store_name}`);
    } else {
      console.log(`❌ Error: ${result.error}`);
    }
  };

  return (
    <div>
      <button onClick={handleClick} disabled={isAssigning}>
        {isAssigning ? 'Assigning...' : 'Assign Order'}
      </button>
      {error && <div className="text-red-500">{error}</div>}
    </div>
  );
}
```

---

## 📊 Comparison: Before vs After

| Aspect | Before | After |
|--------|--------|-------|
| **Cross-Project Issues** | ❌ Yes (Foreign key errors) | ✅ No (Isolated completely) |
| **Error Messages** | ❌ Generic "Failed to fetch" | ✅ Clear Arabic messages |
| **Project Isolation** | ❌ Shared functions | ✅ Separate functions per project |
| **API Keys** | ❌ Mixed/wrong keys | ✅ Correct key per project |
| **Debugging** | ❌ Confusing logs | ✅ [BEAUTY] and [PC] prefixes |
| **Validation** | ❌ Limited | ✅ Complete per-project validation |

---

## ❓ FAQ

### Q: Do I need to change my existing dashboards?

**A:** No, just add the component:
```typescript
<BeautyOrderAssigner order={order} stores={stores} />
```

### Q: What if I want custom styling?

**A:** Copy the component code and modify it. Both components are standalone.

### Q: Can users from Beauty see PC orders?

**A:** No. Each dashboard loads only its project's orders.

### Q: What happens if a store is deleted?

**A:** The function will return "المتجر غير موجود" - proper error message.

### Q: Can I bulk assign orders?

**A:** Yes! Use the `bulkAssignOrders` method:
```typescript
const { bulkAssignOrders } = useProjectAssignment('beauty');
const results = await bulkAssignOrders([
  { order_id: '1', store_id: 'a' },
  { order_id: '2', store_id: 'b' },
]);
```

---

## 🐛 Troubleshooting

### "Failed to fetch"

```
✅ Check: Function deployed?
✅ Check: Correct URL in env?
✅ Check: Correct API key in env?
```

### "Unauthorized"

```
✅ Check: API key for correct project?
✅ Check: Key matches project in env?
```

### "الطلب غير موجود"

```
✅ Check: Order exists in this project?
✅ Check: Order ID matches exactly?
```

### Component doesn't render

```
✅ Check: Component imported correctly?
✅ Check: Props passed (order, stores)?
✅ Check: order.id and stores[].id are valid?
```

---

## 📞 Support

See full documentation: `ISOLATED_ORDER_ASSIGNMENT_SETUP.md`

Key sections:
- **Architecture**: How it all connects
- **API Reference**: Request/response formats
- **Error Handling**: All error codes explained
- **Debugging**: Enable console logs
