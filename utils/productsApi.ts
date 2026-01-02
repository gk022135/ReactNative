const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000';

export interface Product {
  id: string;
  venue_id: string;
  type: string;
  name: string;
  description: string;
  price_idr: number;
  is_active: boolean;
}

export interface ProductFilters {
  venue_id?: string;
  product_type?: string;
}

class ProductsApiService {
  async getProducts(filters?: ProductFilters): Promise<Product[]> {
    try {
      const queryParams = new URLSearchParams();
      
      if (filters?.venue_id) queryParams.append('venue_id', filters.venue_id);
      if (filters?.product_type) queryParams.append('product_type', filters.product_type);

      const url = `${API_BASE_URL}/products/?${queryParams.toString()}`;
      console.log('Fetching products from:', url);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch products:', response.status, errorText);
        throw new Error(`Failed to fetch products: ${response.statusText}`);
      }

      return response.json();
    } catch (error: any) {
      console.error('Error in getProducts:', error);
      throw error;
    }
  }

  async getProductById(productId: string): Promise<Product> {
    try {
      const url = `${API_BASE_URL}/products/${productId}`;
      console.log('Fetching product from:', url);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch product:', response.status, errorText);
        throw new Error(`Failed to fetch product: ${response.statusText}`);
      }

      return response.json();
    } catch (error: any) {
      console.error('Error in getProductById:', error);
      throw error;
    }
  }

  async getProductsByVenue(venueId: string): Promise<Product[]> {
    return this.getProducts({ venue_id: venueId });
  }

  async getProductsByType(productType: string): Promise<Product[]> {
    return this.getProducts({ product_type: productType });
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

export const productsApi = new ProductsApiService();
