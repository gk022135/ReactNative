# Redux Cart Implementation - Installation Guide

## Required Package Installation

Run the following commands in your terminal to install Redux Toolkit and React Redux:

```bash
npm install @reduxjs/toolkit react-redux
```

Or with yarn:

```bash
yarn add @reduxjs/toolkit react-redux
```

## TypeScript Support

If you don't have TypeScript types installed:

```bash
npm install --save-dev @types/react-redux
```

## Package Versions

The implementation uses:
- `@reduxjs/toolkit`: ^2.0.0 or higher
- `react-redux`: ^9.0.0 or higher

## Verification

After installation, verify packages are installed:

```bash
npm list @reduxjs/toolkit react-redux
```

## What's Included

1. **Cart API Service** (`utils/cartApi.ts`)
   - Get cart
   - Add to cart
   - Remove from cart
   - Update cart item quantity
   - Checkout

2. **Redux Store** (`store/index.ts`)
   - Configured with Redux Toolkit
   - Typed hooks (useAppDispatch, useAppSelector)

3. **Cart Slice** (`store/cartSlice.ts`)
   - State management for cart
   - Async thunks for API calls
   - Automatic loading and error states

4. **Cart Screen** (`app/(tabs)/cart.tsx`)
   - View cart items
   - Update quantities
   - Remove items
   - Checkout functionality

5. **Integration**
   - Redux Provider wrapped in root layout
   - Products screen integrated with add to cart
   - Cart tab added to navigation

## Usage

### Add to Cart
```typescript
import { useAppDispatch } from '@/store';
import { addToCart } from '@/store/cartSlice';

const dispatch = useAppDispatch();
await dispatch(addToCart({ product_id: 'product-id', quantity: 1 }));
```

### Get Cart State
```typescript
import { useAppSelector } from '@/store';

const { cart, loading, itemCount } = useAppSelector((state) => state.cart);
```

### Checkout
```typescript
import { useAppDispatch } from '@/store';
import { checkout } from '@/store/cartSlice';

const dispatch = useAppDispatch();
await dispatch(checkout());
```

## Notes

- Cart persists on backend, not in Redux store
- Always fetches fresh cart from API
- Automatic loading and error states
- Order is created on successful checkout
- Cart is cleared after successful checkout
