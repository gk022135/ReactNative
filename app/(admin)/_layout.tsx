import { Tabs } from 'expo-router';
import {
  Calendar,
  GitBranch,
  LayoutDashboard,
  QrCode,
  Users,
} from 'lucide-react-native';
import React from 'react';

export default function AdminLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: {
          backgroundColor: '#1e293b',
        },
        headerTintColor: '#fff',
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: '#1e293b',
          borderTopColor: '#334155',
          height: 70,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: '#94a3b8',
        tabBarLabelStyle: {
          fontSize: 11,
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
        name="dashboard" 
        options={{ 
          title: 'Dashboard',
          headerTitle: 'Owner Dashboard',
          headerShown: true,
          tabBarIcon: ({ color, size }) => (
            <LayoutDashboard size={size} color={color} />
          ),
        }} 
      />
      <Tabs.Screen 
        name="qr-generator" 
        options={{ 
          title: 'QR Codes',
          headerTitle: 'QR Code Generator',
          headerShown: true,
          tabBarIcon: ({ color, size }) => (
            <QrCode size={size} color={color} />
          ),
        }} 
      />
      <Tabs.Screen 
        name="users" 
        options={{ 
          title: 'Staff',
          headerTitle: 'User Management',
          headerShown: true,
          tabBarIcon: ({ color, size }) => (
            <Users size={size} color={color} />
          ),
        }} 
      />
      <Tabs.Screen 
        name="role-hierarchy" 
        options={{ 
          title: 'Roles',
          headerTitle: 'Role Hierarchy',
          headerShown: true,
          tabBarIcon: ({ color, size }) => (
            <GitBranch size={size} color={color} />
          ),
        }} 
      />
      <Tabs.Screen 
        name="venue-bookings" 
        options={{ 
          title: 'Bookings',
          headerTitle: 'Venue Bookings',
          headerShown: true,
          tabBarIcon: ({ color, size }) => (
            <Calendar size={size} color={color} />
          ),
        }} 
      />
    </Tabs>
  );
}
