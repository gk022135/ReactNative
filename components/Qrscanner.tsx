import AsyncStorage from '@react-native-async-storage/async-storage';
import { BarCodeScanner } from 'expo-barcode-scanner';
import { useRouter } from 'expo-router';
import { Camera, X } from 'lucide-react-native';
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

type QRPayload = {
  venue_id: string;
  table_number: string;
  venue_name: string;
};

type Product = {
  id: string;
  name: string;
  description: string;
  price_idr: number;
  type: string;
  is_active: boolean;
};

export default function QRScanner() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [tableInfo, setTableInfo] = useState<QRPayload | null>(null);
  const [menuItems, setMenuItems] = useState<Product[]>([]);
  const router = useRouter();

  const BASE_URL =
    process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000';

  useEffect(() => {
    (async () => {
      const { status } =
        await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const getToken = async () => {
    return await AsyncStorage.getItem('access_token');
  };

  const fetchMenuItems = async (venueId: string) => {
    try {
      const token = await getToken();
      const res = await fetch(`${BASE_URL}/products/?venue_id=${venueId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error('Failed to fetch menu');

      const data = await res.json();
      setMenuItems(data.filter((item: Product) => item.is_active));
    } catch (error) {
      console.error('Error fetching menu:', error);
      Alert.alert('Error', 'Failed to load menu items');
    }
  };

  const handleQRScanned = async ({ data }: { data: string }) => {
    try {
      setScanned(true);
      setLoading(true);

      // Parse QR payload
      const parsed: QRPayload = JSON.parse(data);

      if (!parsed.venue_id || !parsed.table_number) {
        throw new Error('Invalid QR Code');
      }

      setTableInfo(parsed);

      // Fetch menu for this venue
      await fetchMenuItems(parsed.venue_id);

      // Save table booking info locally
      await AsyncStorage.setItem('current_table', JSON.stringify(parsed));

      setShowMenu(true);

      Alert.alert(
        'Success',
        `Scanned ${parsed.venue_name} - Table ${parsed.table_number}\nView menu to start ordering!`
      );
    } catch (error: any) {
      console.error('QR Scan Error:', error);
      Alert.alert('Error', error.message || 'Invalid QR code');
      setScanned(false);
    } finally {
      setLoading(false);
    }
  };

  const handleBookTable = async () => {
    if (!tableInfo) return;

    try {
      setLoading(true);
      const token = await getToken();

      const bookRes = await fetch(`${BASE_URL}/bookings/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          venue_id: tableInfo.venue_id,
          table_number: tableInfo.table_number,
          status: 'confirmed',
        }),
      });

      if (!bookRes.ok) throw new Error('Table booking failed');

      Alert.alert('Success', 'Table booked successfully!', [
        {
          text: 'View Menu',
          onPress: () => {
            setShowMenu(false);
            router.push('/(customers)/home');
          },
        },
      ]);
    } catch (error: any) {
      console.error('Booking Error:', error);
      Alert.alert('Error', error.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return `Rp ${price.toLocaleString('id-ID')}`;
  };

  if (hasPermission === null) {
    return <ActivityIndicator size="large" />;
  }

  if (hasPermission === false) {
    return <Text>No camera permission</Text>;
  }

  return (
    <View style={styles.container}>
      <BarCodeScanner
        onBarCodeScanned={scanned ? undefined : handleQRScanned}
        style={StyleSheet.absoluteFillObject}
      />

      <View style={styles.overlay}>
        <View style={styles.scanFrame}>
          <View style={styles.cornerTL} />
          <View style={styles.cornerTR} />
          <View style={styles.cornerBL} />
          <View style={styles.cornerBR} />
        </View>

        <Text style={styles.scanText}>
          <Camera size={20} color="#fff" /> Scan Table QR Code
        </Text>

        {loading && (
          <ActivityIndicator size="large" color="#6366f1" />
        )}

        {scanned && !loading && (
          <TouchableOpacity
            style={styles.rescanButton}
            onPress={() => setScanned(false)}
          >
            <Text style={styles.rescanText}>Scan Again</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Menu Modal */}
      <Modal
        visible={showMenu}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {tableInfo?.venue_name}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setShowMenu(false);
                  setScanned(false);
                }}
              >
                <X size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            <Text style={styles.tableInfo}>
              Table {tableInfo?.table_number}
            </Text>

            <ScrollView style={styles.menuList}>
              <Text style={styles.sectionTitle}>Available Menu</Text>
              {menuItems.map((item) => (
                <View key={item.id} style={styles.menuItem}>
                  <View style={styles.menuItemInfo}>
                    <Text style={styles.menuItemName}>{item.name}</Text>
                    <Text style={styles.menuItemDesc} numberOfLines={2}>
                      {item.description}
                    </Text>
                    <Text style={styles.menuItemType}>{item.type}</Text>
                  </View>
                  <Text style={styles.menuItemPrice}>
                    {formatPrice(item.price_idr)}
                  </Text>
                </View>
              ))}
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.bookButton}
                onPress={handleBookTable}
                disabled={loading}
              >
                <Text style={styles.bookButtonText}>
                  {loading ? 'Booking...' : 'Book Table & Order'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 250,
    height: 250,
    position: 'relative',
  },
  cornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 40,
    height: 40,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderColor: '#6366f1',
  },
  cornerTR: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 40,
    height: 40,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderColor: '#6366f1',
  },
  cornerBL: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderColor: '#6366f1',
  },
  cornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderColor: '#6366f1',
  },
  scanText: {
    color: '#fff',
    fontSize: 18,
    marginTop: 32,
    fontWeight: '600',
  },
  rescanButton: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 24,
  },
  rescanText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1e293b',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e2e8f0',
  },
  tableInfo: {
    color: '#94a3b8',
    fontSize: 16,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  menuList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginVertical: 12,
  },
  menuItem: {
    backgroundColor: '#0f172a',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuItemInfo: {
    flex: 1,
    marginRight: 12,
  },
  menuItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e2e8f0',
    marginBottom: 4,
  },
  menuItemDesc: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 4,
  },
  menuItemType: {
    fontSize: 12,
    color: '#6366f1',
    textTransform: 'uppercase',
  },
  menuItemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10b981',
  },
  modalActions: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  bookButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
