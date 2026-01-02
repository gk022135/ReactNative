import { CheckCircle, Clock } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

type CompletedOrder = {
  id: string;
  orderNumber: string;
  tableNumber: number;
  items: { name: string; quantity: number }[];
  completedTime: string;
};

const COMPLETED_ORDERS: CompletedOrder[] = [
  {
    id: '1',
    orderNumber: 'ORD-095',
    tableNumber: 4,
    items: [
      { name: 'BBQ Ribs', quantity: 1 },
      { name: 'Coleslaw', quantity: 1 },
    ],
    completedTime: '10 mins ago',
  },
  {
    id: '2',
    orderNumber: 'ORD-094',
    tableNumber: 9,
    items: [
      { name: 'Seafood Pasta', quantity: 1 },
      { name: 'Bruschetta', quantity: 1 },
    ],
    completedTime: '25 mins ago',
  },
  {
    id: '3',
    orderNumber: 'ORD-093',
    tableNumber: 15,
    items: [
      { name: 'Vegetarian Pizza', quantity: 1 },
      { name: 'Greek Salad', quantity: 1 },
    ],
    completedTime: '45 mins ago',
  },
  {
    id: '4',
    orderNumber: 'ORD-092',
    tableNumber: 2,
    items: [
      { name: 'Chicken Alfredo', quantity: 2 },
      { name: 'Garlic Bread', quantity: 1 },
    ],
    completedTime: '1 hour ago',
  },
  {
    id: '5',
    orderNumber: 'ORD-091',
    tableNumber: 7,
    items: [
      { name: 'Ribeye Steak', quantity: 1 },
      { name: 'Mashed Potatoes', quantity: 1 },
    ],
    completedTime: '1.5 hours ago',
  },
];

export default function ChefCompletedScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerCard}>
          <CheckCircle color="#22c55e" size={24} />
          <View>
            <Text style={styles.headerNumber}>{COMPLETED_ORDERS.length}</Text>
            <Text style={styles.headerLabel}>Completed Today</Text>
          </View>
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {COMPLETED_ORDERS.map((order) => (
          <View key={order.id} style={styles.orderCard}>
            <View style={styles.orderHeader}>
              <View style={styles.orderInfo}>
                <CheckCircle color="#22c55e" size={18} />
                <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                <Text style={styles.tableNumber}>Table {order.tableNumber}</Text>
              </View>
              <View style={styles.timeContainer}>
                <Clock color="#64748b" size={14} />
                <Text style={styles.orderTime}>{order.completedTime}</Text>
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
    color: '#22c55e',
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
    alignItems: 'center',
    marginBottom: 12,
  },
  orderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  orderNumber: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#94a3b8',
  },
  tableNumber: {
    fontSize: 13,
    fontWeight: '600',
    color: '#c7d2fe',
    backgroundColor: '#312e81',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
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
    gap: 6,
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
    color: '#64748b',
    minWidth: 25,
  },
  itemName: {
    fontSize: 13,
    color: '#cbd5e1',
  },
});
