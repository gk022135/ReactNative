import { CheckCircle, Clock, Package, XCircle } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Order = {
  id: string;
  orderNumber: string;
  date: string;
  status: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  items: { name: string; quantity: number }[];
  totalAmount: number;
};

const MY_ORDERS: Order[] = [
  {
    id: '1',
    orderNumber: 'ORD-156',
    date: 'Today, 2:30 PM',
    status: 'preparing',
    items: [
      { name: 'Margherita Pizza', quantity: 1 },
      { name: 'Caesar Salad', quantity: 1 },
      { name: 'Coke', quantity: 2 },
    ],
    totalAmount: 35.97,
  },
  {
    id: '2',
    orderNumber: 'ORD-142',
    date: 'Today, 12:15 PM',
    status: 'completed',
    items: [
      { name: 'Grilled Salmon', quantity: 1 },
      { name: 'Steamed Vegetables', quantity: 1 },
    ],
    totalAmount: 28.50,
  },
  {
    id: '3',
    orderNumber: 'ORD-138',
    date: 'Yesterday, 7:45 PM',
    status: 'completed',
    items: [
      { name: 'Beef Burger', quantity: 2 },
      { name: 'French Fries', quantity: 2 },
      { name: 'Milkshake', quantity: 1 },
    ],
    totalAmount: 42.50,
  },
  {
    id: '4',
    orderNumber: 'ORD-125',
    date: 'Dec 28, 6:20 PM',
    status: 'completed',
    items: [
      { name: 'Spaghetti Carbonara', quantity: 1 },
      { name: 'Garlic Bread', quantity: 1 },
    ],
    totalAmount: 24.99,
  },
];

export default function OrdersScreen() {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#f59e0b';
      case 'preparing': return '#6366f1';
      case 'ready': return '#22c55e';
      case 'completed': return '#64748b';
      case 'cancelled': return '#ef4444';
      default: return '#94a3b8';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': 
        return <Clock color="#f59e0b" size={18} />;
      case 'preparing': 
        return <Package color="#6366f1" size={18} />;
      case 'ready': 
      case 'completed': 
        return <CheckCircle color="#22c55e" size={18} />;
      case 'cancelled': 
        return <XCircle color="#ef4444" size={18} />;
      default: 
        return null;
    }
  };

  const getStatusText = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Order History</Text>
          <Text style={styles.headerSubtitle}>{MY_ORDERS.length} orders placed</Text>
        </View>

        {MY_ORDERS.map((order) => (
          <View key={order.id} style={styles.orderCard}>
            <View style={styles.orderHeader}>
              <View>
                <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                <Text style={styles.orderDate}>{order.date}</Text>
              </View>
              <View 
                style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(order.status) + '20' }
                ]}
              >
                {getStatusIcon(order.status)}
                <Text 
                  style={[
                    styles.statusText,
                    { color: getStatusColor(order.status) }
                  ]}
                >
                  {getStatusText(order.status)}
                </Text>
              </View>
            </View>

            <View style={styles.itemsContainer}>
              {order.items.map((item, index) => (
                <View key={index} style={styles.itemRow}>
                  <Text style={styles.itemQuantity}>{item.quantity}x</Text>
                  <Text style={styles.itemName}>{item.name}</Text>
                </View>
              ))}
            </View>

            <View style={styles.orderFooter}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalAmount}>${order.totalAmount.toFixed(2)}</Text>
            </View>

            {order.status === 'preparing' && (
              <TouchableOpacity style={styles.trackButton}>
                <Text style={styles.trackButtonText}>Track Order</Text>
              </TouchableOpacity>
            )}

            {order.status === 'completed' && (
              <TouchableOpacity style={styles.reorderButton}>
                <Text style={styles.reorderButtonText}>Reorder</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#94a3b8',
  },
  orderCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6366f1',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 12,
    color: '#94a3b8',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  itemsContainer: {
    gap: 8,
    marginBottom: 16,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#0f172a',
    borderRadius: 6,
  },
  itemQuantity: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#6366f1',
    minWidth: 25,
  },
  itemName: {
    fontSize: 13,
    color: '#cbd5e1',
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    marginBottom: 12,
  },
  totalLabel: {
    fontSize: 14,
    color: '#94a3b8',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6366f1',
  },
  trackButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  trackButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  reorderButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#6366f1',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  reorderButtonText: {
    color: '#6366f1',
    fontSize: 14,
    fontWeight: '600',
  },
});
