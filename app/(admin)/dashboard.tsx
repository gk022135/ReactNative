import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import {
    ChefHat,
    Clock,
    DollarSign,
    Package,
    QrCode,
    ShoppingBag,
    TrendingUp,
    Users,
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

type Employee = {
  id: string;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
};

type Stats = {
  total_orders: number;
  total_revenue: number;
  active_employees: number;
  pending_orders: number;
  completed_today: number;
};

export default function OwnerDashboardScreen() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [stats, setStats] = useState<Stats>({
    total_orders: 0,
    total_revenue: 0,
    active_employees: 0,
    pending_orders: 0,
    completed_today: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000';

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const getToken = async () => {
    return await AsyncStorage.getItem('access_token');
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = await getToken();

      // Fetch employees
      const empRes = await fetch(`${BASE_URL}/users/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (empRes.ok) {
        const empData = await empRes.json();
        setEmployees(
          empData.filter(
            (emp: Employee) => emp.role === 'chef' || emp.role === 'waiter'
          )
        );
      }

      // Fetch orders for stats
      const ordersRes = await fetch(`${BASE_URL}/orders/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        const today = new Date().toDateString();
        
        setStats({
          total_orders: ordersData.length,
          total_revenue: ordersData.reduce(
            (sum: number, order: any) => sum + (order.total_amount || 0),
            0
          ),
          active_employees: employees.filter((e) => e.is_active).length,
          pending_orders: ordersData.filter(
            (o: any) => o.status === 'pending'
          ).length,
          completed_today: ordersData.filter(
            (o: any) =>
              o.status === 'completed' &&
              new Date(o.created_at).toDateString() === today
          ).length,
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const formatCurrency = (amount: number) => {
    return `Rp ${amount.toLocaleString('id-ID')}`;
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'chef':
        return '#f59e0b';
      case 'waiter':
        return '#3b82f6';
      default:
        return '#6366f1';
    }
  };

  const getRoleIcon = (role: string) => {
    return role === 'chef' ? (
      <ChefHat size={20} color="#fff" />
    ) : (
      <Users size={20} color="#fff" />
    );
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Owner Dashboard</Text>
        <Text style={styles.subtitle}>Manage your business</Text>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/(admin)/qr-generator')}
          >
            <QrCode size={32} color="#6366f1" />
            <Text style={styles.actionText}>Generate QR</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/(admin)/users')}
          >
            <Users size={32} color="#6366f1" />
            <Text style={styles.actionText}>Manage Staff</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/(admin)/venue-bookings')}
          >
            <Package size={32} color="#6366f1" />
            <Text style={styles.actionText}>Bookings</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <ShoppingBag size={32} color="#6366f1" />
            <Text style={styles.actionText}>Orders</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Overview */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Today's Overview</Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: '#1e40af' }]}>
            <DollarSign size={24} color="#fff" />
            <Text style={styles.statValue}>
              {formatCurrency(stats.total_revenue)}
            </Text>
            <Text style={styles.statLabel}>Total Revenue</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#059669' }]}>
            <ShoppingBag size={24} color="#fff" />
            <Text style={styles.statValue}>{stats.total_orders}</Text>
            <Text style={styles.statLabel}>Total Orders</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#d97706' }]}>
            <Clock size={24} color="#fff" />
            <Text style={styles.statValue}>{stats.pending_orders}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#7c3aed' }]}>
            <TrendingUp size={24} color="#fff" />
            <Text style={styles.statValue}>{stats.completed_today}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>
      </View>

      {/* Active Employees */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Staff Status</Text>
          <Text style={styles.sectionSubtitle}>
            {employees.filter((e) => e.is_active).length} Active
          </Text>
        </View>

        {employees.length === 0 ? (
          <View style={styles.emptyState}>
            <Users size={48} color="#64748b" />
            <Text style={styles.emptyText}>No employees found</Text>
          </View>
        ) : (
          <View style={styles.employeeList}>
            {employees.map((emp) => (
              <View key={emp.id} style={styles.employeeCard}>
                <View
                  style={[
                    styles.roleIcon,
                    { backgroundColor: getRoleColor(emp.role) },
                  ]}
                >
                  {getRoleIcon(emp.role)}
                </View>

                <View style={styles.employeeInfo}>
                  <Text style={styles.employeeName}>{emp.name}</Text>
                  <Text style={styles.employeeEmail}>{emp.email}</Text>
                  <View style={styles.roleBadge}>
                    <Text
                      style={[
                        styles.roleText,
                        { color: getRoleColor(emp.role) },
                      ]}
                    >
                      {emp.role.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.statusIndicator,
                    {
                      backgroundColor: emp.is_active ? '#10b981' : '#64748b',
                    },
                  ]}
                >
                  <Text style={styles.statusText}>
                    {emp.is_active ? 'Active' : 'Inactive'}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
  },
  header: {
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#e2e8f0',
  },
  subtitle: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 4,
  },
  section: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#e2e8f0',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6366f1',
    fontWeight: '600',
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    backgroundColor: '#1e293b',
    padding: 20,
    borderRadius: 12,
    width: '48%',
    alignItems: 'center',
    gap: 8,
  },
  actionText: {
    color: '#e2e8f0',
    fontSize: 14,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    padding: 16,
    borderRadius: 12,
    width: '48%',
    gap: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  statLabel: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.8,
  },
  employeeList: {
    gap: 12,
  },
  employeeCard: {
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  roleIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  employeeInfo: {
    flex: 1,
  },
  employeeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e2e8f0',
    marginBottom: 2,
  },
  employeeEmail: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 6,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#0f172a',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  roleText: {
    fontSize: 10,
    fontWeight: '600',
  },
  statusIndicator: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    color: '#64748b',
    fontSize: 14,
  },
});
