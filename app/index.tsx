import { useAuth } from '@/contexts/AuthContext';
import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

export default function Index() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  if (!user.role) {
    return <Redirect href="/role-selection" />;
  }

  // Redirect based on user role
  if (user.role === 'customer') {
    return <Redirect href="/(tabs)/home" />;
  } else if (user.role === 'waiter') {
    return <Redirect href="/(waiter)/current-orders" />;
  } else if (user.role === 'chef') {
    return <Redirect href="/(chef)/orders" />;
  }

  return <Redirect href="/role-selection" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
