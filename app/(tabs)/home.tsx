import { useAppDispatch } from '@/store';
import { addToCart } from '@/store/cartSlice';
import { Product, productsApi } from '@/utils/productsApi';
import { useRouter } from 'expo-router';
import { Search, ShoppingCart, X, Zap } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

// Helper function to format IDR currency
const formatPrice = (priceIdr: number): string => {
  return `Rp ${priceIdr.toLocaleString('id-ID')}`;
};

// Get icon/emoji for product type
const getProductIcon = (type: string): string => {
  const icons: Record<string, string> = {
    drink: '🍹',
    food: '🍽️',
    package: '📦',
    line_skip: '⚡',
  };
  return icons[type.toLowerCase()] || '🍴';
};

export default function HomeScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [addingToCart, setAddingToCart] = useState<string | null>(null);
  
  const dispatch = useAppDispatch();
  const router = useRouter();
  const debouncedSearch = useDebounce(searchQuery, 300);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await productsApi.getProducts();
      setProducts(data);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProducts();
    setRefreshing(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Filter products based on search and type
  const filteredProducts = useMemo(() => {
    let filtered = products.filter((p) => p.is_active);

    // Filter by type
    if (selectedType !== 'all') {
      filtered = filtered.filter((p) => p.type === selectedType);
    }

    // Filter by search
    if (debouncedSearch) {
      const query = debouncedSearch.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.type.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [products, selectedType, debouncedSearch]);

  // Get unique product types
  const productTypes = useMemo(() => {
    const types = [...new Set(products.map((p) => p.type))];
    return ['all', ...types];
  }, [products]);

  const handleAddToCart = async (product: Product) => {
    try {
      setAddingToCart(product.id);
      await dispatch(
        addToCart({
          product_id: product.id,
          quantity: 1,
        })
      ).unwrap();
      Alert.alert('Success', `${product.name} added to cart!`);
    } catch (error: any) {
      Alert.alert('Error', error || 'Failed to add to cart');
    } finally {
      setAddingToCart(null);
    }
  };

  const handleOrderNow = async (product: Product) => {
    try {
      setAddingToCart(product.id);
      await dispatch(
        addToCart({
          product_id: product.id,
          quantity: 1,
        })
      ).unwrap();
      // Navigate to cart for immediate checkout
      router.push('/(tabs)/cart');
    } catch (error: any) {
      Alert.alert('Error', error || 'Failed to add to cart');
      setAddingToCart(null);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6366f1" />}
      >
        {/* Header Banner */}
        <View style={styles.banner}>
          <View style={styles.logoSection}>
            <Text style={styles.logoIcon}>🍽️</Text>
            <View>
              <Text style={styles.logoText}>RestaurantOS</Text>
              <Text style={styles.logoTagline}>Order Your Favorites</Text>
            </View>
          </View>
          <Text style={styles.welcomeText}>Welcome Back!</Text>
          <Text style={styles.welcomeSubtext}>Browse our menu and order now</Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Search color="#94a3b8" size={20} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search products..."
              placeholderTextColor="#64748b"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
                <X color="#94a3b8" size={20} />
              </TouchableOpacity>
            )}
          </View>
          {debouncedSearch && (
            <Text style={styles.searchResults}>
              {filteredProducts.length} result{filteredProducts.length !== 1 ? 's' : ''} found
            </Text>
          )}
        </View>

        {/* Type Filter */}
        <View style={styles.filterSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            {productTypes.map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.filterChip, selectedType === type && styles.filterChipActive]}
                onPress={() => setSelectedType(type)}
              >
                <Text style={[styles.filterChipText, selectedType === type && styles.filterChipTextActive]}>
                  {type === 'all' ? 'All' : type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Loading State */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#6366f1" />
            <Text style={styles.loadingText}>Loading products...</Text>
          </View>
        ) : (
          <>
            {/* Products Grid */}
            {filteredProducts.length > 0 ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  {debouncedSearch ? 'Search Results' : selectedType === 'all' ? 'All Products' : `${selectedType.charAt(0).toUpperCase() + selectedType.slice(1)}s`}
                </Text>
                <View style={styles.productsGrid}>
                  {filteredProducts.map((product) => (
                    <View key={product.id} style={styles.productCard}>
                      {/* Product Type Badge */}
                      <View style={styles.typeBadge}>
                        <Text style={styles.typeBadgeText}>{product.type}</Text>
                      </View>

                      {/* Product Icon */}
                      <Text style={styles.productIcon}>{getProductIcon(product.type)}</Text>

                      {/* Product Info */}
                      <Text style={styles.productName} numberOfLines={1}>
                        {product.name}
                      </Text>
                      <Text style={styles.productDescription} numberOfLines={2}>
                        {product.description}
                      </Text>

                      {/* Price */}
                      <Text style={styles.productPrice}>{formatPrice(product.price_idr)}</Text>

                      {/* Action Buttons */}
                      <View style={styles.actionButtons}>
                        <TouchableOpacity
                          style={[styles.addToCartButton, addingToCart === product.id && styles.buttonDisabled]}
                          onPress={() => handleAddToCart(product)}
                          disabled={addingToCart === product.id}
                        >
                          {addingToCart === product.id ? (
                            <ActivityIndicator size="small" color="#fff" />
                          ) : (
                            <>
                              <ShoppingCart color="#fff" size={16} />
                              <Text style={styles.addToCartButtonText}>Add</Text>
                            </>
                          )}
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.orderButton, addingToCart === product.id && styles.buttonDisabled]}
                          onPress={() => handleOrderNow(product)}
                          disabled={addingToCart === product.id}
                        >
                          <Zap color="#fff" size={16} />
                          <Text style={styles.orderButtonText}>Order</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Search color="#64748b" size={48} />
                <Text style={styles.emptyText}>No products found</Text>
                <Text style={styles.emptySubtext}>
                  {debouncedSearch ? 'Try searching with different keywords' : 'No products available at the moment'}
                </Text>
              </View>
            )}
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
  banner: {
    backgroundColor: '#1e293b',
    padding: 24,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  logoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  logoIcon: {
    fontSize: 48,
  },
  logoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6366f1',
  },
  logoTagline: {
    fontSize: 12,
    color: '#94a3b8',
    fontStyle: 'italic',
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
  searchSection: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 16,
    height: 50,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    color: '#e2e8f0',
    fontSize: 16,
  },
  clearButton: {
    padding: 4,
  },
  searchResults: {
    marginTop: 8,
    fontSize: 13,
    color: '#94a3b8',
  },
  filterSection: {
    marginTop: 16,
    paddingLeft: 16,
  },
  filterScroll: {
    gap: 8,
    paddingRight: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
  },
  filterChipActive: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8',
  },
  filterChipTextActive: {
    color: '#fff',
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
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 16,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  productCard: {
    width: '48%',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
    position: 'relative',
  },
  typeBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#334155',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    zIndex: 1,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#94a3b8',
    textTransform: 'capitalize',
  },
  productIcon: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 8,
  },
  productName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#e2e8f0',
    marginBottom: 4,
    textAlign: 'center',
  },
  productDescription: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 8,
    textAlign: 'center',
    minHeight: 32,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6366f1',
    textAlign: 'center',
    marginBottom: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 6,
  },
  addToCartButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#334155',
    paddingVertical: 10,
    borderRadius: 8,
  },
  addToCartButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  orderButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#6366f1',
    paddingVertical: 10,
    borderRadius: 8,
  },
  orderButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#94a3b8',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 6,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});
