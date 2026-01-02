# Booking System - Installation & Setup Guide

Complete setup instructions for the booking system.

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- React Native development environment

## Step 1: Install Dependencies

```bash
# Install DateTimePicker for date/time selection
npx expo install @react-native-community/datetimepicker
```

**Why:** DateTimePicker provides native date and time picker interfaces for iOS and Android, essential for the booking form.

## Step 2: Environment Configuration

Create or update your `.env` file:

```bash
# .env
EXPO_PUBLIC_BASE_URL=https://your-api-url.com
```

Replace `https://your-api-url.com` with your actual backend API URL.

**Example:**
```bash
EXPO_PUBLIC_BASE_URL=https://api.yourapp.com
EXPO_PUBLIC_BASE_URL=http://localhost:8000
EXPO_PUBLIC_BASE_URL=https://api-staging.yourapp.com
```

## Step 3: Verify Installation

Run the app to verify all components load correctly:

```bash
# Start the development server
npm start

# Choose your platform:
# - Press 'i' for iOS
# - Press 'a' for Android
# - Press 'w' for web
```

Navigate to `/(tabs)/bookings` to verify the bookings screen appears in the bottom tab navigation.

## Step 4: Backend Setup

### Create API Endpoints

Implement all 6 booking endpoints on your backend:

```
POST   /bookings/                    - Create booking
GET    /bookings/                    - Get user bookings
GET    /bookings/{booking_id}        - Get booking details
PATCH  /bookings/{booking_id}        - Update booking
POST   /bookings/{booking_id}/cancel - Cancel booking
GET    /bookings/venue/{venue_id}    - Get venue bookings
```

### Database Schema

Create the `bookings` table:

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

### Authentication

All booking endpoints require JWT authentication:

```python
# Check Authorization header
Authorization: Bearer {access_token}
```

### Validation Rules

1. **Date/Time Validation:**
   - `booking_date` must be in the future
   - `start_time` must be before `end_time`
   - No double-bookings at same venue/time

2. **Business Logic:**
   - Only users can cancel their own bookings
   - Venue owners can view their venue's bookings
   - Admins can view all bookings
   - Can't cancel within 24 hours of booking
   - Can't cancel completed/already cancelled bookings

3. **Input Validation:**
   - `party_size` must be > 0
   - `venue_id` must exist
   - `booking_type` must be valid

## Step 5: Testing

### Test the Complete Flow

```bash
# 1. Login
Login with test account

# 2. Navigate to Bookings
Tap "Bookings" tab

# 3. Create a booking
Tap "+" button → Fill form → Create

# 4. Verify booking appears
Check bookings list

# 5. Edit booking
Tap booking → Edit → Save

# 6. Cancel booking
Tap booking → Cancel → Confirm
```

### Test Admin Features

```bash
# 1. Login as admin
Use admin credentials

# 2. Navigate to admin panel
Tap Account → Admin Panel

# 3. View venue bookings
Tap Admin → Venue Bookings
Enter venue ID → Search

# 4. Check bookings
Verify all bookings display correctly
```

### Postman Testing

Create a Postman collection for testing:

```
POST /bookings/
{
  "venue_id": "venue_123",
  "booking_date": "2026-01-20",
  "start_time": "2026-01-20T19:00:00Z",
  "end_time": "2026-01-20T21:00:00Z",
  "party_size": 4,
  "special_requests": "Window seat",
  "booking_type": "night_reservation"
}

GET /bookings/
GET /bookings/?status=confirmed
GET /bookings/{booking_id}
GET /bookings/venue/{venue_id}?date_from=2026-01-01&date_to=2026-01-31

PATCH /bookings/{booking_id}
{
  "party_size": 6
}

POST /bookings/{booking_id}/cancel
```

## Step 6: Configuration Options

### Customize Booking Types

Edit `app/(bookings)/create.tsx` to add custom booking types:

```typescript
const bookingTypes = [
  { value: 'night_reservation', label: 'Night Reservation' },
  { value: 'lunch_reservation', label: 'Lunch Reservation' },
  { value: 'event_booking', label: 'Event Booking' },
  { value: 'private_dining', label: 'Private Dining' },
  // Add more types here
];
```

### Customize Status Colors

Edit `app/(tabs)/bookings.tsx` to change status colors:

```typescript
const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'confirmed':
      return '#10b981';  // Green
    case 'pending':
      return '#f59e0b';  // Amber
    case 'cancelled':
      return '#ef4444';  // Red
    case 'completed':
      return '#6366f1';  // Indigo
    default:
      return '#64748b';  // Gray
  }
};
```

### Customize Theme

Global theme colors are defined in:
- Background: `#0f172a`
- Cards: `#1e293b`
- Borders: `#334155`
- Primary: `#6366f1`
- Text: `#ffffff`

All files use these colors consistently.

## Troubleshooting

### Issue: DateTimePicker not showing

**Solution:**
```bash
# Reinstall the package
npx expo install @react-native-community/datetimepicker

# Clear cache
npm start -- --clear
```

### Issue: 404 errors on API calls

**Solution:**
1. Verify `.env` file has correct `EXPO_PUBLIC_BASE_URL`
2. Check API endpoints are implemented on backend
3. Test endpoints with Postman
4. Check network tab in browser dev tools

### Issue: Unauthorized (401) errors

**Solution:**
1. Verify user is logged in
2. Check access token is valid
3. Verify JWT token format: `Bearer {token}`
4. Test token in Postman Authorization tab

### Issue: Booking creation fails with validation error

**Solution:**
1. Verify all required fields are filled
2. Check `start_time` is before `end_time`
3. Verify `party_size` is a positive number
4. Check `booking_date` is in the future
5. Verify venue exists on backend

### Issue: Can't see venue bookings (admin)

**Solution:**
1. Verify user is admin or venue owner
2. Enter correct `venue_id`
3. Verify venue has bookings
4. Try without date filters first

## Performance Optimization

### Image Loading

If using custom images for venues:
```bash
npx expo install expo-image
```

### List Performance

The bookings list uses FlatList for optimal performance:
- Lazy rendering
- Horizontal scroll optimization
- Memory efficient

### Date Handling

Use native DateTimePicker instead of custom date inputs for:
- Better performance
- Native look and feel
- Proper timezone handling

## Security Considerations

1. **Never store sensitive data in AsyncStorage:**
   - Store only JWT tokens
   - Never store passwords
   - Never store payment info

2. **Validate on backend:**
   - Client validation is for UX
   - Always validate on server
   - Check permissions server-side

3. **HTTPS Only:**
   - All API calls should use HTTPS
   - Never log sensitive data
   - Use secure token storage

4. **Rate Limiting:**
   - Implement rate limiting on backend
   - Prevent booking spam
   - Limit API calls per user

## Production Deployment

### Before Deploy

- [ ] Update `EXPO_PUBLIC_BASE_URL` to production
- [ ] Test all endpoints with production API
- [ ] Verify authentication works
- [ ] Test error handling
- [ ] Check performance with real data
- [ ] Security audit

### Build for Production

```bash
# iOS
eas build --platform ios --auto-submit

# Android
eas build --platform android

# Or local build
expo build:ios
expo build:android
```

### Monitoring

Add error tracking:
```bash
npm install @sentry/react-native
```

Monitor:
- API response times
- Error rates
- User actions
- Crash reports

## Next Steps

1. ✅ Install dependencies
2. ✅ Configure environment
3. ⏳ Implement backend endpoints
4. ⏳ Test complete flow
5. ⏳ Deploy to production

## Support

### Documentation
- See `BOOKING_SYSTEM_API.md` for complete API reference
- See `BOOKING_QUICK_START.md` for quick code examples
- See `API_IMPLEMENTATION_SUMMARY.md` for full system overview

### Testing
- Use Postman for API testing
- Test on both iOS and Android
- Test with different network speeds
- Test error scenarios

### Debugging
- Check console logs in Expo DevTools
- Use React DevTools browser extension
- Check network tab for API calls
- Verify token in AsyncStorage

## Common Command Reference

```bash
# Start development
npm start

# Run on iOS
npm start -- --ios

# Run on Android
npm start -- --android

# Install dependency
npx expo install package-name

# Clear cache
npm start -- --clear

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android
```

## Version Compatibility

- React Native: 0.81.5+
- Expo: 54.0.30+
- React: 19.1.0+
- Node.js: 16+

## License

This implementation is provided as-is for your project.
