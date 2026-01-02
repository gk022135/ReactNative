import { supabase } from './supabase';

const API_BASE_URL = process.env.EXPO_PUBLIC_BASE_URL || 'http://localhost:8000';

export interface Venue {
  id: string;
  name: string;
  description: string;
  address: string;
  phone: string;
  whatsapp: string;
  latitude: number;
  longitude: number;
  status: string;
  has_cover: boolean;
  supports_booking: boolean;
  booking_mode: string;
  cover_image_url: string;
  line_skip_enabled: boolean;
  line_skip_price: number;
  has_promo: boolean;
  promo_description: string;
}

export interface VenueFilters {
  venue_type?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface VenuePackage {
  id: string;
  venue_id: string;
  name: string;
  description: string;
  price: number;
  features: string[];
  [key: string]: any;
}

class VenueApiService {
  private async getAuthToken(): Promise<string> {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) {
      throw new Error('No authentication token found');
    }
    return session.access_token;
  }

  async getVenues(filters?: VenueFilters): Promise<Venue[]> {
    try {
      const queryParams = new URLSearchParams();
      
      if (filters?.venue_type) queryParams.append('venue_type', filters.venue_type);
      if (filters?.search) queryParams.append('search', filters.search);
      if (filters?.limit) queryParams.append('limit', filters.limit.toString());
      if (filters?.offset !== undefined) queryParams.append('offset', filters.offset.toString());

      const url = `${API_BASE_URL}/venues/?${queryParams.toString()}`;
      console.log('Fetching venues from:', url);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch venues:', response.status, errorText);
        throw new Error(`Failed to fetch venues: ${response.statusText}`);
      }

      return response.json();
    } catch (error: any) {
      console.error('Error in getVenues:', error);
      throw error;
    }
  }

  async getVenueById(venueId: string): Promise<Venue> {
    try {
      const url = `${API_BASE_URL}/venues/${venueId}`;
      console.log('Fetching venue from:', url);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch venue:', response.status, errorText);
        throw new Error(`Failed to fetch venue: ${response.statusText}`);
      }

      return response.json();
    } catch (error: any) {
      console.error('Error in getVenueById:', error);
      throw error;
    }
  }

  async addToFavorites(venueId: string): Promise<string> {
    try {
      const token = await this.getAuthToken();
      const url = `${API_BASE_URL}/venues/${venueId}/favorite`;
      console.log('Adding to favorites:', url);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to add to favorites:', response.status, errorText);
        throw new Error(`Failed to add to favorites: ${response.statusText}`);
      }

      return response.json();
    } catch (error: any) {
      console.error('Error in addToFavorites:', error);
      throw error;
    }
  }

  async removeFromFavorites(venueId: string): Promise<string> {
    try {
      const token = await this.getAuthToken();
      const url = `${API_BASE_URL}/venues/${venueId}/favorite`;
      console.log('Removing from favorites:', url);

      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to remove from favorites:', response.status, errorText);
        throw new Error(`Failed to remove from favorites: ${response.statusText}`);
      }

      return response.json();
    } catch (error: any) {
      console.error('Error in removeFromFavorites:', error);
      throw error;
    }
  }

  async getMyFavorites(): Promise<Venue[]> {
    try {
      const token = await this.getAuthToken();
      const url = `${API_BASE_URL}/venues/favorites/my`;
      console.log('Fetching favorites from:', url);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch favorites:', response.status, errorText);
        throw new Error(`Failed to fetch favorites: ${response.statusText}`);
      }

      return response.json();
    } catch (error: any) {
      console.error('Error in getMyFavorites:', error);
      throw error;
    }
  }

  async getVenuePackages(venueId: string): Promise<VenuePackage[]> {
    try {
      const url = `${API_BASE_URL}/venues/${venueId}/packages`;
      console.log('Fetching venue packages from:', url);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch venue packages:', response.status, errorText);
        throw new Error(`Failed to fetch venue packages: ${response.statusText}`);
      }

      const data = await response.json();
      // API might return string or array, handle both cases
      return typeof data === 'string' ? [] : data;
    } catch (error: any) {
      console.error('Error in getVenuePackages:', error);
      throw error;
    }
  }
}

export const venueApi = new VenueApiService();
