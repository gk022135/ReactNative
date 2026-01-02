import { useAuth } from '@/contexts/AuthContext';
import { Award, Clock, TrendingDown, TrendingUp } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from 'react-native';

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

export default function PointsScreen() {
  const { user, getUserPoints } = useAuth();
  const [pointsData, setPointsData] = useState<PointsHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadPoints();
  }, []);

  const loadPoints = async () => {
    try {
      const data = await getUserPoints();
      setPointsData(data);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadPoints();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderPointItem = ({ item }: { item: PointsHistory['history'][0] }) => {
    const isPositive = item.points > 0;
    
    return (
      <View style={styles.pointItem}>
        <View style={styles.pointItemLeft}>
          <View
            style={[
              styles.pointIcon,
              { backgroundColor: isPositive ? '#10b98120' : '#ef444420' },
            ]}
          >
            {isPositive ? (
              <TrendingUp size={20} color="#10b981" />
            ) : (
              <TrendingDown size={20} color="#ef4444" />
            )}
          </View>
          <View style={styles.pointDetails}>
            <Text style={styles.pointDescription}>{item.description}</Text>
            <View style={styles.pointMeta}>
              <Clock size={14} color="#64748b" />
              <Text style={styles.pointDate}>{formatDate(item.created_at)}</Text>
            </View>
          </View>
        </View>
        <Text
          style={[
            styles.pointValue,
            { color: isPositive ? '#10b981' : '#ef4444' },
          ]}
        >
          {isPositive ? '+' : ''}{item.points}
        </Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Loading points...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Points Balance Card */}
      <View style={styles.balanceCard}>
        <View style={styles.balanceHeader}>
          <Award size={32} color="#f59e0b" />
          <Text style={styles.balanceLabel}>Your Points Balance</Text>
        </View>
        <Text style={styles.balanceValue}>
          {pointsData?.points_balance?.toLocaleString() || 0}
        </Text>
        <Text style={styles.balanceSubtext}>
          {user?.is_member ? `${user.membership_tier || 'Member'} Tier` : 'Standard Member'}
        </Text>
      </View>

      {/* Points History */}
      <View style={styles.historySection}>
        <Text style={styles.historyTitle}>Points History</Text>
        <FlatList
          data={pointsData?.history || []}
          renderItem={renderPointItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.historyList}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#6366f1"
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Award size={48} color="#64748b" />
              <Text style={styles.emptyText}>No points history yet</Text>
              <Text style={styles.emptySubtext}>
                Start ordering to earn points!
              </Text>
            </View>
          }
        />
      </View>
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
  balanceCard: {
    backgroundColor: '#1e293b',
    margin: 20,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  balanceLabel: {
    fontSize: 16,
    color: '#94a3b8',
    fontWeight: '500',
  },
  balanceValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#f59e0b',
    marginBottom: 8,
  },
  balanceSubtext: {
    fontSize: 14,
    color: '#64748b',
  },
  historySection: {
    flex: 1,
    paddingHorizontal: 20,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 16,
  },
  historyList: {
    paddingBottom: 20,
  },
  pointItem: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pointItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  pointIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  pointDetails: {
    flex: 1,
  },
  pointDescription: {
    fontSize: 15,
    color: '#e2e8f0',
    fontWeight: '500',
    marginBottom: 4,
  },
  pointMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pointDate: {
    fontSize: 13,
    color: '#64748b',
  },
  pointValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 16,
    color: '#94a3b8',
    marginTop: 16,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 8,
  },
});
