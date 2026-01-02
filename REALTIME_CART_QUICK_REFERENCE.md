# Quick Reference: Real-Time Cart

## What Changed?

### Before (Old System)
```
User clicks "Add" 
  → Show loading spinner
  → Wait for backend (200-500ms)
  → Get response
  → Update Redux
  → Hide spinner
  → Show cart updated
```
**Result**: Slow, requires backend, no offline support

### After (New System)
```
User clicks "Add" 
  → Update Redux INSTANTLY
  → Save to AsyncStorage INSTANTLY
  → Show success message
  → Backend syncs in background (invisible)
```
**Result**: Lightning fast, works offline, smooth UX

---

## Usage in Your Components

### Adding Item to Cart
```tsx
import { addItemLocal } from '@/store/cartSlice';
import { useDispatch } from 'react-redux';

const dispatch = useDispatch();

// When user clicks "Add to Cart"
dispatch(addItemLocal({
  id: `${product.id}-${Date.now()}`,
  cart_id: '',
  product_id: product.id,
  quantity: 1,
  product: {
    id: product.id,
    name: product.name,
    description: product.description,
    price_idr: product.price_idr,
    type: product.type,
    venue_id: product.venue_id,
  },
}));
```

### Removing Item
```tsx
import { removeItemLocal } from '@/store/cartSlice';

dispatch(removeItemLocal(productId));
```

### Updating Quantity
```tsx
import { updateItemLocal } from '@/store/cartSlice';

dispatch(updateItemLocal({
  productId: product.id,
  quantity: newQty,
}));
```

---

## Redux Selectors

```tsx
import { useAppSelector } from '@/store';

const CartScreen = () => {
  const { cart, itemCount, loading, syncing } = useAppSelector(state => state.cart);
  
  return (
    <View>
      <Text>Items: {itemCount}</Text>
      {syncing && <Text>Syncing with server...</Text>}
      {loading && <Text>Loading...</Text>}
      
      {cart?.items.map(item => (
        <View key={item.id}>
          <Text>{item.product?.name} x {item.quantity}</Text>
          <Text>Rp {item.product?.price_idr}</Text>
        </View>
      ))}
    </View>
  );
};
```

---

## Store Structure

```typescript
state.cart = {
  cart: {
    id: string,
    user_id: string,
    items: CartItem[],  // All items in cart
    total_amount?: number,
  },
  loading: boolean,      // Backend operation in progress
  error: string | null,  // Error message if any
  itemCount: number,     // Total items count
  syncing: boolean,      // Syncing with backend?
}
```

---

## Key Methods in cartApi

```typescript
// Local operations (instant)
await cartApi.getLocalCart()              // Get local cart
await cartApi.saveLocalCart(cart)         // Save locally
await cartApi.addLocalItem(item)          // Add locally
await cartApi.removeLocalItem(productId)  // Remove locally
await cartApi.updateLocalItem(id, qty)    // Update locally
await cartApi.clearLocalCart()            // Clear all

// Backend operations (background)
await cartApi.addToCart({product_id, quantity})
await cartApi.removeFromCart(cartItemId)
await cartApi.updateCartItem(cartItemId, {quantity})
await cartApi.checkout()
```

---

## Actions Available

```typescript
// INSTANT LOCAL ACTIONS
dispatch(addItemLocal(item))              // Add instantly
dispatch(removeItemLocal(productId))      // Remove instantly
dispatch(updateItemLocal({id, qty}))      // Update instantly
dispatch(loadLocalCart(cart))             // Load saved cart
dispatch(clearCart())                     // Clear all

// ASYNC BACKEND ACTIONS
dispatch(addToCart({product_id, qty}))    // Backend add
dispatch(removeFromCart(cartItemId))      // Backend remove
dispatch(updateCartItem({id, request}))   // Backend update
dispatch(checkout())                      // Checkout
dispatch(syncCartToBackend())             // Manual sync
```

---

## Error Handling

```tsx
import { useAppSelector } from '@/store';

const { error, syncing } = useAppSelector(state => state.cart);

if (error) {
  Alert.alert('Error', error);
}

if (syncing) {
  // Show subtle indicator - not blocking
  <Text>Syncing...</Text>
}
```

---

## Offline Mode

```tsx
// All these work offline
dispatch(addItemLocal(item))
dispatch(removeItemLocal(id))
dispatch(updateItemLocal({id, qty}))

// These queue/retry when online
dispatch(addToCart(item))      // Will sync when online
dispatch(checkout())           // Will retry when online
```

---

## Performance

| Operation | Time | Blocks UI? |
|-----------|------|-----------|
| Add to cart | 1-2ms | ❌ No |
| Remove item | 1ms | ❌ No |
| Update qty | 1ms | ❌ No |
| Backend sync | 100-500ms | ❌ No |
| Checkout | 200-1000ms | ✅ Yes (as needed) |

---

## Real-World Example

```tsx
import { addItemLocal } from '@/store/cartSlice';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, TouchableOpacity, Text } from 'react-native';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { itemCount } = useSelector(state => state.cart);
  
  const handleAdd = () => {
    // 1. Add locally (instant)
    dispatch(addItemLocal({
      id: `${product.id}-${Date.now()}`,
      cart_id: '',
      product_id: product.id,
      quantity: 1,
      product,
    }));
    
    // 2. Show feedback
    Alert.alert('Success', 'Added to cart!');
    
    // 3. Backend syncs automatically in background
    // No loading spinner needed!
  };
  
  return (
    <TouchableOpacity onPress={handleAdd}>
      <Text>{product.name}</Text>
      <Text>Cart: {itemCount} items</Text>
    </TouchableOpacity>
  );
};
```

---

## Testing Checklist

- [ ] Add item → appears instantly
- [ ] Remove item → disappears instantly
- [ ] Update quantity → updates instantly
- [ ] Close/reopen app → cart persists
- [ ] Disable network → add items still works
- [ ] Enable network → backend syncs
- [ ] Multiple adds of same item → quantities merge
- [ ] Checkout → clears cart

---

## Common Mistakes to Avoid

❌ **Don't** use `dispatch(addToCart())` for local add - it's async
✅ **Do** use `dispatch(addItemLocal())` for instant feedback

❌ **Don't** forget to include `product` details in CartItem
✅ **Do** pass complete product object for offline support

❌ **Don't** wait for backend response to update UI
✅ **Do** update locally first, sync in background

❌ **Don't** block checkout on local operations
✅ **Do** let user proceed while syncing happens

---

## File Locations

- **Local storage methods**: `utils/cartApi.ts` (lines 47-80)
- **Redux actions**: `store/cartSlice.ts` (lines 91-150)
- **Example usage**: `app/(customers)/home.tsx` (lines 82-105)
- **Documentation**: `REALTIME_CART_GUIDE.md`

---

## Need More Help?

See full documentation:
- `REALTIME_CART_GUIDE.md` - Complete architecture
- `REALTIME_CART_IMPLEMENTATION.md` - Implementation details
- `app/(customers)/home.tsx` - Working example

---

**Quick Start**: Copy the example from "Real-World Example" above and modify for your needs!
