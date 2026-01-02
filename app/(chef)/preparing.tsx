import { CheckCircle, Clock } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type PreparingOrder = {
  id: string;
  orderNumber: string;
  tableNumber: number;
  items: { name: string; quantity: number; status: 'preparing' | 'done' }[];
  startedTime: string;
};

const PREPARING_ORDERS: PreparingOrder[] = [
  {
    id: '1',
    orderNumber: 'ORD-002',
    tableNumber: 3,
    items: [
      { name: 'Spaghetti Carbonara', quantity: 1, status: 'preparing' },
      { name: 'Garlic Bread', quantity: 1, status: 'done' },
    ],
    startedTime: '5 mins ago',
  },
  {
    id: '2',
    orderNumber: 'ORD-004',
    tableNumber: 12,
    items: [
      { name: 'Grilled Salmon', quantity: 1, status: 'preparing' },
      { name: 'Steamed Vegetables', quantity: 1, status: 'preparing' },
    ],
    startedTime: '8 mins ago',
  },
];

export default function PreparingScreen() {
  const [orders, setOrders] = useState<PreparingOrder[]>(PREPARING_ORDERS);

  const toggleItemStatus = (orderId: string, itemIndex: number) => {
    setOrders(orders.map(order => {
      if (order.id === orderId) {
        const newItems = [...order.items];
        newItems[itemIndex] = {
          ...newItems[itemIndex],
          status: newItems[itemIndex].status === 'preparing' ? 'done' : 'preparing'
        };
        return { ...order, items: newItems };
      }
      return order;
    }));
  };

  const markOrderReady = (orderId: string) => {
    setOrders(orders.filter(order => order.id !== orderId));
  };

  const isOrderComplete = (order: PreparingOrder) => {
    return order.items.every(item => item.status === 'done');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerCard}>
          <Clock color="#f97316" size={24} />
          <View>
            <Text style={styles.headerNumber}>{orders.length}</Text>
            <Text style={styles.headerLabel}>In Progress</Text>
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
              </View>
              <View style={styles.timeContainer}>
                <Clock color="#f97316" size={14} />
                <Text style={styles.orderTime}>{order.startedTime}</Text>
              </View>
            </View>

            <View style={styles.itemsContainer}>
              {order.items.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.itemCard,
                    item.status === 'done' && styles.itemCardDone
                  ]}
                  onPress={() => toggleItemStatus(order.id, index)}
                >
                  <View style={styles.itemHeader}>
                    <Text style={[
                      styles.itemQuantity,
                      item.status === 'done' && styles.itemTextDone
                    ]}>
                      {item.quantity}x
                    </Text>
                    <Text style={[
                      styles.itemName,
                      item.status === 'done' && styles.itemTextDone
                    ]}>
                      {item.name}
                    </Text>
                    {item.status === 'done' && (
                      <CheckCircle color="#22c55e" size={18} />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[
                styles.readyButton,
                !isOrderComplete(order) && styles.readyButtonDisabled
              ]}
              onPress={() => markOrderReady(order.id)}
              disabled={!isOrderComplete(order)}
            >
              <CheckCircle color="#fff" size={18} />
              <Text style={styles.readyButtonText}>
                {isOrderComplete(order) ? 'Mark as Ready' : 'Complete all items first'}
              </Text>
            </TouchableOpacity>
          </View>
        ))}

        {orders.length === 0 && (
          <View style={styles.emptyState}>
            <Clock color="#94a3b8" size={48} />
            <Text style={styles.emptyText}>No orders in progress</Text>
            <Text style={styles.emptySubtext}>Start preparing orders from the Active Orders tab</Text>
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
    alignItems: 'center',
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
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  orderTime: {
    fontSize: 12,
    color: '#f97316',
  },
  itemsContainer: {
    gap: 10,
    marginBottom: 16,
  },
  itemCard: {
    backgroundColor: '#0f172a',
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#f97316',
  },
  itemCardDone: {
    backgroundColor: '#14532d',
    borderColor: '#22c55e',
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
  itemTextDone: {
    color: '#22c55e',
  },
  readyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#22c55e',
    paddingVertical: 12,
    borderRadius: 8,
  },
  readyButtonDisabled: {
    backgroundColor: '#64748b',
    opacity: 0.5,
  },
  readyButtonText: {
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
    textAlign: 'center',
  },
});
