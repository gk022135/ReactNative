import { AlertCircle, CheckCircle, Clock, Users } from 'lucide-react-native';
import React from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';

const { width } = Dimensions.get('window');

type Table = {
  number: number;
  status: 'available' | 'occupied' | 'reserved';
  seats: number;
  currentGuests?: number;
  waiter?: string;
  orderAmount?: number;
};

const TABLES: Table[] = [
  { number: 1, status: 'available', seats: 2 },
  { number: 2, status: 'occupied', seats: 4, currentGuests: 3, waiter: 'You', orderAmount: 52.00 },
  { number: 3, status: 'occupied', seats: 4, currentGuests: 4, waiter: 'You', orderAmount: 32.50 },
  { number: 4, status: 'occupied', seats: 2, currentGuests: 2, waiter: 'Mark', orderAmount: 45.00 },
  { number: 5, status: 'occupied', seats: 6, currentGuests: 5, waiter: 'You', orderAmount: 45.99 },
  { number: 6, status: 'available', seats: 2 },
  { number: 7, status: 'occupied', seats: 4, currentGuests: 4, waiter: 'Mark', orderAmount: 68.50 },
  { number: 8, status: 'occupied', seats: 6, currentGuests: 6, waiter: 'You', orderAmount: 58.75 },
  { number: 9, status: 'occupied', seats: 4, currentGuests: 3, waiter: 'Sarah', orderAmount: 72.25 },
  { number: 10, status: 'available', seats: 4 },
  { number: 11, status: 'reserved', seats: 8, waiter: 'Sarah' },
  { number: 12, status: 'occupied', seats: 2, currentGuests: 1, waiter: 'You', orderAmount: 42.00 },
  { number: 13, status: 'available', seats: 4 },
  { number: 14, status: 'available', seats: 2 },
  { number: 15, status: 'occupied', seats: 4, currentGuests: 4, waiter: 'Mark', orderAmount: 38.75 },
];

export default function TablesScreen() {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return '#22c55e';
      case 'occupied': return '#f59e0b';
      case 'reserved': return '#6366f1';
      default: return '#94a3b8';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available': 
        return <CheckCircle color="#22c55e" size={18} />;
      case 'occupied': 
        return <Clock color="#f59e0b" size={18} />;
      case 'reserved': 
        return <AlertCircle color="#6366f1" size={18} />;
      default: 
        return null;
    }
  };

  const myTables = TABLES.filter(table => table.waiter === 'You');
  const otherTables = TABLES.filter(table => table.waiter !== 'You');

  const renderTable = (table: Table) => (
    <View 
      key={table.number} 
      style={[
        styles.tableCard,
        { borderColor: getStatusColor(table.status) }
      ]}
    >
      <View style={styles.tableHeader}>
        <Text style={styles.tableNumber}>Table {table.number}</Text>
        <View style={styles.statusBadge}>
          {getStatusIcon(table.status)}
          <Text 
            style={[
              styles.statusText,
              { color: getStatusColor(table.status) }
            ]}
          >
            {table.status}
          </Text>
        </View>
      </View>

      <View style={styles.tableInfo}>
        <View style={styles.infoRow}>
          <Users color="#94a3b8" size={16} />
          <Text style={styles.infoText}>
            {table.currentGuests ? `${table.currentGuests}/${table.seats}` : `${table.seats} seats`}
          </Text>
        </View>
        {table.waiter && (
          <Text style={styles.waiterText}>
            Waiter: <Text style={styles.waiterName}>{table.waiter}</Text>
          </Text>
        )}
        {table.orderAmount && (
          <Text style={styles.orderAmount}>${table.orderAmount.toFixed(2)}</Text>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Section */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{myTables.length}</Text>
            <Text style={styles.summaryLabel}>Your Tables</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>
              {TABLES.filter(t => t.status === 'available').length}
            </Text>
            <Text style={styles.summaryLabel}>Available</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>
              {TABLES.filter(t => t.status === 'occupied').length}
            </Text>
            <Text style={styles.summaryLabel}>Occupied</Text>
          </View>
        </View>

        {/* Your Tables */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Tables</Text>
          <View style={styles.tableGrid}>
            {myTables.map(renderTable)}
          </View>
        </View>

        {/* All Tables */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>All Tables</Text>
          <View style={styles.tableGrid}>
            {otherTables.map(renderTable)}
          </View>
        </View>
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
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  summaryNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#22c55e',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#94a3b8',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 12,
  },
  tableGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tableCard: {
    width: (width - 44) / 2,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 14,
    borderWidth: 2,
  },
  tableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  tableNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#e2e8f0',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  tableInfo: {
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    fontSize: 13,
    color: '#94a3b8',
  },
  waiterText: {
    fontSize: 12,
    color: '#94a3b8',
  },
  waiterName: {
    fontWeight: '600',
    color: '#e2e8f0',
  },
  orderAmount: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#22c55e',
    marginTop: 4,
  },
});
