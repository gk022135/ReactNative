import { Coffee, IceCream, Pizza, Salad, UtensilsCrossed, Wine } from 'lucide-react-native';
import React from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

type Category = {
  id: string;
  name: string;
  icon: any;
  count: number;
  color: string;
};

const CATEGORIES: Category[] = [
  { id: '1', name: 'Pizza', icon: Pizza, count: 12, color: '#ef4444' },
  { id: '2', name: 'Salads', icon: Salad, count: 8, color: '#22c55e' },
  { id: '3', name: 'Main Course', icon: UtensilsCrossed, count: 15, color: '#f97316' },
  { id: '4', name: 'Beverages', icon: Coffee, count: 10, color: '#6366f1' },
  { id: '5', name: 'Desserts', icon: IceCream, count: 7, color: '#ec4899' },
  { id: '6', name: 'Wine & Beer', icon: Wine, count: 9, color: '#8b5cf6' },
];

export default function CategoriesScreen() {
  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Browse by Category</Text>
          <Text style={styles.headerSubtitle}>Find your favorite dishes</Text>
        </View>

        <View style={styles.grid}>
          {CATEGORIES.map((category) => {
            const IconComponent = category.icon;
            return (
              <TouchableOpacity 
                key={category.id} 
                style={[styles.categoryCard, { borderColor: category.color }]}
              >
                <View style={[styles.iconContainer, { backgroundColor: category.color + '20' }]}>
                  <IconComponent color={category.color} size={32} />
                </View>
                <Text style={styles.categoryName}>{category.name}</Text>
                <Text style={styles.categoryCount}>{category.count} items</Text>
              </TouchableOpacity>
            );
          })}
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
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#94a3b8',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  categoryCard: {
    width: (width - 48) / 2,
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 4,
  },
  categoryCount: {
    fontSize: 13,
    color: '#94a3b8',
  },
});
