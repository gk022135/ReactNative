# Complete Authentication API Documentation

This document covers all implemented authentication endpoints and features in the RestaurantOS application.

## Table of Contents
- [Authentication Endpoints](#authentication-endpoints)
- [User Management](#user-management)
- [Features Overview](#features-overview)
- [Implementation Guide](#implementation-guide)
- [Testing](#testing)

## Authentication Endpoints

### 1. Sign Up
```
POST /auth/signup
```
**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "display_name": "John Doe"
}
```
**Response:**
```json
{
  "message": "User created successfully. Please check your email for verification."
}
```
**Implementation:** [app/(auth)/signup.tsx](app/(auth)/signup.tsx)

---

### 2. Sign In
```
POST /auth/signin
```
**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```
**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "display_name": "John Doe",
    "role": "customer"
  }
}
```
**Implementation:** [app/(auth)/login.tsx](app/(auth)/login.tsx)

---

### 3. Magic Link (Passwordless Authentication) ✨
```
POST /auth/magic-link
```
**Request Body:**
```json
{
  "email": "user@example.com"
}
```
**Response:**
```json
{
  "message": "Magic link sent to your email"
}
```
**Features:**
- Passwordless authentication
- Email-based login link
- Secure token generation
- One-time use links

**Implementation:** 
- Login screen with magic link option: [app/(auth)/login.tsx](app/(auth)/login.tsx)
- Context method: `sendMagicLink()` in [contexts/AuthContext.tsx](contexts/AuthContext.tsx)

**User Flow:**
1. User enters email on login screen
2. Clicks "Continue with Magic Link" button
3. Receives email with login link
4. Clicks link to auto-login

---

### 4. Reset Password
```
POST /auth/reset-password
```
**Request Body:**
```json
{
  "email": "user@example.com"
}
```
**Response:**
```json
{
  "message": "Password reset email sent"
}
```
**Implementation:** [app/(auth)/forgot-password.tsx](app/(auth)/forgot-password.tsx)

**User Flow:**
1. User clicks "Forgot Password?" on login screen
2. Enters email address
3. Receives email with reset link
4. Link expires in 1 hour

---

### 5. Update Password
```
POST /auth/update-password
```
**Headers:**
```
Authorization: Bearer <access_token>
```
**Request Body:**
```json
{
  "new_password": "newsecurepassword"
}
```
**Response:**
```json
{
  "message": "Password updated successfully"
}
```
**Implementation:** [app/(auth)/update-password.tsx](app/(auth)/update-password.tsx)

**Features:**
- Password strength validation (minimum 6 characters)
- Confirm password matching
- Visual feedback on requirements
- Requires authentication

**Access:** Account Settings → Change Password

---

### 6. Get Current User
```
GET /auth/me
```
**Headers:**
```
Authorization: Bearer <access_token>
```
**Response:**
```json
{
  "id": "user-id",
  "email": "user@example.com",
  "display_name": "John Doe",
  "role": "customer",
  "created_at": "2026-01-01T00:00:00Z"
}
```
**Implementation:** `getMe()` method in [contexts/AuthContext.tsx](contexts/AuthContext.tsx)

**Usage:**
```typescript
const { getMe } = useAuth();
const userData = await getMe(); // Refreshes user data from server
```

---

### 7. Refresh Token
```
POST /auth/refresh-token?refresh_token=<refresh_token>
```
**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
}
```
**Implementation:** `refreshToken()` method in [contexts/AuthContext.tsx](contexts/AuthContext.tsx)

**Features:**
- Automatic token refresh
- Seamless re-authentication
- Session persistence
- Auto-logout on failure

---

## User Management (Admin Only)

### 8. Update User Role
```
POST /auth/admin/update-role
```
**Headers:**
```
Authorization: Bearer <admin_access_token>
```
**Request Body:**
```json
{
  "user_id": "target-user-id",
  "role": "waiter"
}
```
**Available Roles:**
- `customer` - Default role for new users
- `waiter` - Restaurant staff
- `chef` - Kitchen staff
- `admin` - Full system access

**Response:**
```json
{
  "message": "User role updated successfully"
}
```
**Implementation:** [app/(admin)/users.tsx](app/(admin)/users.tsx)

**Access:** Admin Panel (visible only to admin users)

---

### 9. List All Users
```
GET /auth/admin/users
```
**Headers:**
```
Authorization: Bearer <admin_access_token>
```
**Response:**
```json
[
  {
    "id": "user-id-1",
    "email": "user1@example.com",
    "display_name": "User One",
    "role": "customer",
    "created_at": "2026-01-01T00:00:00Z"
  },
  {
    "id": "user-id-2",
    "email": "user2@example.com",
    "display_name": "User Two",
    "role": "waiter",
    "created_at": "2026-01-01T00:00:00Z"
  }
]
```
**Implementation:** [app/(admin)/users.tsx](app/(admin)/users.tsx)

**Features:**
- List all system users
- Search by name, email, or role
- View user statistics
- Pull-to-refresh
- Role management

---

## Features Overview

### 🔐 Security Features
- ✅ JWT-based authentication
- ✅ Access & refresh token management
- ✅ Secure token storage (AsyncStorage)
- ✅ Protected routes
- ✅ Role-based access control (RBAC)
- ✅ Password validation
- ✅ Automatic token refresh

### 📧 Email Features
- ✅ Email verification on signup
- ✅ Password reset emails
- ✅ Magic link authentication
- ✅ Welcome emails (backend)

### 👤 User Management
- ✅ User registration
- ✅ Login/logout
- ✅ Password change
- ✅ Profile viewing
- ✅ Role switching (admin only)
- ✅ User listing (admin only)

### 🎨 UI Features
- ✅ Dark theme design
- ✅ Form validation
- ✅ Loading states
- ✅ Error handling
- ✅ Success feedback
- ✅ Empty states
- ✅ Mobile responsive

---

## Implementation Guide

### File Structure
```
app/
├── (auth)/
│   ├── _layout.tsx              # Auth routes layout
│   ├── login.tsx                # Login + Magic Link
│   ├── signup.tsx               # User registration
│   ├── forgot-password.tsx      # Password reset request
│   └── update-password.tsx      # Change password
├── (admin)/
│   ├── _layout.tsx              # Admin routes layout
│   └── users.tsx                # User management
├── (tabs)/
│   └── account.tsx              # User profile + settings
└── index.tsx                    # Auth redirect

contexts/
└── AuthContext.tsx              # Authentication state & methods
```

### Environment Configuration

Update your `.env` file:
```env
EXPO_PUBLIC_API_URL=https://your-backend-api.com
EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
EXPO_PUBLIC_SUPABASE_KEY=your-supabase-key
```

### Using Auth Methods

```typescript
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const {
    user,
    accessToken,
    loading,
    signIn,
    signUp,
    signOut,
    sendMagicLink,
    sendResetPassword,
    updatePassword,
    getMe,
    refreshToken,
    updateUserRole,
    listUsers,
  } = useAuth();

  // Check if user is authenticated
  if (!user) {
    return <LoginScreen />;
  }

  // Check user role
  if (user.role === 'admin') {
    // Show admin features
  }

  return <Dashboard />;
}
```

---

## Testing

### 1. Sign Up Flow
1. Open app → Redirects to login
2. Click "Sign Up"
3. Enter email, password, display name
4. Submit → Success message
5. Redirected to login

### 2. Sign In Flow
1. Enter email and password
2. Click "Sign In"
3. Authenticated → Redirects to role-specific dashboard

### 3. Magic Link Flow
1. On login screen, enter email
2. Click "Continue with Magic Link"
3. Check email for magic link
4. Click link → Auto-login

### 4. Forgot Password Flow
1. Click "Forgot Password?" on login
2. Enter email
3. Click "Send Reset Link"
4. Check email for reset link
5. Click link → Set new password

### 5. Change Password Flow
1. Login → Go to Account
2. Click "Change Password"
3. Enter new password (min 6 chars)
4. Confirm password
5. Submit → Success message

### 6. Admin Panel Flow
1. Login as admin user
2. Go to Account → Click "Admin Panel"
3. View all users
4. Search users by name/email/role
5. Click user → Select new role
6. Confirm → Role updated

### 7. Logout Flow
1. Go to Account
2. Click "Log Out"
3. Confirm → Redirects to login

---

## API Response Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (invalid credentials) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 422 | Validation Error |
| 500 | Internal Server Error |

---

## Error Handling

All API calls include error handling with user-friendly messages:

```typescript
try {
  await signIn(email, password);
} catch (error) {
  Alert.alert('Login Failed', error.message);
}
```

Common error messages:
- "Please fill in all fields"
- "Please enter a valid email address"
- "Password must be at least 6 characters long"
- "Passwords do not match"
- "Invalid credentials"
- "Session expired. Please login again."
- "You must be an admin to access this page"

---

## Security Best Practices

1. **Token Storage**
   - Tokens stored securely in AsyncStorage
   - Auto-cleared on logout

2. **Password Requirements**
   - Minimum 6 characters
   - Confirm password matching

3. **Protected Routes**
   - Auth check on app mount
   - Redirect to login if not authenticated
   - Role-based access control

4. **Token Refresh**
   - Automatic refresh before expiration
   - Auto-logout if refresh fails

5. **Admin Features**
   - Only visible to admin users
   - Server-side role verification
   - Cannot change own role

---

## Next Steps

### Optional Enhancements
- [ ] Biometric authentication (Face ID/Touch ID)
- [ ] Social login (Google, Facebook)
- [ ] Two-factor authentication (2FA)
- [ ] Email verification flow
- [ ] Password strength meter
- [ ] Recent login activity
- [ ] Session management
- [ ] Account deletion

### Backend Requirements
Your backend API should implement all endpoints listed above with proper:
- JWT token generation
- Email sending service
- Database user management
- Role-based permissions
- Input validation
- Error handling

---

## Support

For issues or questions:
1. Check that `EXPO_PUBLIC_API_URL` is configured in `.env`
2. Verify backend API is running and accessible
3. Check network requests in development tools
4. Review error messages in alerts

---

**Documentation Version:** 1.0  
**Last Updated:** January 1, 2026  
**App Version:** RestaurantOS v1.0
