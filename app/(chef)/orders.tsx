import { CheckCircle, Clock, Flame } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type OrderItem = {
  id: string;
  orderNumber: string;
  tableNumber: number;
  items: { name: string; quantity: number; notes?: string }[];
  priority: 'high' | 'medium' | 'low';
  orderTime: string;
};

const PENDING_ORDERS: OrderItem[] = [
  {
    id: '1',
    orderNumber: 'ORD-001',
    tableNumber: 5,
    items: [
      { name: 'Margherita Pizza', quantity: 2, notes: 'Extra cheese' },
      { name: 'Caesar Salad', quantity: 1 },
    ],
    priority: 'high',
    orderTime: '10 mins ago',
  },
  {
    id: '2',
    orderNumber: 'ORD-003',
    tableNumber: 8,
    items: [
      { name: 'Burger Deluxe', quantity: 3, notes: 'No onions' },
      { name: 'French Fries', quantity: 3 },
    ],
    priority: 'high',
    orderTime: '15 mins ago',
  },
  {
    id: '3',
    orderNumber: 'ORD-005',
    tableNumber: 10,
    items: [
      { name: 'Sushi Platter', quantity: 1 },
      { name: 'Miso Soup', quantity: 2 },
    ],
    priority: 'medium',
    orderTime: '5 mins ago',
  },
  {
    id: '4',
    orderNumber: 'ORD-006',
    tableNumber: 14,
    items: [
      { name: 'Steak Medium Rare', quantity: 2, notes: 'With peppercorn sauce' },
      { name: 'Grilled Vegetables', quantity: 2 },
    ],
    priority: 'medium',
    orderTime: '3 mins ago',
  },
];

export default function ChefOrdersScreen() {
  const [orders, setOrders] = useState<OrderItem[]>(PENDING_ORDERS);

  const startPreparing = (orderId: string) => {
    setOrders(orders.filter(order => order.id !== orderId));
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#22c55e';
      default: return '#94a3b8';
    }
  };

  const getPriorityBg = (priority: string) => {
    switch (priority) {
      case 'high': return '#7f1d1d';
      case 'medium': return '#78350f';
      case 'low': return '#14532d';
      default: return '#1e293b';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerCard}>
          <Flame color="#f97316" size={24} />
          <View>
            <Text style={styles.headerNumber}>{orders.length}</Text>
            <Text style={styles.headerLabel}>Pending Orders</Text>
          </View>
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {orders.map((order) => (
          <View key={order.id} style={styles.orderCard}>
            <View style={styles.orderHeader}>
              <View style={styles.orderInfo}>
                <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                <Text style={styles.tableNumber}>Table {order.tableNumber}</Text>
                <View 
                  style={[
                    styles.priorityBadge,
                    { backgroundColor: getPriorityBg(order.priority) }
                  ]}
                >
                  <Text 
                    style={[
                      styles.priorityText,
                      { color: getPriorityColor(order.priority) }
                    ]}
                  >
                    {order.priority.toUpperCase()}
                  </Text>
                </View>
              </View>
              <View style={styles.timeContainer}>
                <Clock color="#64748b" size={14} />
                <Text style={styles.orderTime}>{order.orderTime}</Text>
              </View>
            </View>

            <View style={styles.itemsContainer}>
              {order.items.map((item, index) => (
                <View key={index} style={styles.itemCard}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemQuantity}>{item.quantity}x</Text>
                    <Text style={styles.itemName}>{item.name}</Text>
                  </View>
                  {item.notes && (
                    <Text style={styles.itemNotes}>Note: {item.notes}</Text>
                  )}
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={styles.startButton}
              onPress={() => startPreparing(order.id)}
            >
              <CheckCircle color="#fff" size={18} />
              <Text style={styles.startButtonText}>Start Preparing</Text>
            </TouchableOpacity>
          </View>
        ))}

        {orders.length === 0 && (
          <View style={styles.emptyState}>
            <CheckCircle color="#22c55e" size={48} />
            <Text style={styles.emptyText}>All caught up!</Text>
            <Text style={styles.emptySubtext}>No pending orders at the moment</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    padding: 16,
    paddingBottom: 0,
  },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  headerNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f97316',
  },
  headerLabel: {
    fontSize: 13,
    color: '#94a3b8',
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
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  orderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f97316',
  },
  tableNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#c7d2fe',
    backgroundColor: '#312e81',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  orderTime: {
    fontSize: 12,
    color: '#64748b',
  },
  itemsContainer: {
    gap: 10,
    marginBottom: 16,
  },
  itemCard: {
    backgroundColor: '#0f172a',
    padding: 12,
    borderRadius: 8,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemQuantity: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f97316',
    minWidth: 30,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#e2e8f0',
    flex: 1,
  },
  itemNotes: {
    fontSize: 12,
    color: '#fbbf24',
    marginTop: 6,
    fontStyle: 'italic',
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#f97316',
    paddingVertical: 12,
    borderRadius: 8,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 6,
  },
});
