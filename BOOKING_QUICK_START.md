# Booking System - Quick Start Guide

Quick reference for implementing the booking system API in your React Native app.

## Installation

```bash
# Install required dependency
npx expo install @react-native-community/datetimepicker
```

## API Methods (6 Total)

### 1. Create Booking
```typescript
const { createBooking } = useAuth();

await createBooking({
  venue_id: "venue_123",
  booking_date: "2026-01-15",
  start_time: new Date().toISOString(),
  end_time: new Date().toISOString(),
  party_size: 4,
  special_requests: "Window seat",
  booking_type: "night_reservation"
});
```

### 2. Get User Bookings
```typescript
const { getUserBookings } = useAuth();

// All bookings
const bookings = await getUserBookings();

// Filtered by status
const confirmed = await getUserBookings("confirmed");
```

### 3. Get Booking Details
```typescript
const { getBooking } = useAuth();

const booking = await getBooking("booking_id");
```

### 4. Update Booking
```typescript
const { updateBooking } = useAuth();

await updateBooking("booking_id", {
  party_size: 6,
  special_requests: "Birthday celebration"
});
```

### 5. Cancel Booking
```typescript
const { cancelBooking } = useAuth();

await cancelBooking("booking_id");
```

### 6. Get Venue Bookings (Admin/Owner)
```typescript
const { getVenueBookings } = useAuth();

// All bookings
const bookings = await getVenueBookings("venue_id");

// Date range filter
const filtered = await getVenueBookings(
  "venue_id",
  "2026-01-01",
  "2026-01-31"
);
```

## UI Screens

### Bookings List
```typescript
router.push('/(tabs)/bookings');
```
Features: List all bookings, filter by status, create new

### Create Booking
```typescript
router.push('/(bookings)/create');
```
Features: Date/time pickers, venue selection, party size

### Booking Details
```typescript
router.push(`/(bookings)/${bookingId}`);
```
Features: View details, edit, cancel

### Edit Booking
```typescript
router.push(`/(bookings)/edit/${bookingId}`);
```
Features: Update date, time, party size, requests

### Venue Bookings (Admin)
```typescript
router.push('/(admin)/venue-bookings');
```
Features: View all venue bookings, date filters

## Type Definitions

```typescript
type Booking = {
  id: string;
  user_id: string;
  venue_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  party_size: number;
  status: string;
  booking_reference: string;
  booking_type: string;
  special_requests?: string;
  can_cancel: boolean;
};

type CreateBookingRequest = {
  venue_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  party_size: number;
  special_requests?: string;
  booking_type: string;
};

type UpdateBookingRequest = {
  booking_date?: string;
  start_time?: string;
  end_time?: string;
  party_size?: number;
  special_requests?: string;
};
```

## Status Values
- `pending` - Awaiting confirmation
- `confirmed` - Booking confirmed
- `completed` - Booking completed
- `cancelled` - Booking cancelled

## Booking Types
- `night_reservation` - Evening dinner
- `lunch_reservation` - Lunch
- `event_booking` - Special event
- `private_dining` - Private dining

## Navigation Structure

```
app/
  (tabs)/
    bookings.tsx          # Main bookings list
  (bookings)/
    _layout.tsx           # Booking routes layout
    create.tsx            # Create booking form
    [id].tsx              # Booking details
    edit/
      [id].tsx            # Edit booking form
  (admin)/
    venue-bookings.tsx    # Venue owner view
```

## Backend Endpoints

1. `POST /bookings/` - Create booking
2. `GET /bookings/` - Get user bookings (?status=...)
3. `GET /bookings/{id}` - Get booking details
4. `PATCH /bookings/{id}` - Update booking
5. `POST /bookings/{id}/cancel` - Cancel booking
6. `GET /bookings/venue/{venue_id}` - Get venue bookings (?date_from=...&date_to=...)

## Environment Setup

```bash
# .env
EXPO_PUBLIC_BASE_URL=https://your-api-url.com
```

## Example: Complete Flow

```typescript
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'expo-router';
import { Alert } from 'react-native';

export default function BookingFlow() {
  const { 
    createBooking, 
    getUserBookings, 
    getBooking,
    updateBooking,
    cancelBooking 
  } = useAuth();
  const router = useRouter();

  // 1. Create a booking
  const handleCreate = async () => {
    try {
      const booking = await createBooking({
        venue_id: "venue_123",
        booking_date: "2026-01-20",
        start_time: new Date("2026-01-20T19:00:00").toISOString(),
        end_time: new Date("2026-01-20T21:00:00").toISOString(),
        party_size: 4,
        booking_type: "night_reservation"
      });
      
      Alert.alert('Success', `Booking created: ${booking.booking_reference}`);
      router.push(`/(bookings)/${booking.id}`);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  // 2. Load bookings
  const handleLoadBookings = async () => {
    try {
      const allBookings = await getUserBookings();
      const pending = await getUserBookings('pending');
      console.log('All:', allBookings.length, 'Pending:', pending.length);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  // 3. View details
  const handleViewDetails = async (bookingId: string) => {
    try {
      const booking = await getBooking(bookingId);
      console.log('Booking:', booking);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  // 4. Update booking
  const handleUpdate = async (bookingId: string) => {
    try {
      await updateBooking(bookingId, {
        party_size: 6,
        special_requests: "Updated request"
      });
      Alert.alert('Success', 'Booking updated');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  // 5. Cancel booking
  const handleCancel = async (bookingId: string) => {
    try {
      await cancelBooking(bookingId);
      Alert.alert('Success', 'Booking cancelled');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };
}
```

## Error Handling

All methods throw errors that can be caught:

```typescript
try {
  await createBooking(data);
} catch (error: any) {
  // error.message contains user-friendly message
  Alert.alert('Error', error.message);
}
```

## Testing Checklist

### Customer Features
- [ ] Create booking
- [ ] View all bookings
- [ ] Filter bookings by status
- [ ] View booking details
- [ ] Edit booking
- [ ] Cancel booking

### Venue Owner Features
- [ ] View venue bookings
- [ ] Filter by date range
- [ ] See all booking details

### Validation
- [ ] Can't create past bookings
- [ ] Can't set party_size < 1
- [ ] Can't cancel within 24 hours
- [ ] Can't update cancelled bookings

## Common Issues

### DateTimePicker not showing
```bash
# Make sure it's installed
npx expo install @react-native-community/datetimepicker
```

### 404 on API calls
```bash
# Check .env file
EXPO_PUBLIC_BASE_URL=https://your-api-url.com
```

### Authorization errors
```typescript
// Ensure user is logged in
const { accessToken } = useAuth();
if (!accessToken) {
  router.replace('/(auth)/login');
}
```

## Next Steps

1. ✅ Install DateTimePicker
2. ✅ Configure EXPO_PUBLIC_BASE_URL
3. ⏳ Implement backend endpoints
4. ⏳ Test with real data
5. ⏳ Add venue selection UI
6. ⏳ Implement push notifications

## Full Documentation

See [BOOKING_SYSTEM_API.md](./BOOKING_SYSTEM_API.md) for:
- Complete API specifications
- Backend implementation guide
- Database schema
- Security considerations
- Advanced testing
