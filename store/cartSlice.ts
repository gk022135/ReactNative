import { AddToCartRequest, Cart, cartApi, CartItem, UpdateCartItemRequest } from '@/utils/cartApi';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CartState {
  cart: Cart | null;
  loading: boolean;
  error: string | null;
  itemCount: number;
  syncing: boolean;
}

const initialState: CartState = {
  cart: null,
  loading: false,
  error: null,
  itemCount: 0,
  syncing: false,
};

// Async thunks for backend sync
export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      console.log('Fetching cart');
      const cart = await cartApi.getCart();
      // Save to local storage
      await cartApi.saveLocalCart(cart);
      return cart;
    } catch (error: any) {
      // Fallback to local cart if backend fails
      const localCart = await cartApi.getLocalCart();
      return localCart;
    }
  }
);

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async (request: AddToCartRequest, { rejectWithValue }) => {
    try {
      await cartApi.addToCart(request);
      console.log('Added to cart:', request);
      // Refresh cart after adding
      const cart = await cartApi.getCart();
      await cartApi.saveLocalCart(cart);
      return cart;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async (cartItemId: string, { rejectWithValue }) => {
    try {
      await cartApi.removeFromCart(cartItemId);
      // Refresh cart after removing
      const cart = await cartApi.getCart();
      await cartApi.saveLocalCart(cart);
      return cart;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateCartItem = createAsyncThunk(
  'cart/updateCartItem',
  async (
    { cartItemId, request }: { cartItemId: string; request: UpdateCartItemRequest },
    { rejectWithValue }
  ) => {
    try {
      await cartApi.updateCartItem(cartItemId, request);
      // Refresh cart after updating
      const cart = await cartApi.getCart();
      await cartApi.saveLocalCart(cart);
      return cart;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const checkout = createAsyncThunk(
  'cart/checkout',
  async (_, { rejectWithValue }) => {
    try {
      const result = await cartApi.checkout();
      // Clear local cart on successful checkout
      await cartApi.clearLocalCart();
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// Async thunk to sync local cart with backend
export const syncCartToBackend = createAsyncThunk(
  'cart/syncToBackend',
  async (_, { rejectWithValue }) => {
    try {
      const localCart = await cartApi.getLocalCart();
      const cart = await cartApi.getCart();
      await cartApi.saveLocalCart(cart);
      return cart;
    } catch (error: any) {
      console.warn('Failed to sync cart to backend:', error.message);
      // Return local cart if sync fails
      return await cartApi.getLocalCart();
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // Real-time local updates
    addItemLocal: (state, action: PayloadAction<CartItem>) => {
      if (!state.cart) {
        state.cart = { id: '', user_id: '', items: [] };
      }
      
      const existingItem = state.cart.items.find(
        (item) => item.product_id === action.payload.product_id
      );
      
      if (existingItem) {
        existingItem.quantity += action.payload.quantity;
      } else {
        state.cart.items.push(action.payload);
      }
      
      state.itemCount = state.cart.items.length;
      // Persist to local storage
      cartApi.saveLocalCart(state.cart);
    },

    removeItemLocal: (state, action: PayloadAction<string>) => {
      if (!state.cart) return;
      
      state.cart.items = state.cart.items.filter(
        (item) => item.product_id !== action.payload
      );
      state.itemCount = state.cart.items.length;
      // Persist to local storage
      cartApi.saveLocalCart(state.cart);
    },

    updateItemLocal: (
      state,
      action: PayloadAction<{ productId: string; quantity: number }>
    ) => {
      if (!state.cart) return;
      
      const item = state.cart.items.find(
        (item) => item.product_id === action.payload.productId
      );
      
      if (item) {
        if (action.payload.quantity <= 0) {
          state.cart.items = state.cart.items.filter(
            (i) => i.product_id !== action.payload.productId
          );
        } else {
          item.quantity = action.payload.quantity;
        }
      }
      
      state.itemCount = state.cart.items.length;
      // Persist to local storage
      cartApi.saveLocalCart(state.cart);
    },

    clearCart: (state) => {
      state.cart = null;
      state.itemCount = 0;
      state.error = null;
      cartApi.clearLocalCart();
    },

    clearError: (state) => {
      state.error = null;
    },

    loadLocalCart: (state, action: PayloadAction<Cart>) => {
      state.cart = action.payload;
      state.itemCount = action.payload.items?.length || 0;
    },
  },
  extraReducers: (builder) => {
    // Fetch cart
    builder.addCase(fetchCart.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchCart.fulfilled, (state, action: PayloadAction<Cart>) => {
      state.loading = false;
      state.cart = action.payload;
      state.itemCount = action.payload.items?.length || 0;
    });
    builder.addCase(fetchCart.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Add to cart
    builder.addCase(addToCart.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(addToCart.fulfilled, (state, action: PayloadAction<Cart>) => {
      state.loading = false;
      state.cart = action.payload;
      state.itemCount = action.payload.items?.length || 0;
    });
    builder.addCase(addToCart.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Remove from cart
    builder.addCase(removeFromCart.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(removeFromCart.fulfilled, (state, action: PayloadAction<Cart>) => {
      state.loading = false;
      state.cart = action.payload;
      state.itemCount = action.payload.items?.length || 0;
    });
    builder.addCase(removeFromCart.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Update cart item
    builder.addCase(updateCartItem.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateCartItem.fulfilled, (state, action: PayloadAction<Cart>) => {
      state.loading = false;
      state.cart = action.payload;
      state.itemCount = action.payload.items?.length || 0;
    });
    builder.addCase(updateCartItem.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Checkout
    builder.addCase(checkout.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(checkout.fulfilled, (state) => {
      state.loading = false;
      state.cart = null;
      state.itemCount = 0;
    });
    builder.addCase(checkout.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Sync to backend
    builder.addCase(syncCartToBackend.pending, (state) => {
      state.syncing = true;
    });
    builder.addCase(syncCartToBackend.fulfilled, (state, action: PayloadAction<Cart>) => {
      state.syncing = false;
      state.cart = action.payload;
      state.itemCount = action.payload.items?.length || 0;
    });
    builder.addCase(syncCartToBackend.rejected, (state) => {
      state.syncing = false;
    });
  },
});

export const { clearCart, clearError, addItemLocal, removeItemLocal, updateItemLocal, loadLocalCart } = cartSlice.actions;
export default cartSlice.reducer;
