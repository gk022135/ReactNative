import { CheckCircle, Clock, User } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

type CompletedOrder = {
  id: string;
  tableNumber: number;
  customerName: string;
  items: { name: string; quantity: number }[];
  totalAmount: number;
  completedTime: string;
};

const COMPLETED_ORDERS: CompletedOrder[] = [
  {
    id: 'ORD-098',
    tableNumber: 7,
    customerName: 'David Brown',
    items: [
      { name: 'Ribeye Steak', quantity: 1 },
      { name: 'Mashed Potatoes', quantity: 1 },
      { name: 'Beer', quantity: 2 },
    ],
    totalAmount: 68.50,
    completedTime: '30 mins ago',
  },
  {
    id: 'ORD-097',
    tableNumber: 2,
    customerName: 'Lisa Anderson',
    items: [
      { name: 'Chicken Alfredo', quantity: 2 },
      { name: 'Garlic Bread', quantity: 1 },
      { name: 'Iced Tea', quantity: 2 },
    ],
    totalAmount: 52.00,
    completedTime: '45 mins ago',
  },
  {
    id: 'ORD-096',
    tableNumber: 15,
    customerName: 'Tom Harris',
    items: [
      { name: 'Vegetarian Pizza', quantity: 1 },
      { name: 'Greek Salad', quantity: 1 },
      { name: 'Lemonade', quantity: 1 },
    ],
    totalAmount: 38.75,
    completedTime: '1 hour ago',
  },
  {
    id: 'ORD-095',
    tableNumber: 9,
    customerName: 'Rachel Green',
    items: [
      { name: 'Seafood Pasta', quantity: 1 },
      { name: 'Bruschetta', quantity: 1 },
      { name: 'White Wine', quantity: 2 },
    ],
    totalAmount: 72.25,
    completedTime: '1.5 hours ago',
  },
  {
    id: 'ORD-094',
    tableNumber: 4,
    customerName: 'James Miller',
    items: [
      { name: 'BBQ Ribs', quantity: 1 },
      { name: 'Coleslaw', quantity: 1 },
      { name: 'Root Beer', quantity: 1 },
    ],
    totalAmount: 45.00,
    completedTime: '2 hours ago',
  },
];

export default function CompletedOrdersScreen() {
  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {COMPLETED_ORDERS.map((order) => (
          <View key={order.id} style={styles.orderCard}>
            <View style={styles.orderHeader}>
              <View style={styles.orderHeaderLeft}>
                <CheckCircle color="#22c55e" size={20} />
                <Text style={styles.orderId}>{order.id}</Text>
                <View style={styles.tableInfo}>
                  <User color="#6366f1" size={14} />
                  <Text style={styles.tableNumber}>Table {order.tableNumber}</Text>
                </View>
              </View>
            </View>

            <View style={styles.customerContainer}>
              <Text style={styles.customerLabel}>Customer:</Text>
              <Text style={styles.customerName}>{order.customerName}</Text>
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
              <View style={styles.totalContainer}>
                <Text style={styles.totalLabel}>Total:</Text>
                <Text style={styles.totalAmount}>${order.totalAmount.toFixed(2)}</Text>
              </View>
              <View style={styles.timeContainer}>
                <Clock color="#64748b" size={14} />
                <Text style={styles.completedTime}>{order.completedTime}</Text>
              </View>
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
    gap: 8,
  },
  orderId: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#94a3b8',
  },
  tableInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#312e81',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tableNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: '#c7d2fe',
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
    marginBottom: 12,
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
    fontSize: 13,
    color: '#94a3b8',
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#64748b',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  completedTime: {
    fontSize: 12,
    color: '#64748b',
  },
});
