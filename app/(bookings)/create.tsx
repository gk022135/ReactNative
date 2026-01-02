import { useAuth } from '@/contexts/AuthContext';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { Calendar, Clock, MapPin, MessageSquare, Users, X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function CreateBookingScreen() {
  const { createBooking } = useAuth();
  const router = useRouter();

  const [formData, setFormData] = useState({
    venue_id: '',
    booking_date: new Date(),
    start_time: new Date(),
    end_time: new Date(),
    party_size: '2',
    special_requests: '',
    booking_type: 'night_reservation',
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const bookingTypes = [
    { value: 'night_reservation', label: 'Night Reservation' },
    { value: 'lunch_reservation', label: 'Lunch Reservation' },
    { value: 'event_booking', label: 'Event Booking' },
    { value: 'private_dining', label: 'Private Dining' },
  ];

  const handleCreate = async () => {
    if (!formData.venue_id.trim()) {
      Alert.alert('Validation Error', 'Please enter a venue ID');
      return;
    }

    const partySize = parseInt(formData.party_size);
    if (isNaN(partySize) || partySize < 1) {
      Alert.alert('Validation Error', 'Please enter a valid party size');
      return;
    }

    try {
      setLoading(true);

      const bookingData = {
        venue_id: formData.venue_id,
        booking_date: formData.booking_date.toISOString().split('T')[0],
        start_time: formData.start_time.toISOString(),
        end_time: formData.end_time.toISOString(),
        party_size: partySize,
        special_requests: formData.special_requests,
        booking_type: formData.booking_type,
      };

      await createBooking(bookingData);
      Alert.alert('Success', 'Booking created successfully', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Create New Booking</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <X size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Venue ID */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Venue ID *</Text>
          <View style={styles.inputContainer}>
            <MapPin size={20} color="#64748b" />
            <TextInput
              style={styles.input}
              value={formData.venue_id}
              onChangeText={(text) => setFormData({ ...formData, venue_id: text })}
              placeholder="Enter venue ID"
              placeholderTextColor="#475569"
            />
          </View>
        </View>

        {/* Booking Type */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Booking Type *</Text>
          <View style={styles.bookingTypesContainer}>
            {bookingTypes.map((type) => (
              <TouchableOpacity
                key={type.value}
                style={[
                  styles.bookingTypeButton,
                  formData.booking_type === type.value && styles.bookingTypeButtonActive,
                ]}
                onPress={() => setFormData({ ...formData, booking_type: type.value })}
              >
                <Text
                  style={[
                    styles.bookingTypeText,
                    formData.booking_type === type.value && styles.bookingTypeTextActive,
                  ]}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Booking Date */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Booking Date *</Text>
          <TouchableOpacity
            style={styles.inputContainer}
            onPress={() => setShowDatePicker(true)}
          >
            <Calendar size={20} color="#64748b" />
            <Text style={styles.inputText}>{formatDate(formData.booking_date)}</Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={formData.booking_date}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) => {
                setShowDatePicker(Platform.OS === 'ios');
                if (selectedDate) {
                  setFormData({ ...formData, booking_date: selectedDate });
                }
              }}
              minimumDate={new Date()}
            />
          )}
        </View>

        {/* Start Time */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Start Time *</Text>
          <TouchableOpacity
            style={styles.inputContainer}
            onPress={() => setShowStartTimePicker(true)}
          >
            <Clock size={20} color="#64748b" />
            <Text style={styles.inputText}>{formatTime(formData.start_time)}</Text>
          </TouchableOpacity>
          {showStartTimePicker && (
            <DateTimePicker
              value={formData.start_time}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedTime) => {
                setShowStartTimePicker(Platform.OS === 'ios');
                if (selectedTime) {
                  setFormData({ ...formData, start_time: selectedTime });
                }
              }}
            />
          )}
        </View>

        {/* End Time */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>End Time *</Text>
          <TouchableOpacity
            style={styles.inputContainer}
            onPress={() => setShowEndTimePicker(true)}
          >
            <Clock size={20} color="#64748b" />
            <Text style={styles.inputText}>{formatTime(formData.end_time)}</Text>
          </TouchableOpacity>
          {showEndTimePicker && (
            <DateTimePicker
              value={formData.end_time}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedTime) => {
                setShowEndTimePicker(Platform.OS === 'ios');
                if (selectedTime) {
                  setFormData({ ...formData, end_time: selectedTime });
                }
              }}
            />
          )}
        </View>

        {/* Party Size */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Party Size *</Text>
          <View style={styles.inputContainer}>
            <Users size={20} color="#64748b" />
            <TextInput
              style={styles.input}
              value={formData.party_size}
              onChangeText={(text) => setFormData({ ...formData, party_size: text })}
              placeholder="Number of guests"
              placeholderTextColor="#475569"
              keyboardType="number-pad"
            />
          </View>
        </View>

        {/* Special Requests */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Special Requests (Optional)</Text>
          <View style={[styles.inputContainer, styles.textAreaContainer]}>
            <MessageSquare size={20} color="#64748b" style={styles.textAreaIcon} />
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.special_requests}
              onChangeText={(text) => setFormData({ ...formData, special_requests: text })}
              placeholder="Any special requests or dietary requirements..."
              placeholderTextColor="#475569"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.back()}
            disabled={loading}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.createButton, loading && styles.createButtonDisabled]}
            onPress={handleCreate}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.createButtonText}>Create Booking</Text>
            )}
          </TouchableOpacity>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  closeButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  input: {
    flex: 1,
    color: '#ffffff',
    fontSize: 16,
  },
  inputText: {
    flex: 1,
    color: '#ffffff',
    fontSize: 16,
  },
  textAreaContainer: {
    alignItems: 'flex-start',
  },
  textAreaIcon: {
    marginTop: 2,
  },
  textArea: {
    minHeight: 100,
    paddingTop: 0,
  },
  bookingTypesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  bookingTypeButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
  },
  bookingTypeButtonActive: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  bookingTypeText: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '600',
  },
  bookingTypeTextActive: {
    color: '#ffffff',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#1e293b',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  cancelButtonText: {
    color: '#94a3b8',
    fontSize: 16,
    fontWeight: '600',
  },
  createButton: {
    flex: 1,
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  createButtonDisabled: {
    opacity: 0.5,
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
