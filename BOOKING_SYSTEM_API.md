# Booking System API Documentation

Complete guide for implementing and using the booking management system in your React Native application.

## Overview

The booking system provides comprehensive functionality for creating, managing, and viewing bookings. It includes 6 API endpoints covering:
- Customer booking creation and management
- Booking updates and cancellations
- Venue owner booking views
- Complete booking lifecycle

## Table of Contents
1. [API Endpoints](#api-endpoints)
2. [Type Definitions](#type-definitions)
3. [AuthContext Methods](#authcontext-methods)
4. [UI Screens](#ui-screens)
5. [Usage Examples](#usage-examples)
6. [Backend Requirements](#backend-requirements)
7. [Testing Guide](#testing-guide)

---

## API Endpoints

### 1. Create Booking
**Endpoint:** `POST /bookings/`

Create a new booking for a venue.

**Request:**
```typescript
{
  venue_id: string;
  booking_date: string; // Format: YYYY-MM-DD
  start_time: string; // ISO 8601 datetime
  end_time: string; // ISO 8601 datetime
  party_size: number;
  special_requests?: string;
  booking_type: string; // e.g., "night_reservation"
}
```

**Response:**
```typescript
{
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
  can_cancel: boolean;
}
```

### 2. Get User Bookings
**Endpoint:** `GET /bookings/`

Get all bookings for the current user.

**Query Parameters:**
- `status` (optional): Filter by booking status

**Response:**
```typescript
[
  {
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
    can_cancel: boolean;
  }
]
```

### 3. Get Booking Details
**Endpoint:** `GET /bookings/{booking_id}`

Get details of a specific booking.

**Path Parameters:**
- `booking_id`: Booking ID

**Response:** Same as booking object above

### 4. Update Booking
**Endpoint:** `PATCH /bookings/{booking_id}`

Update an existing booking.

**Path Parameters:**
- `booking_id`: Booking ID

**Request (all fields optional):**
```typescript
{
  booking_date?: string;
  start_time?: string;
  end_time?: string;
  party_size?: number;
  special_requests?: string;
}
```

**Response:** Updated booking object

### 5. Cancel Booking
**Endpoint:** `POST /bookings/{booking_id}/cancel`

Cancel a booking.

**Path Parameters:**
- `booking_id`: Booking ID

**Response:**
```typescript
"Booking cancelled successfully"
```

### 6. Get Venue Bookings
**Endpoint:** `GET /bookings/venue/{venue_id}`

Get all bookings for a specific venue (for venue owners).

**Path Parameters:**
- `venue_id`: Venue ID

**Query Parameters:**
- `date_from` (optional): Start date filter (YYYY-MM-DD)
- `date_to` (optional): End date filter (YYYY-MM-DD)

**Response:** Array of booking objects

---

## Type Definitions

### Booking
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
```

### CreateBookingRequest
```typescript
type CreateBookingRequest = {
  venue_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  party_size: number;
  special_requests?: string;
  booking_type: string;
};
```

### UpdateBookingRequest
```typescript
type UpdateBookingRequest = {
  booking_date?: string;
  start_time?: string;
  end_time?: string;
  party_size?: number;
  special_requests?: string;
};
```

---

## AuthContext Methods

### createBooking
```typescript
const createBooking = async (data: CreateBookingRequest): Promise<Booking>
```

**Usage:**
```typescript
const { createBooking } = useAuth();

const booking = await createBooking({
  venue_id: "venue_123",
  booking_date: "2026-01-15",
  start_time: new Date("2026-01-15T19:00:00").toISOString(),
  end_time: new Date("2026-01-15T21:00:00").toISOString(),
  party_size: 4,
  special_requests: "Window seat preferred",
  booking_type: "night_reservation"
});
```

### getUserBookings
```typescript
const getUserBookings = async (status?: string): Promise<Booking[]>
```

**Usage:**
```typescript
const { getUserBookings } = useAuth();

// Get all bookings
const allBookings = await getUserBookings();

// Get only confirmed bookings
const confirmedBookings = await getUserBookings("confirmed");
```

### getBooking
```typescript
const getBooking = async (bookingId: string): Promise<Booking>
```

**Usage:**
```typescript
const { getBooking } = useAuth();

const booking = await getBooking("booking_123");
```

### updateBooking
```typescript
const updateBooking = async (
  bookingId: string, 
  data: UpdateBookingRequest
): Promise<Booking>
```

**Usage:**
```typescript
const { updateBooking } = useAuth();

const updated = await updateBooking("booking_123", {
  party_size: 6,
  special_requests: "Birthday celebration"
});
```

### cancelBooking
```typescript
const cancelBooking = async (bookingId: string): Promise<string>
```

**Usage:**
```typescript
const { cancelBooking } = useAuth();

const message = await cancelBooking("booking_123");
```

### getVenueBookings
```typescript
const getVenueBookings = async (
  venueId: string,
  dateFrom?: string,
  dateTo?: string
): Promise<Booking[]>
```

**Usage:**
```typescript
const { getVenueBookings } = useAuth();

// Get all bookings for a venue
const bookings = await getVenueBookings("venue_123");

// Get bookings in a date range
const filteredBookings = await getVenueBookings(
  "venue_123",
  "2026-01-01",
  "2026-01-31"
);
```

---

## UI Screens

### 1. Bookings List Screen
**Location:** `app/(tabs)/bookings.tsx`

**Features:**
- Display all user bookings
- Filter by status (all, pending, confirmed, completed, cancelled)
- Pull-to-refresh
- Status-based color coding
- Navigate to booking details
- Create new booking button

**Usage:**
```tsx
import { useRouter } from 'expo-router';

// Navigate to bookings list
router.push('/(tabs)/bookings');
```

### 2. Create Booking Screen
**Location:** `app/(bookings)/create.tsx`

**Features:**
- Venue ID input
- Booking type selection (night reservation, lunch, event, private dining)
- Date picker for booking date
- Time pickers for start/end times
- Party size input
- Special requests textarea
- Form validation

**Usage:**
```tsx
// Navigate to create booking
router.push('/(bookings)/create');
```

**Required Package:**
```bash
npx expo install @react-native-community/datetimepicker
```

### 3. Booking Details Screen
**Location:** `app/(bookings)/[id].tsx`

**Features:**
- Display complete booking information
- Status badge with color coding
- Booking reference
- Date, time, party size, venue details
- Special requests display
- Edit booking button (if can_cancel)
- Cancel booking button (if can_cancel)
- Confirmation dialog for cancellation

**Usage:**
```tsx
// Navigate to booking details
router.push(`/(bookings)/${bookingId}`);
```

### 4. Edit Booking Screen
**Location:** `app/(bookings)/edit/[id].tsx`

**Features:**
- Load existing booking data
- Update date, times, party size, special requests
- Form validation
- Save/Cancel buttons

**Usage:**
```tsx
// Navigate to edit booking
router.push(`/(bookings)/edit/${bookingId}`);
```

### 5. Venue Bookings Screen (Admin)
**Location:** `app/(admin)/venue-bookings.tsx`

**Features:**
- Venue ID input
- Date range filters (from/to)
- Search functionality
- Display all venue bookings
- User ID displayed for each booking
- Refresh control

**Usage:**
```tsx
// Navigate to venue bookings (admin only)
router.push('/(admin)/venue-bookings');
```

---

## Usage Examples

### Complete Booking Flow

```typescript
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'expo-router';

export default function BookingExample() {
  const { createBooking, getUserBookings, cancelBooking } = useAuth();
  const router = useRouter();

  // Create a new booking
  const handleCreateBooking = async () => {
    try {
      const booking = await createBooking({
        venue_id: "venue_123",
        booking_date: "2026-01-20",
        start_time: new Date("2026-01-20T18:00:00").toISOString(),
        end_time: new Date("2026-01-20T20:00:00").toISOString(),
        party_size: 2,
        special_requests: "Vegetarian menu",
        booking_type: "night_reservation"
      });
      
      // Navigate to booking details
      router.push(`/(bookings)/${booking.id}`);
    } catch (error) {
      console.error('Failed to create booking:', error);
    }
  };

  // Get user's bookings
  const loadBookings = async () => {
    try {
      // Get only pending bookings
      const pending = await getUserBookings("pending");
      console.log('Pending bookings:', pending);

      // Get all bookings
      const all = await getUserBookings();
      console.log('All bookings:', all);
    } catch (error) {
      console.error('Failed to load bookings:', error);
    }
  };

  // Cancel a booking
  const handleCancelBooking = async (bookingId: string) => {
    try {
      const message = await cancelBooking(bookingId);
      console.log(message);
      
      // Refresh bookings list
      await loadBookings();
    } catch (error) {
      console.error('Failed to cancel booking:', error);
    }
  };
}
```

### Venue Owner Flow

```typescript
import { useAuth } from '@/contexts/AuthContext';

export default function VenueOwnerExample() {
  const { getVenueBookings } = useAuth();

  const loadVenueBookings = async () => {
    try {
      // Get all bookings for this week
      const today = new Date();
      const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
      
      const bookings = await getVenueBookings(
        "venue_123",
        today.toISOString().split('T')[0],
        nextWeek.toISOString().split('T')[0]
      );
      
      console.log('This week\'s bookings:', bookings);
    } catch (error) {
      console.error('Failed to load venue bookings:', error);
    }
  };
}
```

---

## Backend Requirements

### 1. Database Schema

**bookings table:**
```sql
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  venue_id UUID NOT NULL REFERENCES venues(id),
  booking_date DATE NOT NULL,
  start_time TIMESTAMP NOT NULL,
  end_time TIMESTAMP NOT NULL,
  party_size INTEGER NOT NULL CHECK (party_size > 0),
  status VARCHAR(50) DEFAULT 'pending',
  booking_reference VARCHAR(50) UNIQUE NOT NULL,
  booking_type VARCHAR(50) NOT NULL,
  special_requests TEXT,
  can_cancel BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_venue_id ON bookings(venue_id);
CREATE INDEX idx_bookings_date ON bookings(booking_date);
CREATE INDEX idx_bookings_status ON bookings(status);
```

### 2. Booking Statuses
- `pending` - Awaiting confirmation
- `confirmed` - Booking confirmed
- `completed` - Booking completed
- `cancelled` - Booking cancelled
- `no_show` - Customer didn't show up

### 3. Booking Types
- `night_reservation` - Evening dinner reservation
- `lunch_reservation` - Lunch reservation
- `event_booking` - Special event booking
- `private_dining` - Private dining room

### 4. Business Logic

**Cancel Policy:**
```python
def can_cancel_booking(booking):
    # Can't cancel if already cancelled or completed
    if booking.status in ['cancelled', 'completed']:
        return False
    
    # Can't cancel within 24 hours of booking time
    time_until_booking = booking.start_time - datetime.now()
    if time_until_booking.total_seconds() < 24 * 3600:
        return False
    
    return True
```

**Booking Reference Generation:**
```python
import random
import string

def generate_booking_reference():
    # Format: BK-XXXXXX (e.g., BK-A1B2C3)
    chars = string.ascii_uppercase + string.digits
    code = ''.join(random.choices(chars, k=6))
    return f"BK-{code}"
```

### 5. API Validation

**Create Booking:**
- Validate venue_id exists
- Check venue availability for date/time
- Validate party_size > 0
- Validate start_time < end_time
- Validate booking_date is in the future
- Generate unique booking_reference

**Update Booking:**
- Only allow updates if status is 'pending' or 'confirmed'
- Check can_cancel flag
- Validate new date/time if provided
- Check venue availability for new time

**Cancel Booking:**
- Check can_cancel flag
- Verify booking belongs to user (or user is venue owner/admin)
- Update status to 'cancelled'

### 6. Authorization

**User Permissions:**
- Users can only view/edit/cancel their own bookings
- Venue owners can view all bookings for their venues
- Admins can view all bookings

**Example Authorization Check:**
```python
def check_booking_access(user, booking, action):
    # Owner can do anything with their booking
    if booking.user_id == user.id:
        return True
    
    # Venue owner can view bookings for their venue
    if action == 'view' and user.owns_venue(booking.venue_id):
        return True
    
    # Admin can do everything
    if user.role == 'admin':
        return True
    
    return False
```

---

## Testing Guide

### 1. Unit Tests

**Test Booking Creation:**
```typescript
describe('createBooking', () => {
  it('should create a booking successfully', async () => {
    const booking = await createBooking({
      venue_id: 'test_venue',
      booking_date: '2026-01-20',
      start_time: new Date().toISOString(),
      end_time: new Date().toISOString(),
      party_size: 4,
      booking_type: 'night_reservation'
    });
    
    expect(booking.id).toBeDefined();
    expect(booking.booking_reference).toBeDefined();
    expect(booking.status).toBe('pending');
  });

  it('should fail with invalid party size', async () => {
    await expect(createBooking({
      venue_id: 'test_venue',
      booking_date: '2026-01-20',
      start_time: new Date().toISOString(),
      end_time: new Date().toISOString(),
      party_size: 0,
      booking_type: 'night_reservation'
    })).rejects.toThrow();
  });
});
```

### 2. Integration Tests

**Test Complete Booking Flow:**
```typescript
describe('Booking Flow', () => {
  it('should handle complete booking lifecycle', async () => {
    // Create booking
    const booking = await createBooking({...});
    expect(booking.status).toBe('pending');
    
    // Get booking
    const fetched = await getBooking(booking.id);
    expect(fetched.id).toBe(booking.id);
    
    // Update booking
    const updated = await updateBooking(booking.id, {
      party_size: 6
    });
    expect(updated.party_size).toBe(6);
    
    // Cancel booking
    await cancelBooking(booking.id);
    const cancelled = await getBooking(booking.id);
    expect(cancelled.status).toBe('cancelled');
  });
});
```

### 3. Manual Testing Checklist

**Customer Features:**
- [ ] Create booking with all fields
- [ ] Create booking with optional fields empty
- [ ] View all bookings
- [ ] Filter bookings by status
- [ ] View booking details
- [ ] Edit booking details
- [ ] Cancel booking
- [ ] Verify can't cancel within 24 hours
- [ ] Verify can't cancel completed booking

**Venue Owner Features:**
- [ ] View all venue bookings
- [ ] Filter by date range
- [ ] Verify can see all bookings for owned venues
- [ ] Verify can't see bookings for other venues

**Edge Cases:**
- [ ] Create booking for past date (should fail)
- [ ] Create booking with end_time < start_time (should fail)
- [ ] Create booking with party_size = 0 (should fail)
- [ ] Update cancelled booking (should fail)
- [ ] Cancel already cancelled booking (should fail)

### 4. API Testing with Postman

**Create Booking:**
```
POST {{base_url}}/bookings/
Headers:
  Authorization: Bearer {{access_token}}
  Content-Type: application/json
Body:
{
  "venue_id": "venue_123",
  "booking_date": "2026-01-20",
  "start_time": "2026-01-20T19:00:00Z",
  "end_time": "2026-01-20T21:00:00Z",
  "party_size": 4,
  "special_requests": "Window seat",
  "booking_type": "night_reservation"
}
```

**Get User Bookings:**
```
GET {{base_url}}/bookings/?status=confirmed
Headers:
  Authorization: Bearer {{access_token}}
```

**Cancel Booking:**
```
POST {{base_url}}/bookings/{{booking_id}}/cancel
Headers:
  Authorization: Bearer {{access_token}}
```

---

## Installation

### Required Dependencies

```bash
# Install DateTimePicker for date/time selection
npx expo install @react-native-community/datetimepicker
```

### Environment Configuration

Add to your `.env` file:
```bash
EXPO_PUBLIC_BASE_URL=https://your-api-url.com
```

---

## Navigation Setup

The booking screens are automatically registered in the navigation system:

**Tabs Layout:** `app/(tabs)/bookings.tsx`
**Booking Stack:** `app/(bookings)/_layout.tsx`
- create
- [id]
- edit/[id]

**Admin Stack:** `app/(admin)/_layout.tsx`
- venue-bookings

---

## Error Handling

All methods follow consistent error handling:

```typescript
try {
  await createBooking(data);
} catch (error: any) {
  // error.message contains user-friendly error message
  Alert.alert('Error', error.message);
}
```

---

## Best Practices

1. **Always validate input** before calling API methods
2. **Use date pickers** instead of manual date input
3. **Show loading states** during API calls
4. **Implement pull-to-refresh** on list screens
5. **Confirm destructive actions** (e.g., cancellation)
6. **Handle network errors** gracefully
7. **Cache booking data** when appropriate
8. **Use booking_reference** for user-friendly identification

---

## Support

For issues or questions:
1. Check this documentation
2. Review the example code in UI screens
3. Test with Postman/API client
4. Verify backend implementation matches specifications
