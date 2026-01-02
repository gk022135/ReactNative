import { Tabs } from 'expo-router'
import {
  Calendar,
  ClipboardList,
  Compass,
  Home,
  ShoppingCart,
  User
} from 'lucide-react-native'

export default function CustomerLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#020617',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
        tabBarStyle: {
          backgroundColor: '#020617',
          borderTopColor: '#1e293b',
          height: 70,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: '#94a3b8',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginBottom: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          href: null, // Hide from tabs
        }}
      />

      <Tabs.Screen
        name="edit-profile"
        options={{
          href: null, // Hide from tabs
        }}
      />

      <Tabs.Screen
        name="points"
        options={{
          href: null, // Hide from tabs
        }}
      />

      <Tabs.Screen
        name="categories"
        options={{
          href: null, // Hide from tabs
        }}
      />

      <Tabs.Screen
        name="venues"
        options={{
          href: null, // Hide from tabs
        }}
      />

      <Tabs.Screen
        name="venue-details"
        options={{
          href: null, // Hide from tabs
        }}
      />

      <Tabs.Screen
        name="favorites"
        options={{
          href: null, // Hide from tabs
        }}
      />

      <Tabs.Screen
        name="products"
        options={{
          href: null, // Hide from tabs
        }}
      />

      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          headerTitle: 'Restaurant Menu',
          tabBarIcon: ({ color, size }) => (
            <Home color={color} width={size} height={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          headerTitle: 'Explore Venues',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Compass color={color} width={size} height={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="cart"
        options={{
          title: 'Cart',
          headerTitle: 'Shopping Cart',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <ShoppingCart color={color} width={size} height={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="orders"
        options={{
          title: 'Orders',
          headerTitle: 'My Orders',
          tabBarIcon: ({ color, size }) => (
            <ClipboardList color={color} width={size} height={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="bookings"
        options={{
          title: 'Bookings',
          headerTitle: 'My Bookings',
          tabBarIcon: ({ color, size }) => (
            <Calendar color={color} width={size} height={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="account"
        options={{
          title: 'Account',
          headerTitle: 'My Account',
          tabBarIcon: ({ color, size }) => (
            <User color={color} width={size} height={size} />
          ),
        }}
      />
    </Tabs>
  )
}
