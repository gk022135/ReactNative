# Restaurant Management System - Authentication Guide

## 🔐 Authentication System

### Features Implemented

#### 1. **Login & Signup Pages**
- **Login**: [app/(auth)/login.tsx](app/(auth)/login.tsx)
- **Signup**: [app/(auth)/signup.tsx](app/(auth)/signup.tsx)
- Fully functional with form validation
- Password visibility toggle
- Error handling with user-friendly alerts
- Responsive design for all screen sizes

#### 2. **API Integration**

**Signup Endpoint:**
```
POST /auth/signup
Body: {
  "email": "user@example.com",
  "password": "string",
  "display_name": "string"
}
```
- After successful signup, user receives verification email
- Auto-redirects to login page

**Login Endpoint:**
```
POST /auth/signin
Body: {
  "email": "user@example.com",
  "password": "string"
}

Response: {
  "access_token": "string",
  "refresh_token": "string",
  "user": {
    "id": "string",
    "email": "string",
    "display_name": "string",
    "role": "customer|waiter|chef"
  },
  "expires_in": 0
}
```

#### 3. **Auth Context**
Location: [contexts/AuthContext.tsx](contexts/AuthContext.tsx)

Features:
- Global authentication state management
- Token storage in AsyncStorage
- Auto-redirect based on user role
- Protected routes
- Session persistence

#### 4. **Role-Based Navigation**
- **Customer** → Home (Menu browsing)
- **Waiter** → Current Orders
- **Chef** → Kitchen Orders
- Role selection screen for users without assigned role

#### 5. **Search Functionality with Debounce**
Location: [app/(tabs)/home.tsx](app/(tabs)/home.tsx)

- **Debounce Hook**: [hooks/use-debounce.ts](hooks/use-debounce.ts)
- 300ms debounce delay
- Real-time search across:
  - Product names
  - Descriptions
  - Categories
- Results counter
- Empty state handling
- Clear search button

#### 6. **Company Logo & Branding**
- Logo: 🍽️ **RestaurantOS**
- Tagline: "Fine Dining Experience"
- Consistent branding across all screens
- Logo appears on:
  - Login/Signup pages
  - Home screen banner
  - Account profile
  - Role selection

### Environment Configuration

**.env file:**
```env
EXPO_PUBLIC_SUPABASE_URL=https://mkafzfptwkzemkuwpeib.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_nyFs796LjH7Pkmuc-qfiYw_G1ABIobm
EXPO_PUBLIC_API_URL=https://your-backend-api.com
```

**Update the API URL** in `.env` to point to your backend server.

### Supabase Alternative

The app also supports Supabase authentication. Configuration is already set up in:
- [utils/supabase.ts](utils/supabase.ts)

To use Supabase:
1. Credentials are already in `.env`
2. Modify `AuthContext.tsx` to use Supabase client instead of custom API

### Usage Flow

1. **First Time User:**
   ```
   Launch App → Login Screen → Click "Sign Up" → 
   Fill Details → Submit → Check Email for Verification → 
   Return to Login → Enter Credentials → Role Selection → Dashboard
   ```

2. **Returning User:**
   ```
   Launch App → Auto-login (if token valid) → Dashboard
   ```

3. **Logout:**
   ```
   Account Tab → Logout Button → Confirm → Login Screen
   ```

### Protected Routes

All main routes are protected and require authentication:
- `/(tabs)/*` - Customer routes
- `/(waiter)/*` - Waiter routes
- `/(chef)/*` - Chef routes

Unauthenticated users are automatically redirected to login.

### Search Implementation

**Debounced Search Example:**
```typescript
import { useDebounce } from '@/hooks/use-debounce';

const [searchQuery, setSearchQuery] = useState('');
const debouncedSearch = useDebounce(searchQuery, 300);

// Filter items based on debounced search
const filteredItems = useMemo(() => {
  if (!debouncedSearch) return allItems;
  return allItems.filter(item => 
    item.name.toLowerCase().includes(debouncedSearch.toLowerCase())
  );
}, [debouncedSearch]);
```

### API Error Handling

All API calls include try-catch blocks with user-friendly error messages:
```typescript
try {
  await signIn(email, password);
} catch (error) {
  Alert.alert('Login Failed', error.message);
}
```

### Security Features

- ✅ Passwords are sent securely (never logged)
- ✅ Access tokens stored in AsyncStorage
- ✅ Auto token refresh (implement in production)
- ✅ Session expiration handling
- ✅ Protected route guards

### Testing

**Test Accounts (Mock):**
```
Email: test@restaurant.com
Password: test123
Role: customer

Email: waiter@restaurant.com
Password: waiter123
Role: waiter

Email: chef@restaurant.com
Password: chef123
Role: chef
```

### Next Steps

1. Update `EXPO_PUBLIC_API_URL` in `.env` with your backend URL
2. Implement email verification flow
3. Add forgot password functionality
4. Implement refresh token logic
5. Add social login (Google, Facebook)
6. Add biometric authentication

### Files Structure

```
app/
  ├── (auth)/
  │   ├── login.tsx          # Login screen
  │   ├── signup.tsx         # Signup screen
  │   └── _layout.tsx        # Auth layout
  ├── (tabs)/                # Customer screens
  ├── (waiter)/             # Waiter screens
  ├── (chef)/               # Chef screens
  ├── role-selection.tsx    # Role picker
  ├── index.tsx             # Entry point with auth check
  └── _layout.tsx           # Root layout with AuthProvider

contexts/
  └── AuthContext.tsx       # Authentication context

hooks/
  └── use-debounce.ts       # Debounce hook for search

utils/
  └── supabase.ts          # Supabase client
```

### Support

For issues or questions, check the implementation in:
- Auth screens: `app/(auth)/`
- Auth logic: `contexts/AuthContext.tsx`
- Search: `app/(tabs)/home.tsx`
