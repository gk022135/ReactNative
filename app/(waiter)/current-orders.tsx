import { CheckCircle, Clock, User } from 'lucide-react-native';
import React, { useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

type Order = {
  id: string;
  tableNumber: number;
  customerName: string;
  items: { name: string; quantity: number; status: string }[];
  totalAmount: number;
  status: string;
  orderTime: string;
};

const HARDCODED_ORDERS: Order[] = [
  {
    id: 'ORD-001',
    tableNumber: 5,
    customerName: 'John Doe',
    items: [
      { name: 'Margherita Pizza', quantity: 2, status: 'preparing' },
      { name: 'Caesar Salad', quantity: 1, status: 'ready' },
      { name: 'Coke', quantity: 2, status: 'served' },
    ],
    totalAmount: 45.99,
    status: 'in-progress',
    orderTime: '10 mins ago',
  },
  {
    id: 'ORD-002',
    tableNumber: 3,
    customerName: 'Sarah Smith',
    items: [
      { name: 'Spaghetti Carbonara', quantity: 1, status: 'ready' },
      { name: 'Garlic Bread', quantity: 1, status: 'ready' },
      { name: 'Red Wine', quantity: 1, status: 'served' },
    ],
    totalAmount: 32.50,
    status: 'ready',
    orderTime: '5 mins ago',
  },
  {
    id: 'ORD-003',
    tableNumber: 8,
    customerName: 'Mike Johnson',
    items: [
      { name: 'Burger Deluxe', quantity: 3, status: 'preparing' },
      { name: 'French Fries', quantity: 3, status: 'preparing' },
      { name: 'Milkshake', quantity: 2, status: 'preparing' },
    ],
    totalAmount: 58.75,
    status: 'in-progress',
    orderTime: '15 mins ago',
  },
  {
    id: 'ORD-004',
    tableNumber: 12,
    customerName: 'Emma Wilson',
    items: [
      { name: 'Grilled Salmon', quantity: 1, status: 'ready' },
      { name: 'Steamed Vegetables', quantity: 1, status: 'ready' },
      { name: 'Lemon Water', quantity: 1, status: 'served' },
    ],
    totalAmount: 42.00,
    status: 'ready',
    orderTime: '3 mins ago',
  },
];

export default function CurrentOrdersScreen() {
  const [orders, setOrders] = useState<Order[]>(HARDCODED_ORDERS);

  const markAsServed = (orderId: string) => {
    setOrders(orders.map(order => 
      order.id === orderId 
        ? { ...order, status: 'served' }
        : order
    ));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'preparing': return '#f59e0b';
      case 'ready': return '#22c55e';
      case 'served': return '#6b7280';
      default: return '#94a3b8';
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'preparing': return '#fef3c7';
      case 'ready': return '#d1fae5';
      case 'served': return '#e5e7eb';
      default: return '#f1f5f9';
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {orders.map((order) => (
          <View key={order.id} style={styles.orderCard}>
            <View style={styles.orderHeader}>
              <View style={styles.orderHeaderLeft}>
                <Text style={styles.orderId}>{order.id}</Text>
                <View style={styles.tableInfo}>
                  <User color="#6366f1" size={16} />
                  <Text style={styles.tableNumber}>Table {order.tableNumber}</Text>
                </View>
              </View>
              <View style={styles.timeContainer}>
                <Clock color="#64748b" size={14} />
                <Text style={styles.orderTime}>{order.orderTime}</Text>
              </View>
            </View>

            <View style={styles.customerContainer}>
              <Text style={styles.customerLabel}>Customer:</Text>
              <Text style={styles.customerName}>{order.customerName}</Text>
            </View>

            <View style={styles.itemsContainer}>
              {order.items.map((item, index) => (
                <View key={index} style={styles.itemRow}>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemQuantity}>{item.quantity}x</Text>
                    <Text style={styles.itemName}>{item.name}</Text>
                  </View>
                  <View 
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusBgColor(item.status) }
                    ]}
                  >
                    <Text 
                      style={[
                        styles.statusText,
                        { color: getStatusColor(item.status) }
                      ]}
                    >
                      {item.status}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.orderFooter}>
              <View style={styles.totalContainer}>
                <Text style={styles.totalLabel}>Total:</Text>
                <Text style={styles.totalAmount}>${order.totalAmount.toFixed(2)}</Text>
              </View>
              {order.status !== 'served' && (
                <TouchableOpacity
                  style={[
                    styles.serveButton,
                    order.status === 'in-progress' && styles.serveButtonDisabled
                  ]}
                  onPress={() => markAsServed(order.id)}
                  disabled={order.status === 'in-progress'}
                >
                  <CheckCircle color="#fff" size={18} />
                  <Text style={styles.serveButtonText}>
                    {order.status === 'ready' ? 'Mark as Served' : 'Preparing...'}
                  </Text>
                </TouchableOpacity>
              )}
              {order.status === 'served' && (
                <View style={styles.servedBadge}>
                  <CheckCircle color="#22c55e" size={18} />
                  <Text style={styles.servedText}>Served</Text>
                </View>
              )}
            </View>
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
    alignItems: 'center',
    marginBottom: 12,
  },
  orderHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#22c55e',
  },
  tableInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#312e81',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tableNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#c7d2fe',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  orderTime: {
    fontSize: 12,
    color: '#94a3b8',
  },
  customerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 6,
  },
  customerLabel: {
    fontSize: 13,
    color: '#94a3b8',
  },
  customerName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e2e8f0',
  },
  itemsContainer: {
    marginBottom: 16,
    gap: 8,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#0f172a',
    borderRadius: 8,
  },
  itemInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  itemQuantity: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#22c55e',
    minWidth: 30,
  },
  itemName: {
    fontSize: 14,
    color: '#e2e8f0',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  totalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  totalLabel: {
    fontSize: 14,
    color: '#94a3b8',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#22c55e',
  },
  serveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#22c55e',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  serveButtonDisabled: {
    backgroundColor: '#64748b',
    opacity: 0.6,
  },
  serveButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  servedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  servedText: {
    color: '#22c55e',
    fontSize: 14,
    fontWeight: '600',
  },
});
