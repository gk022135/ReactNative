import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'expo-router';
import { ChefHat, ChevronRight, Crown, Search, Shield, User, Utensils } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

type User = {
  id: string;
  email: string;
  display_name?: string;
  role?: 'customer' | 'waiter' | 'chef' | 'admin' | 'owner';
  created_at?: string;
  [key: string]: any;
};

const ROLE_OPTIONS = ['customer', 'waiter', 'chef', 'admin', 'owner'];

const getRoleIcon = (role?: string) => {
  switch (role) {
    case 'owner':
      return <Shield size={20} color="#dc2626" />;
    case 'admin':
      return <Crown size={20} color="#f59e0b" />;
    case 'chef':
      return <ChefHat size={20} color="#8b5cf6" />;
    case 'waiter':
      return <Utensils size={20} color="#06b6d4" />;
    default:
      return <User size={20} color="#10b981" />;
  }
};

const getRoleColor = (role?: string) => {
  switch (role) {
    case 'owner':
      return '#dc2626';
    case 'admin':
      return '#f59e0b';
    case 'chef':
      return '#8b5cf6';
    case 'waiter':
      return '#06b6d4';
    default:
      return '#10b981';
  }
};

export default function UsersManagementScreen() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [roleHierarchy, setRoleHierarchy] = useState<any>(null);
  const { listUsers, assignRole, getRoleHierarchy, user: currentUser } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Check if user is admin
    if (!currentUser || currentUser.role !== 'admin') {
      Alert.alert('Access Denied', 'You must be an admin to access this page', [
        { text: 'OK', onPress: () => router.back() },
      ]);
      return;
    }

    loadUsers();
    loadRoleHierarchy();
  }, []);

  const loadRoleHierarchy = async () => {
    try {
      const hierarchy = await getRoleHierarchy();
      setRoleHierarchy(hierarchy);
    } catch (error: any) {
      console.error('Failed to load role hierarchy:', error);
    }
  };

  useEffect(() => {
    filterUsers();
  }, [searchQuery, users]);

  const loadUsers = async () => {
    try {
      const data = await listUsers();
      setUsers(data);
      setFilteredUsers(data);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filterUsers = () => {
    if (!searchQuery) {
      setFilteredUsers(users);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = users.filter(
      (user) =>
        user.email?.toLowerCase().includes(query) ||
        user.display_name?.toLowerCase().includes(query) ||
        user.role?.toLowerCase().includes(query)
    );
    setFilteredUsers(filtered);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadUsers();
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    if (userId === currentUser?.id) {
      Alert.alert('Error', 'You cannot change your own role');
      return;
    }

    // Check if user can assign this role based on hierarchy
    if (roleHierarchy) {
      const currentUserRole = currentUser?.role || 'customer';
      const canAssign = roleHierarchy.hierarchy?.[currentUserRole]?.can_assign || [];
      
      if (!canAssign.includes(newRole)) {
        Alert.alert(
          'Permission Denied',
          `Your role (${currentUserRole}) cannot assign the role: ${newRole}`
        );
        return;
      }
    }

    Alert.alert(
      'Update Role',
      `Are you sure you want to change this user's role to ${newRole}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Update',
          onPress: async () => {
            try {
              const response = await assignRole(userId, newRole);
              Alert.alert('Success', response.message || 'User role updated successfully');
              loadUsers();
              setShowRoleModal(false);
              setSelectedUser(null);
            } catch (error: any) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  const renderUserItem = ({ item }: { item: User }) => (
    <TouchableOpacity
      style={styles.userCard}
      onPress={() => {
        setSelectedUser(item);
        setShowRoleModal(true);
      }}
    >
      <View style={styles.userInfo}>
        <View style={styles.userIcon}>{getRoleIcon(item.role)}</View>
        <View style={styles.userDetails}>
          <Text style={styles.userName}>{item.display_name || 'Unnamed User'}</Text>
          <Text style={styles.userEmail}>{item.email}</Text>
          <View
            style={[styles.roleBadge, { backgroundColor: getRoleColor(item.role) + '20' }]}
          >
            <Text style={[styles.roleText, { color: getRoleColor(item.role) }]}>
              {item.role || 'customer'}
            </Text>
          </View>
        </View>
      </View>
      <ChevronRight size={20} color="#64748b" />
    </TouchableOpacity>
  );

  const renderRoleModal = () => {
    if (!showRoleModal || !selectedUser) return null;

    return (
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Change Role</Text>
            <Text style={styles.modalSubtitle}>{selectedUser.display_name || selectedUser.email}</Text>
          </View>

          <View style={styles.roleOptions}>
            {ROLE_OPTIONS.map((role) => (
              <TouchableOpacity
                key={role}
                style={[
                  styles.roleOption,
                  selectedUser.role === role && styles.roleOptionActive,
                ]}
                onPress={() => handleUpdateRole(selectedUser.id, role)}
              >
                <View style={styles.roleOptionContent}>
                  {getRoleIcon(role)}
                  <Text
                    style={[
                      styles.roleOptionText,
                      selectedUser.role === role && styles.roleOptionTextActive,
                    ]}
                  >
                    {role.charAt(0).toUpperCase() + role.slice(1)}
                  </Text>
                </View>
                {selectedUser.role === role && (
                  <Text style={styles.currentBadge}>Current</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.modalCloseButton}
            onPress={() => {
              setShowRoleModal(false);
              setSelectedUser(null);
            }}
          >
            <Text style={styles.modalCloseButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Loading users...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{users.length}</Text>
          <Text style={styles.statLabel}>Total Users</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {users.filter((u) => u.role === 'admin').length}
          </Text>
          <Text style={styles.statLabel}>Admins</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {users.filter((u) => u.role === 'waiter' || u.role === 'chef').length}
          </Text>
          <Text style={styles.statLabel}>Staff</Text>
        </View>
      </View>

      {/* Role Hierarchy Button */}
      <TouchableOpacity 
        style={styles.hierarchyButton}
        onPress={() => router.push('/(admin)/role-hierarchy')}
      >
        <Shield size={20} color="#6366f1" />
        <Text style={styles.hierarchyButtonText}>View Role Hierarchy</Text>
        <ChevronRight size={20} color="#6366f1" />
      </TouchableOpacity>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Search size={20} color="#64748b" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, email, or role..."
          placeholderTextColor="#64748b"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Users List */}
      <FlatList
        data={filteredUsers}
        renderItem={renderUserItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#3b82f6"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Shield size={48} color="#64748b" />
            <Text style={styles.emptyText}>No users found</Text>
          </View>
        }
      />

      {/* Role Modal */}
      {renderRoleModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
  },
  loadingText: {
    color: '#94a3b8',
    fontSize: 16,
    marginTop: 12,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#3b82f6',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#94a3b8',
  },
  hierarchyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1e293b',
    borderWidth: 2,
    borderColor: '#6366f1',
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 14,
  },
  hierarchyButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6366f1',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    height: 48,
    color: '#ffffff',
    fontSize: 16,
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
  },
  userCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userIcon: {
    width: 48,
    height: 48,
    backgroundColor: '#0f172a',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 6,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 16,
    color: '#64748b',
    marginTop: 12,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalHeader: {
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#94a3b8',
  },
  roleOptions: {
    gap: 12,
    marginBottom: 24,
  },
  roleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#334155',
  },
  roleOptionActive: {
    borderColor: '#3b82f6',
  },
  roleOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  roleOptionText: {
    fontSize: 16,
    color: '#94a3b8',
    fontWeight: '600',
  },
  roleOptionTextActive: {
    color: '#ffffff',
  },
  currentBadge: {
    fontSize: 12,
    color: '#3b82f6',
    fontWeight: '600',
  },
  modalCloseButton: {
    backgroundColor: '#334155',
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
