import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'expo-router';
import { ChefHat, ClipboardList, LogOut, User } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function RoleSelectionScreen() {
  const router = useRouter();
  const { setUserRole, user, signOut } = useAuth();

  const handleRoleSelection = (role: 'customer' | 'waiter' | 'chef') => {
    setUserRole(role);
  };

  return (
    <View style={styles.container}>
      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={signOut}>
        <LogOut color="#ef4444" size={20} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.logo}>🍽️</Text>
        <Text style={styles.title}>RestaurantOS</Text>
        <Text style={styles.welcome}>Welcome, {user?.display_name || user?.email}!</Text>
        <Text style={styles.subtitle}>Select your role to continue</Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.roleButton, styles.customerButton]}
            onPress={() => handleRoleSelection('customer')}
          >
            <View style={styles.iconContainer}>
              <User color="#fff" size={32} />
            </View>
            <Text style={styles.roleTitle}>Customer</Text>
            <Text style={styles.roleDescription}>Browse menu & order food</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.roleButton, styles.waiterButton]}
            onPress={() => handleRoleSelection('waiter')}
          >
            <View style={styles.iconContainer}>
              <ClipboardList color="#fff" size={32} />
            </View>
            <Text style={styles.roleTitle}>Waiter</Text>
            <Text style={styles.roleDescription}>Manage tables & orders</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.roleButton, styles.chefButton]}
            onPress={() => handleRoleSelection('chef')}
          >
            <View style={styles.iconContainer}>
              <ChefHat color="#fff" size={32} />
            </View>
            <Text style={styles.roleTitle}>Chef</Text>
            <Text style={styles.roleDescription}>Prepare kitchen orders</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  logoutButton: {
    position: 'absolute',
    top: 48,
    right: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1e293b',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ef4444',
    zIndex: 10,
  },
  logoutText: {
    color: '#ef4444',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  logo: {
    fontSize: 72,
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 8,
    textAlign: 'center',
  },
  welcome: {
    fontSize: 18,
    color: '#6366f1',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
    marginBottom: 48,
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 400,
    gap: 16,
  },
  roleButton: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  customerButton: {
    backgroundColor: '#6366f1',
    borderColor: '#818cf8',
  },
  waiterButton: {
    backgroundColor: '#22c55e',
    borderColor: '#4ade80',
  },
  chefButton: {
    backgroundColor: '#f97316',
    borderColor: '#fb923c',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  roleTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 6,
  },
  roleDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
});
