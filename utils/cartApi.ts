import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000';
const LOCAL_CART_KEY = 'local_cart';

export interface CartItem {
  id: string;
  cart_id: string;
  product_id: string;
  quantity: number;
  product?: {
    id: string;
    name: string;
    description: string;
    price_idr: number;
    type: string;
    venue_id: string;
  };
  created_at?: string;
}

export interface Cart {
  id: string;
  user_id: string;
  items: CartItem[];
  total_amount?: number;
  created_at?: string;
  updated_at?: string;
}

export interface AddToCartRequest {
  product_id: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

class CartApiService {
  private async getAuthToken(): Promise<string> {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) {
      throw new Error('No authentication token found');
    }
    return session.access_token;
  }

  // Local AsyncStorage methods for real-time persistence
  async getLocalCart(): Promise<Cart> {
    try {
      const localCart = await AsyncStorage.getItem(LOCAL_CART_KEY);
      return localCart ? JSON.parse(localCart) : { id: '', user_id: '', items: [] };
    } catch (error) {
      console.error('Error getting local cart:', error);
      return { id: '', user_id: '', items: [] };
    }
  }

  async saveLocalCart(cart: Cart): Promise<void> {
    try {
      await AsyncStorage.setItem(LOCAL_CART_KEY, JSON.stringify(cart));
      console.log('Cart saved to AsyncStorage');
    } catch (error) {
      console.error('Error saving local cart:', error);
    }
  }

  async clearLocalCart(): Promise<void> {
    try {
      await AsyncStorage.removeItem(LOCAL_CART_KEY);
      console.log('Local cart cleared');
    } catch (error) {
      console.error('Error clearing local cart:', error);
    }
  }

  async addLocalItem(item: CartItem): Promise<Cart> {
    const cart = await this.getLocalCart();
    const existingItem = cart.items.find(i => i.product_id === item.product_id);
    
    if (existingItem) {
      existingItem.quantity += item.quantity;
    } else {
      cart.items.push(item);
    }
    
    await this.saveLocalCart(cart);
    return cart;
  }

  async removeLocalItem(productId: string): Promise<Cart> {
    const cart = await this.getLocalCart();
    cart.items = cart.items.filter(i => i.product_id !== productId);
    await this.saveLocalCart(cart);
    return cart;
  }

  async updateLocalItem(productId: string, quantity: number): Promise<Cart> {
    const cart = await this.getLocalCart();
    const item = cart.items.find(i => i.product_id === productId);
    
    if (item) {
      if (quantity <= 0) {
        cart.items = cart.items.filter(i => i.product_id !== productId);
      } else {
        item.quantity = quantity;
      }
    }
    
    await this.saveLocalCart(cart);
    return cart;
  }

  async getCart(): Promise<Cart> {
    try {
      const tokenAsyncStorage = await AsyncStorage.getItem("access_token");
      console.log("Token from AsyncStorage:", tokenAsyncStorage);
      // const token = await this.getAuthToken();
      const url = `${API_BASE_URL}/cart/`;
      console.log('Fetching cart from:', url);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'authorization': `Bearer ${tokenAsyncStorage}`,
        },
      });
      

      if (!response.ok) {
        let errorText = 'Unknown error';
        try {
          errorText = await response.text();
        } catch (e) {
          console.error('Could not read error response:', e);
        }
        console.error('Failed to fetch cart:', response.status, errorText);
        throw new Error(`Failed to fetch cart: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Cart fetch response status:',data);
      // Handle if API returns string or object
      if (typeof data === 'string') {
        return { id: '', user_id: '', items: [] };
      }
      return data;
    } catch (error: any) {
      console.error('Error in getCart:', error);
      throw error;
    }
  }

  async addToCart(request: AddToCartRequest): Promise<any> {
    try {
      // const token = await this.getAuthToken();
      const tokenAsyncStorage = await AsyncStorage.getItem("access_token");
      const url = `${API_BASE_URL}/cart/items`;
      console.log('Adding to cart:', url, request);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authorization': `Bearer ${tokenAsyncStorage}`,
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        let errorText = 'Unknown error';
        try {
          errorText = await response.text();
        } catch (e) {
          console.error('Could not read error response:', e);
        }
        console.error('Failed to add to cart:', response.status, errorText);
        throw new Error(`Failed to add to cart: ${response.statusText}`);
      }

      return response.json();
    } catch (error: any) {
      console.error('Error in addToCart:', error);
      throw error;
    }
  }

  async removeFromCart(cartItemId: string): Promise<any> {
    try {
      const token = await this.getAuthToken();
      const url = `${API_BASE_URL}/cart/items/${cartItemId}`;
      console.log('Removing from cart:', url);

      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        let errorText = 'Unknown error';
        try {
          errorText = await response.text();
        } catch (e) {
          console.error('Could not read error response:', e);
        }
        console.error('Failed to remove from cart:', response.status, errorText);
        throw new Error(`Failed to remove from cart: ${response.statusText}`);
      }

      return response.json();
    } catch (error: any) {
      console.error('Error in removeFromCart:', error);
      throw error;
    }
  }

  async updateCartItem(cartItemId: string, request: UpdateCartItemRequest): Promise<any> {
    try {
      const token = await this.getAuthToken();
      const url = `${API_BASE_URL}/cart/items/${cartItemId}`;
      console.log('Updating cart item:', url, request);

      const response = await fetch(url, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        let errorText = 'Unknown error';
        try {
          errorText = await response.text();
        } catch (e) {
          console.error('Could not read error response:', e);
        }
        console.error('Failed to update cart item:', response.status, errorText);
        throw new Error(`Failed to update cart item: ${response.statusText}`);
      }

      return response.json();
    } catch (error: any) {
      console.error('Error in updateCartItem:', error);
      throw error;
    }
  }

  async checkout(): Promise<any> {
    try {
      const token = await this.getAuthToken();
      const url = `${API_BASE_URL}/cart/checkout`;
      console.log('Checking out cart:', url);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        let errorText = 'Unknown error';
        try {
          errorText = await response.text();
        } catch (e) {
          console.error('Could not read error response:', e);
        }
        console.error('Failed to checkout:', response.status, errorText);
        throw new Error(`Failed to checkout: ${response.statusText}`);
      }

      return response.json();
    } catch (error: any) {
      console.error('Error in checkout:', error);
      throw error;
    }
  }

  calculateTotal(items: CartItem[]): number {
    return items.reduce((total, item) => {
      const price = item.product?.price_idr || 0;
      return total + (price * item.quantity);
    }, 0);
  }

  formatPrice(priceIdr: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(priceIdr);
  }
}

export const cartApi = new CartApiService();
