import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
// @ts-ignore - react-native-qrcode-svg doesn't have types
import { Download, QrCode } from 'lucide-react-native';
import QRCode from 'react-native-qrcode-svg';

type Venue = {
  id: string;
  name: string;
  address: string;
};

type QRData = {
  venue_id: string;
  table_number: string;
  venue_name: string;
};

export default function QRGeneratorScreen() {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const [tableNumber, setTableNumber] = useState('');
  const [generatedQRs, setGeneratedQRs] = useState<QRData[]>([]);
  const [loading, setLoading] = useState(false);

  const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000';

  useEffect(() => {
    fetchVenues();
  }, []);

  const getToken = async () => {
    return await AsyncStorage.getItem('access_token');
  };

  const fetchVenues = async () => {
    try {
      const token = await getToken();
      const res = await fetch(`${BASE_URL}/venues/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error('Failed to fetch venues');

      const data = await res.json();
      setVenues(data);
    } catch (error) {
      console.error('Error fetching venues:', error);
      Alert.alert('Error', 'Failed to load venues');
    }
  };

  const generateQR = () => {
    if (!selectedVenue || !tableNumber) {
      Alert.alert('Error', 'Please select a venue and enter table number');
      return;
    }

    const qrData: QRData = {
      venue_id: selectedVenue.id,
      table_number: tableNumber,
      venue_name: selectedVenue.name,
    };

    setGeneratedQRs([...generatedQRs, qrData]);
    setTableNumber('');
    Alert.alert('Success', `QR Code generated for Table ${tableNumber}`);
  };

  const generateBulkQRs = () => {
    if (!selectedVenue) {
      Alert.alert('Error', 'Please select a venue');
      return;
    }

    Alert.prompt(
      'Bulk Generate',
      'How many tables?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Generate',
          onPress: (count?: string) => {
            if (count) {
              const num = parseInt(count);
              const newQRs: QRData[] = [];
              for (let i = 1; i <= num; i++) {
                newQRs.push({
                  venue_id: selectedVenue.id,
                  table_number: `${i}`,
                  venue_name: selectedVenue.name,
                });
              }
              setGeneratedQRs([...generatedQRs, ...newQRs]);
              Alert.alert('Success', `Generated ${num} QR codes`);
            }
          },
        },
      ],
      'plain-text'
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <QrCode size={40} color="#6366f1" />
        <Text style={styles.title}>QR Code Generator</Text>
        <Text style={styles.subtitle}>Generate QR codes for your tables</Text>
      </View>

      {/* Venue Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Venue</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {venues.map((venue) => (
            <TouchableOpacity
              key={venue.id}
              style={[
                styles.venueCard,
                selectedVenue?.id === venue.id && styles.venueCardSelected,
              ]}
              onPress={() => setSelectedVenue(venue)}
            >
              <Text style={styles.venueName}>{venue.name}</Text>
              <Text style={styles.venueAddress} numberOfLines={1}>
                {venue.address}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {selectedVenue && (
        <>
          {/* Table Number Input */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Generate Single QR</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                placeholder="Table Number (e.g., 1, 2, A1)"
                placeholderTextColor="#64748b"
                value={tableNumber}
                onChangeText={setTableNumber}
              />
              <TouchableOpacity
                style={styles.generateButton}
                onPress={generateQR}
              >
                <Text style={styles.generateButtonText}>Generate</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Bulk Generate */}
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.bulkButton}
              onPress={generateBulkQRs}
            >
              <Text style={styles.bulkButtonText}>
                Generate Multiple QR Codes
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Generated QR Codes */}
      {generatedQRs.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Generated QR Codes</Text>
          <Text style={styles.hint}>
            Long press on QR code to save or share
          </Text>
          <View style={styles.qrGrid}>
            {generatedQRs.map((qr, index) => (
              <View key={index} style={styles.qrCard}>
                <View style={styles.qrWrapper}>
                  <QRCode
                    value={JSON.stringify(qr)}
                    size={150}
                    backgroundColor="#fff"
                  />
                </View>
                <Text style={styles.qrLabel}>
                  {qr.venue_name} - Table {qr.table_number}
                </Text>
                <TouchableOpacity style={styles.downloadButton}>
                  <Download size={16} color="#6366f1" />
                  <Text style={styles.downloadText}>Save</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    padding: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginTop: 12,
  },
  subtitle: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 4,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#e2e8f0',
    marginBottom: 12,
  },
  venueCard: {
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    width: 200,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  venueCardSelected: {
    borderColor: '#6366f1',
    backgroundColor: '#1e293b',
  },
  venueName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e2e8f0',
    marginBottom: 4,
  },
  venueAddress: {
    fontSize: 12,
    color: '#94a3b8',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  input: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 14,
    color: '#e2e8f0',
    fontSize: 16,
  },
  generateButton: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: 'center',
  },
  generateButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  bulkButton: {
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#6366f1',
    borderStyle: 'dashed',
  },
  bulkButtonText: {
    color: '#6366f1',
    fontWeight: '600',
    fontSize: 16,
  },
  hint: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 16,
    fontStyle: 'italic',
  },
  qrGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  qrCard: {
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    width: '48%',
  },
  qrWrapper: {
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
  },
  qrLabel: {
    fontSize: 12,
    color: '#e2e8f0',
    textAlign: 'center',
    marginBottom: 8,
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#0f172a',
    borderRadius: 6,
  },
  downloadText: {
    color: '#6366f1',
    fontSize: 12,
    fontWeight: '600',
  },
});
