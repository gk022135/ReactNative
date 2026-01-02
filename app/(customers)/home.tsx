import { addItemLocal } from '@/store/cartSlice';
import { router } from 'expo-router';
import { Zap } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useDispatch } from 'react-redux';

type MenuItem = {
  id: string;
  venue_id: string;
  type: string;
  name: string;
  description: string;
  price_idr: number;
  is_active: boolean;
};

const formatPrice = (price: number) => {
  return `Rp ${price.toLocaleString('id-ID')}`;
};

const getEmojiByType = (type: string) => {
  switch (type) {
    case 'veg':
      return '🥗';
    case 'non_veg':
      return '🍗';
    case 'drink':
      return '🍹';
    case 'food':
      return '🍽️';
    case 'package':
      return '📦';
    case 'line_skip':
      return '⚡';
    default:
      return '🍴';
  }
};

export default function HomeScreen() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState<string | null>(null);

  const dispatch = useDispatch();

  const BASE_URL =
    process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000';

  const getProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}/products/`);
      const data = await res.json();
      setItems(data.filter((item: MenuItem) => item.is_active));
    } catch (error) {
      console.error('Error fetching products:', error);
      Alert.alert('Error', 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProducts();
  }, []);

  const handleAddToCart = async (item: MenuItem) => {
    try {
      setAddingToCart(item.id);
      // Use local synchronous action for immediate UI update
      dispatch(
        addItemLocal({
          id: `${item.id}-${Date.now()}`,
          cart_id: '',
          product_id: item.id,
          quantity: 1,
          product: {
            id: item.id,
            name: item.name,
            description: item.description,
            price_idr: item.price_idr,
            type: item.type,
            venue_id: item.venue_id,
          },
        })
      );
      Alert.alert('Success', `${item.name} added to cart!`);
    } catch (error) {
      Alert.alert('Error', 'Failed to add to cart');
    } finally {
      setAddingToCart(null);
    }
  };

  const singleProductPage = (item: MenuItem) => {
    router.push(`/(customers)/${item.id}`);
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Banner */}
        <View style={styles.banner}>
          <Text style={styles.welcomeText}>Welcome Back!</Text>
          <Text style={styles.welcomeSubtext}>
            What would you like to eat today?
          </Text>
        </View>

        {/* Loading State */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#6366f1" />
            <Text style={styles.loadingText}>Loading products...</Text>
          </View>
        ) : (
          <>
            {/* Popular Section */}
            {items.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Popular Items</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                  {items.slice(0, 5).map(item => (
                    <TouchableOpacity key={item.id} style={styles.popularCard}>
                      <Text style={styles.itemEmoji}>
                        {getEmojiByType(item.type)}
                      </Text>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <Text style={styles.itemPrice}>
                        {formatPrice(item.price_idr)}
                      </Text>
                      <TouchableOpacity 
                        style={[styles.popularAddButton, addingToCart === item.id && styles.buttonDisabled]}
                        onPress={() => handleAddToCart(item)}
                        disabled={addingToCart === item.id}
                      >
                        {addingToCart === item.id ? (
                          <ActivityIndicator size="small" color="#fff" />
                        ) : (
                          <Text style={styles.popularAddButtonText}>+</Text>
                        )}
                      </TouchableOpacity>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* All Menu */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Menu</Text>

              {items.map(item => (
                <View key={item.id} style={styles.menuCard}>
                  <View style={styles.menuRow}>
                    <Text style={styles.menuEmoji}>
                      {getEmojiByType(item.type)}
                    </Text>

                    <View style={styles.menuInfo}>
                      <Text style={styles.menuName}>{item.name}</Text>
                      <Text
                        style={styles.menuDescription}
                        numberOfLines={2}
                      >
                        {item.description}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.menuFooter}>
                    <Text style={styles.menuPrice}>
                      {formatPrice(item.price_idr)}
                    </Text>

                    <TouchableOpacity
                      style={[
                        styles.addButton,
                        addingToCart === item.id && styles.buttonDisabled,
                      ]}
                      disabled={addingToCart === item.id}
                      onPress={() => handleAddToCart(item)}
                    >
                      {addingToCart === item.id ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <>
                          
                        </>
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity onPress = { ()=>{singleProductPage(item)}} >
                        <Zap size={16} color="#fff" />
                          <Text style={styles.addButtonText}>Order</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          </>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#94a3b8',
  },
  banner: {
    backgroundColor: '#1e293b',
    padding: 24,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 6,
  },
  welcomeSubtext: {
    fontSize: 14,
    color: '#94a3b8',
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e2e8f0',
  },
  horizontalScroll: {
    paddingRight: 16,
    gap: 12,
  },
  popularCard: {
    width: 140,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#6366f1',
    position: 'relative',
  },
  popularBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#6366f1',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  popularBadgeText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#fff',
  },
  itemEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e2e8f0',
    textAlign: 'center',
    marginBottom: 6,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 6,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fbbf24',
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6366f1',
  },
  menuGrid: {
    gap: 12,
  },
  menuCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  menuRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  menuCardContent: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  menuEmoji: {
    fontSize: 56,
  },
  menuInfo: {
    flex: 1,
  },
  menuName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 4,
  },
  menuDescription: {
    fontSize: 13,
    color: '#94a3b8',
    marginBottom: 8,
  },
  menuFooter: {
    flexDirection: 'row',
    gap: 12,
  },
  menuRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  menuRatingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fbbf24',
  },
  menuTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  menuTimeText: {
    fontSize: 12,
    color: '#94a3b8',
  },
  menuPriceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  menuPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6366f1',
    flex: 1,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#6366f1',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  popularAddButton: {
    marginTop: 8,
    backgroundColor: '#6366f1',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  popularAddButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});

