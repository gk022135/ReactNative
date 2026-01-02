import { addItemLocal } from '@/store/cartSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Minus, Plus, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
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

type CartItem = {
  id: string;
  cart_id: string;
  product_id: string;
  quantity: number;
  product?: MenuItem;
};

type OrderConfirmation = {
  visible: boolean;
  quantity: number;
  totalPrice: number;
  orderTime: string;
};

export default function SingleProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useDispatch();

  const [product, setProduct] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [orderLoading, setOrderLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [trendingProducts, setTrendingProducts] = useState<MenuItem[]>([]);
  const [orderConfirmation, setOrderConfirmation] = useState<OrderConfirmation>({
    visible: false,
    quantity: 1,
    totalPrice: 0,
    orderTime: '',
  });

  const BASE_URL =
    process.env.EXPO_PUBLI_CAPI_URL || 'http://localhost:8000';

  const getAuthToken = async () => {
    return await AsyncStorage.getItem('access_token');
  };

  const fetchProductDetails = async (productId: string) => {
    try {
      const token = await getAuthToken();

      const res = await fetch(`${BASE_URL}/products/${productId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error('Failed to load product');

      const data = await res.json();
      setProduct(data);
    } catch (error) {
      Alert.alert('Error', 'Unable to fetch product details');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTrendingProducts = async () => {
    try {
      const token = await getAuthToken();
      const res = await fetch(`${BASE_URL}/products/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      setTrendingProducts(data.slice(0, 3));
    } catch (error) {
      console.error('Error fetching trending products:', error);
    }
  };

  const formatPrice = (price: number) => {
    return `Rp ${price.toLocaleString('id-ID')}`;
  };

  const handleAddToCart = async () => {
    if (!product) return;

    setOrderLoading(true);
    try {
      const token = await getAuthToken();
      const totalPrice = product.price_idr * quantity;
      const orderTime = new Date().toLocaleString('id-ID');

      // Create cart item
      const cartItem: CartItem = {
        id: `${product.id}-${Date.now()}`,
        cart_id: '',
        product_id: product.id,
        quantity: quantity,
        product: product,
      };

      // Add to Redux store (local) - this happens immediately
      dispatch(addItemLocal(cartItem));

      // Try to sync with backend asynchronously
      try {
        const res = await fetch(`${BASE_URL}/cart/items`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            product_id: product.id,
            quantity: quantity,
          }),
        });

        if (!res.ok) {
          console.warn('Failed to sync with backend, but item saved locally');
        }
      } catch (error) {
        console.warn('Backend sync failed, using local cart:', error);
      }

      // Show payment slip confirmation
      setOrderConfirmation({
        visible: true,
        quantity: quantity,
        totalPrice: totalPrice,
        orderTime: orderTime,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to add item to cart');
      console.error(error);
    } finally {
      setOrderLoading(false);
    }
  };

  const handleConfirmOrder = () => {
    setOrderConfirmation({ ...orderConfirmation, visible: false });
    Alert.alert('Success', 'Item added to cart!', [
      {
        text: 'Continue Shopping',
        onPress: () => setQuantity(1),
      },
      {
        text: 'Go to Cart',
        onPress: () => router.push('/(tabs)/cart'),
      },
    ]);
  };

  const handleQuantityIncrease = () => {
    setQuantity(q => q + 1);
  };

  const handleQuantityDecrease = () => {
    if (quantity > 1) {
      setQuantity(q => q - 1);
    }
  };

  useEffect(() => {
    if (id) fetchProductDetails(id);
    fetchTrendingProducts();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.loader}>
        <Text style={styles.errorText}>Product not found</Text>
      </View>
    );
  }

  return (
    <>
      <ScrollView style={styles.container}>
        {/* Product Card */}
        <View style={styles.productCard}>
          <Text style={styles.productEmoji}>🍽️</Text>
          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.productDescription}>
            {product.description}
          </Text>

          <Text style={styles.productPrice}>{formatPrice(product.price_idr)}</Text>

          {/* Quantity Selector */}
          <View style={styles.quantitySection}>
            <Text style={styles.quantityLabel}>Quantity</Text>
            <View style={styles.quantityControl}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={handleQuantityDecrease}
                disabled={quantity <= 1}
              >
                <Minus size={20} color="#fff" />
              </TouchableOpacity>

              <Text style={styles.quantityValue}>{quantity}</Text>

              <TouchableOpacity
                style={styles.quantityButton}
                onPress={handleQuantityIncrease}
              >
                <Plus size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Total Price */}
          <View style={styles.totalSection}>
            <Text style={styles.totalLabel}>Total Price</Text>
            <Text style={styles.totalPrice}>{formatPrice(product.price_idr * quantity)}</Text>
          </View>

          {/* Add to Cart Button */}
          <TouchableOpacity
            style={[
              styles.orderButton,
              orderLoading && styles.buttonDisabled
            ]}
            onPress={handleAddToCart}
            disabled={orderLoading}
          >
            <Text style={styles.orderButtonText}>
              {orderLoading ? 'Adding to Cart...' : 'Add to Cart'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Trending Products */}
        {trendingProducts.length > 0 && (
          <View style={styles.trendingSection}>
            <Text style={styles.trendingTitle}>Trending Items</Text>

            {trendingProducts.slice(0, 4).map(item => (
              <TouchableOpacity 
                key={item.id} 
                style={styles.trendingItem}
                onPress={() => router.push(`/(customers)/${item.id}`)}
              >
                <Text style={styles.trendingName}>{item.name}</Text>
                <Text style={styles.trendingPrice}>{formatPrice(item.price_idr)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Payment Slip Modal */}
      <Modal
        transparent={true}
        visible={orderConfirmation.visible}
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.paymentSlip}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setOrderConfirmation({ ...orderConfirmation, visible: false })}
            >
              <X size={24} color="#fff" />
            </TouchableOpacity>

            <Text style={styles.paymentTitle}>Order Confirmation</Text>

            <View style={styles.paymentDetails}>
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Product</Text>
                <Text style={styles.paymentValue}>{product.name}</Text>
              </View>

              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Unit Price</Text>
                <Text style={styles.paymentValue}>{formatPrice(product.price_idr)}</Text>
              </View>

              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Quantity</Text>
                <Text style={styles.paymentValue}>{orderConfirmation.quantity}</Text>
              </View>

              <View style={[styles.paymentRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>Total Amount</Text>
                <Text style={styles.totalAmountValue}>{formatPrice(orderConfirmation.totalPrice)}</Text>
              </View>

              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Order Time</Text>
                <Text style={styles.paymentValue}>{orderConfirmation.orderTime}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleConfirmOrder}
            >
              <Text style={styles.confirmButtonText}>Confirm Order</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: '#e2e8f0',
  },
  productCard: {
    backgroundColor: '#1e293b',
    margin: 16,
    padding: 20,
    borderRadius: 16,
  },
  productEmoji: {
    fontSize: 64,
    marginBottom: 12,
    textAlign: 'center',
  },
  productName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 8,
    textAlign: 'center',
  },
  productDescription: {
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 16,
  },
  productPrice: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#6366f1',
    marginBottom: 20,
    textAlign: 'center',
  },
  
  // Quantity Selector Styles
  quantitySection: {
    marginVertical: 16,
    backgroundColor: '#0f172a',
    padding: 16,
    borderRadius: 12,
  },
  quantityLabel: {
    color: '#e2e8f0',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  quantityButton: {
    backgroundColor: '#6366f1',
    width: 44,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityValue: {
    color: '#e2e8f0',
    fontSize: 18,
    fontWeight: 'bold',
    minWidth: 40,
    textAlign: 'center',
  },

  // Total Section Styles
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    padding: 16,
    borderRadius: 12,
    marginVertical: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#6366f1',
  },
  totalLabel: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '600',
  },
  totalPrice: {
    color: '#10b981',
    fontSize: 20,
    fontWeight: 'bold',
  },

  // Button Styles
  orderButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginTop: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  orderButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  // Trending Section Styles
  trendingSection: {
    paddingHorizontal: 16,
    marginTop: 24,
    marginBottom: 24,
  },
  trendingTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 12,
  },
  trendingItem: {
    backgroundColor: '#1e293b',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trendingName: {
    color: '#e2e8f0',
    flex: 1,
  },
  trendingPrice: {
    color: '#6366f1',
    fontWeight: 'bold',
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  paymentSlip: {
    backgroundColor: '#1e293b',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 32,
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: 8,
    marginBottom: 12,
  },
  paymentTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 24,
    textAlign: 'center',
  },
  paymentDetails: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  totalRow: {
    borderBottomWidth: 2,
    borderBottomColor: '#6366f1',
  },
  paymentLabel: {
    color: '#94a3b8',
    fontSize: 14,
  },
  paymentValue: {
    color: '#e2e8f0',
    fontSize: 14,
    fontWeight: '600',
  },
  totalAmountValue: {
    color: '#10b981',
    fontSize: 18,
    fontWeight: 'bold',
  },
  confirmButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
