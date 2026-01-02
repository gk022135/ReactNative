import { useAuth } from '@/contexts/AuthContext';
import { ChefHat, ChevronDown, Crown, Shield, User, Utensils } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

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

const getRoleIcon = (role: string) => {
  switch (role) {
    case 'owner':
      return <Crown size={24} color="#ef4444" />;
    case 'admin':
      return <Shield size={24} color="#f59e0b" />;
    case 'chef':
      return <ChefHat size={24} color="#8b5cf6" />;
    case 'waiter':
      return <Utensils size={24} color="#06b6d4" />;
    default:
      return <User size={24} color="#10b981" />;
  }
};

const getRoleColor = (role: string) => {
  switch (role) {
    case 'owner':
      return '#ef4444';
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

export default function RoleHierarchyScreen() {
  const { getRoleHierarchy, user } = useAuth();
  const [hierarchy, setHierarchy] = useState<RoleHierarchy | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHierarchy();
  }, []);

  const loadHierarchy = async () => {
    try {
      const data = await getRoleHierarchy();
      setHierarchy(data);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Loading role hierarchy...</Text>
      </View>
    );
  }

  if (!hierarchy) {
    return (
      <View style={styles.centerContainer}>
        <Shield size={48} color="#64748b" />
        <Text style={styles.emptyText}>No hierarchy data available</Text>
      </View>
    );
  }

  const sortedRoles = hierarchy.roles.sort((a, b) => {
    const levelA = hierarchy.hierarchy[a]?.level || 0;
    const levelB = hierarchy.hierarchy[b]?.level || 0;
    return levelB - levelA; // Higher level first
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Shield size={32} color="#6366f1" />
        <Text style={styles.title}>Role Hierarchy</Text>
        <Text style={styles.subtitle}>
          Understanding permissions and role assignments
        </Text>
      </View>

      {/* Current User Role */}
      <View style={styles.currentRoleCard}>
        <Text style={styles.sectionTitle}>Your Role</Text>
        <View style={styles.currentRole}>
          {getRoleIcon(user?.role || 'customer')}
          <View style={styles.currentRoleInfo}>
            <Text style={styles.currentRoleName}>
              {user?.role?.toUpperCase() || 'CUSTOMER'}
            </Text>
            <Text style={styles.currentRoleDesc}>
              {hierarchy.hierarchy[user?.role || 'customer']?.description || 'Basic user'}
            </Text>
          </View>
        </View>
      </View>

      {/* Role Hierarchy */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>All Roles (Highest to Lowest)</Text>
        {sortedRoles.map((role, index) => {
          const roleData = hierarchy.hierarchy[role];
          const isCurrentRole = role === user?.role;
          
          return (
            <View key={role}>
              <View
                style={[
                  styles.roleCard,
                  isCurrentRole && styles.roleCardActive,
                ]}
              >
                <View style={styles.roleHeader}>
                  <View style={styles.roleIconContainer}>
                    {getRoleIcon(role)}
                  </View>
                  <View style={styles.roleInfo}>
                    <View style={styles.roleTitleRow}>
                      <Text style={styles.roleName}>
                        {role.toUpperCase()}
                      </Text>
                      <View
                        style={[
                          styles.levelBadge,
                          { backgroundColor: getRoleColor(role) + '20' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.levelText,
                            { color: getRoleColor(role) },
                          ]}
                        >
                          Level {roleData.level}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.roleDescription}>
                      {roleData.description}
                    </Text>

                    {/* Can Assign */}
                    {roleData.can_assign.length > 0 && (
                      <View style={styles.canAssignSection}>
                        <Text style={styles.canAssignLabel}>Can Assign:</Text>
                        <View style={styles.canAssignTags}>
                          {roleData.can_assign.map((assignableRole) => (
                            <View
                              key={assignableRole}
                              style={[
                                styles.assignableTag,
                                {
                                  backgroundColor:
                                    getRoleColor(assignableRole) + '20',
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.assignableText,
                                  { color: getRoleColor(assignableRole) },
                                ]}
                              >
                                {assignableRole}
                              </Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                  </View>
                </View>
              </View>

              {/* Arrow between roles */}
              {index < sortedRoles.length - 1 && (
                <View style={styles.arrow}>
                  <ChevronDown size={20} color="#64748b" />
                </View>
              )}
            </View>
          );
        })}
      </View>

      {/* Legend */}
      <View style={styles.legendCard}>
        <Text style={styles.legendTitle}>How It Works</Text>
        <View style={styles.legendItem}>
          <Text style={styles.legendBullet}>•</Text>
          <Text style={styles.legendText}>
            Higher level roles can assign lower level roles
          </Text>
        </View>
        <View style={styles.legendItem}>
          <Text style={styles.legendBullet}>•</Text>
          <Text style={styles.legendText}>
            You can only assign roles listed in your "Can Assign" section
          </Text>
        </View>
        <View style={styles.legendItem}>
          <Text style={styles.legendBullet}>•</Text>
          <Text style={styles.legendText}>
            You cannot change your own role
          </Text>
        </View>
        <View style={styles.legendItem}>
          <Text style={styles.legendBullet}>•</Text>
          <Text style={styles.legendText}>
            Role changes are immediate and logged
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  content: {
    padding: 20,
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
  emptyText: {
    color: '#94a3b8',
    fontSize: 16,
    marginTop: 12,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginTop: 12,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
  },
  currentRoleCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#6366f1',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  currentRole: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  currentRoleInfo: {
    flex: 1,
  },
  currentRoleName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 4,
  },
  currentRoleDesc: {
    fontSize: 14,
    color: '#94a3b8',
  },
  section: {
    marginBottom: 24,
  },
  roleCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  roleCardActive: {
    borderColor: '#6366f1',
    borderWidth: 2,
  },
  roleHeader: {
    flexDirection: 'row',
    gap: 12,
  },
  roleIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  roleInfo: {
    flex: 1,
  },
  roleTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  roleName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e2e8f0',
  },
  levelBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  levelText: {
    fontSize: 12,
    fontWeight: '600',
  },
  roleDescription: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 12,
    lineHeight: 20,
  },
  canAssignSection: {
    marginTop: 8,
  },
  canAssignLabel: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 8,
    fontWeight: '600',
  },
  canAssignTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  assignableTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  assignableText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  arrow: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  legendCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  legendTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 16,
  },
  legendItem: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  legendBullet: {
    fontSize: 16,
    color: '#6366f1',
    marginRight: 12,
    fontWeight: 'bold',
  },
  legendText: {
    flex: 1,
    fontSize: 14,
    color: '#94a3b8',
    lineHeight: 20,
  },
});
