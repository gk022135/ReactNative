import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useSegments } from 'expo-router';
import React, { createContext, useContext, useEffect, useState } from 'react';

const API_BASE_URL = process.env.EXPO_PUBLIC_BASE_URL || 'http://localhost:8000';

type User = {
  id: string;
  email: string;
  display_name?: string;
  role?: 'customer' | 'waiter' | 'chef' | 'admin' | 'owner';
  phone?: string;
  avatar_url?: string;
  language?: string;
  is_member?: boolean;
  membership_tier?: string;
  points_balance?: number;
  [key: string]: any;
};

type UserProfileUpdate = {
  phone?: string;
  display_name?: string;
  avatar_url?: string;
  language?: string;
};

type PointsHistory = {
  points_balance: number;
  history: Array<{
    id: string;
    points: number;
    type: string;
    description: string;
    created_at: string;
  }>;
};

type RoleHierarchy = {
  roles: string[];
  hierarchy: {
    [key: string]: {
      level: number;
      can_assign: string[];
      description: string;
    };
  };
};

type RoleAssignResponse = {
  target_user_id: string;
  assigned_role: string;
  message: string;
};

type Booking = {
  id: string;
  user_id: string;
  venue_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  party_size: number;
  status: string;
  booking_reference: string;
  booking_type: string;
  special_requests?: string;
  can_cancel: boolean;
};

type CreateBookingRequest = {
  venue_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  party_size: number;
  special_requests?: string;
  booking_type: string;
};

type UpdateBookingRequest = {
  booking_date?: string;
  start_time?: string;
  end_time?: string;
  party_size?: number;
  special_requests?: string;
};

type AuthContextType = {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signOut: () => Promise<void>;
  setUserRole: (role: 'customer' | 'waiter' | 'chef') => void;
  sendMagicLink: (email: string) => Promise<void>;
  sendResetPassword: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  getMe: () => Promise<User>;
  refreshToken: () => Promise<void>;
  updateUserRole: (userId: string, role: string) => Promise<void>;
  listUsers: () => Promise<User[]>;
  getUserProfile: () => Promise<User>;
  updateUserProfile: (data: UserProfileUpdate) => Promise<User>;
  getUserPoints: () => Promise<PointsHistory>;
  assignRole: (targetUserId: string, newRole: string) => Promise<RoleAssignResponse>;
  getRoleHierarchy: () => Promise<RoleHierarchy>;
  createBooking: (data: CreateBookingRequest) => Promise<Booking>;
  getUserBookings: (status?: string) => Promise<Booking[]>;
  getBooking: (bookingId: string) => Promise<Booking>;
  updateBooking: (bookingId: string, data: UpdateBookingRequest) => Promise<Booking>;
  cancelBooking: (bookingId: string) => Promise<string>;
  getVenueBookings: (venueId: string, dateFrom?: string, dateTo?: string) => Promise<Booking[]>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    // Load stored auth data on mount
    loadStoredAuth();
  }, []);

  useEffect(() => {
    // Handle protected routes
    const inAuthGroup = segments[0] === '(auth)';
    
    if (!loading) {
      if (!user && !inAuthGroup) {
        // Redirect to login if not authenticated
        router.replace('/(auth)/login');
      } else if (user && inAuthGroup) {
        // Redirect to appropriate dashboard if authenticated
        redirectToDashboard(user.role || 'customer');
      }
    }
  }, [user, loading, segments]);

  const loadStoredAuth = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('access_token');
      const storedUser = await AsyncStorage.getItem('user');
      
      if (storedToken && storedUser) {
        setAccessToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Error loading stored auth:', error);
    } finally {
      setLoading(false);
    }
  };

  const redirectToDashboard = (role: string) => {
    if (role === 'customer') {
      router.replace('/(tabs)/home');
    } else if (role === 'waiter') {
      router.replace('/(waiter)/current-orders');
    } else if (role === 'chef') {
      router.replace('/(chef)/orders');
    } else {
      router.replace('/role-selection');
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
        console.log("Signing in with context", email, password);
      const response = await fetch(`${API_BASE_URL}/auth/signin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Login failed');
      }

      const data = await response.json();
      
      // Store tokens and user data
      await AsyncStorage.setItem('access_token', data.access_token);
      await AsyncStorage.setItem('refresh_token', data.refresh_token);
      await AsyncStorage.setItem('user', JSON.stringify(data.user));


      console.log("avalables tokens are ", data.access_token, data.refresh_token);
      
      setAccessToken(data.access_token);
      setUser(data.user);
      
      // Redirect based on user role
      redirectToDashboard(data.user.role || 'customer');
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred during sign in');
    }
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    try {
      const signupUrl = `${API_BASE_URL}/auth/signup`;
      console.log("Signup URL:", signupUrl);
      console.log("Signing up with:", { email, displayName });
      
      const response = await fetch(signupUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          display_name: displayName,
        }),
      });
      
      console.log("Signup response status:", response.status, response.statusText);

      if (!response.ok) {
        const error = await response.json();
        console.error("Signup error response:", error);
        throw new Error(error.message || 'Signup failed');
      }

      // Redirect to login page after successful signup
      router.replace('/(auth)/login');
    } catch (error: any) {
      console.error("Signup error:", error.message);
      throw new Error(error.message || 'An error occurred during sign up');
    }
  };

  const signOut = async () => {
    try {
      await AsyncStorage.removeItem('access_token');
      await AsyncStorage.removeItem('refresh_token');
      await AsyncStorage.removeItem('user');
      
      setAccessToken(null);
      setUser(null);
      
      router.replace('/(auth)/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const setUserRole = (role: 'customer' | 'waiter' | 'chef') => {
    if (user) {
      const updatedUser = { ...user, role };
      setUser(updatedUser);
      AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      redirectToDashboard(role);
    }
  };

  const sendMagicLink = async (email: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/magic-link`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to send magic link');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred while sending magic link');
    }
  };

  const sendResetPassword = async (email: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to send reset password email');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred while sending reset password email');
    }
  };

  const updatePassword = async (newPassword: string) => {
    try {
      if (!accessToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${API_BASE_URL}/auth/update-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ new_password: newPassword }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update password');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred while updating password');
    }
  };

  const getMe = async (): Promise<User> => {
    try {
      if (!accessToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to get user info');
      }

      const userData = await response.json();
      
      // Update local user state
      setUser(userData);
      await AsyncStorage.setItem('user', JSON.stringify(userData));
      
      return userData;
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred while fetching user info');
    }
  };

  const refreshToken = async () => {
    try {
      const storedRefreshToken = await AsyncStorage.getItem('refresh_token');
      
      if (!storedRefreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await fetch(`${API_BASE_URL}/auth/refresh-token?refresh_token=${storedRefreshToken}`, {
        method: 'POST',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to refresh token');
      }

      const data = await response.json();
      
      // Update tokens
      await AsyncStorage.setItem('access_token', data.access_token);
      if (data.refresh_token) {
        await AsyncStorage.setItem('refresh_token', data.refresh_token);
      }
      
      setAccessToken(data.access_token);
    } catch (error: any) {
      // If refresh fails, log out
      await signOut();
      throw new Error(error.message || 'Session expired. Please login again.');
    }
  };

  const updateUserRole = async (userId: string, role: string) => {
    try {
      if (!accessToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${API_BASE_URL}/auth/admin/update-role`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ user_id: userId, role }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update user role');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred while updating user role');
    }
  };

  const listUsers = async (): Promise<User[]> => {
    try {
      if (!accessToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${API_BASE_URL}/auth/admin/users`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to list users');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred while fetching users');
    }
  };

  const getUserProfile = async (): Promise<User> => {
    try {
      if (!accessToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${API_BASE_URL}/users/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to get user profile');
      }

      const userData = await response.json();
      
      // Update local user state
      setUser(userData);
      await AsyncStorage.setItem('user', JSON.stringify(userData));
      
      return userData;
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred while fetching user profile');
    }
  };

  const updateUserProfile = async (data: UserProfileUpdate): Promise<User> => {
    try {
      if (!accessToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${API_BASE_URL}/users/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update user profile');
      }

      const userData = await response.json();
      
      // Update local user state
      setUser(userData);
      await AsyncStorage.setItem('user', JSON.stringify(userData));
      
      return userData;
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred while updating user profile');
    }
  };

  const getUserPoints = async (): Promise<PointsHistory> => {
    try {
      if (!accessToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${API_BASE_URL}/users/me/points`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to get user points');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred while fetching user points');
    }
  };

  const assignRole = async (targetUserId: string, newRole: string): Promise<RoleAssignResponse> => {
    try {
      if (!accessToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${API_BASE_URL}/roles/assign`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          target_user_id: targetUserId,
          new_role: newRole,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to assign role');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred while assigning role');
    }
  };

  const getRoleHierarchy = async (): Promise<RoleHierarchy> => {
    try {
      if (!accessToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${API_BASE_URL}/roles/hierarchy`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to get role hierarchy');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred while fetching role hierarchy');
    }
  };

  const createBooking = async (data: CreateBookingRequest): Promise<Booking> => {
    try {
      if (!accessToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${API_BASE_URL}/bookings/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create booking');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred while creating booking');
    }
  };

  const getUserBookings = async (status?: string): Promise<Booking[]> => {
    try {
      if (!accessToken) {
        throw new Error('Not authenticated');
      }

      const url = status 
        ? `${API_BASE_URL}/bookings/?status=${status}`
        : `${API_BASE_URL}/bookings/`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to get bookings');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred while fetching bookings');
    }
  };

  const getBooking = async (bookingId: string): Promise<Booking> => {
    try {
      if (!accessToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to get booking');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred while fetching booking');
    }
  };

  const updateBooking = async (bookingId: string, data: UpdateBookingRequest): Promise<Booking> => {
    try {
      if (!accessToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update booking');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred while updating booking');
    }
  };

  const cancelBooking = async (bookingId: string): Promise<string> => {
    try {
      if (!accessToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/cancel`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to cancel booking');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred while canceling booking');
    }
  };

  const getVenueBookings = async (venueId: string, dateFrom?: string, dateTo?: string): Promise<Booking[]> => {
    try {
      if (!accessToken) {
        throw new Error('Not authenticated');
      }

      let url = `${API_BASE_URL}/bookings/venue/${venueId}`;
      const params = new URLSearchParams();
      
      if (dateFrom) params.append('date_from', dateFrom);
      if (dateTo) params.append('date_to', dateTo);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to get venue bookings');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred while fetching venue bookings');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        loading,
        signIn,
        signUp,
        signOut,
        setUserRole,
        sendMagicLink,
        sendResetPassword,
        updatePassword,
        getMe,
        refreshToken,
        updateUserRole,
        listUsers,
        getUserProfile,
        updateUserProfile,
        getUserPoints,
        assignRole,
        getRoleHierarchy,
        createBooking,
        getUserBookings,
        getBooking,
        updateBooking,
        cancelBooking,
        getVenueBookings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
