# 🚀 Quick Start Guide - RestaurantOS Authentication

## ✅ All Implemented Features

### 1. **User Registration & Login**
- ✅ Email/Password signup
- ✅ Email/Password login
- ✅ Magic Link (passwordless login)
- ✅ Automatic role-based navigation

### 2. **Password Management**
- ✅ Forgot password (email reset link)
- ✅ Update password (authenticated users)
- ✅ Password validation & requirements

### 3. **Admin Panel** (Admin Only)
- ✅ List all users
- ✅ Search users
- ✅ Update user roles
- ✅ View statistics

### 4. **Security**
- ✅ JWT tokens (access + refresh)
- ✅ Token refresh mechanism
- ✅ Protected routes
- ✅ Role-based access control

---

## 📂 New Files Created

### Authentication Screens
1. `app/(auth)/forgot-password.tsx` - Password reset request
2. `app/(auth)/update-password.tsx` - Change password screen

### Admin Panel
3. `app/(admin)/_layout.tsx` - Admin routes layout
4. `app/(admin)/users.tsx` - User management screen

### Documentation
5. `COMPLETE_AUTH_GUIDE.md` - Full API documentation

---

## 🔧 Updated Files

1. **contexts/AuthContext.tsx**
   - Added `sendMagicLink()`
   - Added `sendResetPassword()`
   - Added `updatePassword()`
   - Added `getMe()`
   - Added `refreshToken()`
   - Added `updateUserRole()` (admin)
   - Added `listUsers()` (admin)

2. **app/(auth)/login.tsx**
   - Added magic link button
   - Added forgot password link
   - Added email-only magic link flow

3. **app/(tabs)/account.tsx**
   - Added "Change Password" button
   - Added "Admin Panel" button (admin only)

---

## 🎯 Quick Navigation Guide

### For Customers
```
Login → Home (Menu) → Browse Items → Place Orders → Account
```

### For Waiters
```
Login → Current Orders → Tables → Completed Orders
```

### For Chefs
```
Login → Active Orders → Preparing → Completed
```

### For Admins
```
Login → [Any Role Dashboard] → Account → Admin Panel
```

---

## 🔐 Authentication Flow

### Sign Up
```
1. Click "Sign Up" on login screen
2. Enter: Display Name, Email, Password
3. Submit → Email verification sent
4. Redirected to login
```

### Sign In (Password)
```
1. Enter email and password
2. Click "Sign In"
3. Redirected to dashboard based on role
```

### Sign In (Magic Link)
```
1. Enter email only
2. Click "Continue with Magic Link"
3. Check email
4. Click link → Auto-login
```

### Forgot Password
```
1. Click "Forgot Password?" on login
2. Enter email
3. Check email for reset link
4. Click link → Set new password
```

### Change Password (Logged In)
```
1. Account → Change Password
2. Enter new password (min 6 chars)
3. Confirm password
4. Submit → Success
```

---

## 👨‍💼 Admin Panel Features

### Access
```
Account → Admin Panel (visible only to admins)
```

### Features
- View all users in system
- See user statistics (Total, Admins, Staff)
- Search by name, email, or role
- Update user roles
- Pull to refresh

### Role Management
```
1. Open Admin Panel
2. Click on any user
3. Select new role (customer/waiter/chef/admin)
4. Confirm → Role updated
```

**Note:** Admins cannot change their own role.

---

## 🌐 Backend API Endpoints

### Public Endpoints
```
POST /auth/signup          - Create account
POST /auth/signin          - Login
POST /auth/magic-link      - Send magic link
POST /auth/reset-password  - Send reset email
```

### Authenticated Endpoints
```
GET  /auth/me              - Get current user
POST /auth/update-password - Change password
POST /auth/refresh-token   - Refresh access token
```

### Admin Endpoints
```
GET  /auth/admin/users        - List all users
POST /auth/admin/update-role  - Update user role
```

---

## ⚙️ Configuration

### Environment Variables (.env)
```env
EXPO_PUBLIC_API_URL=https://your-backend-api.com
```

**Important:** Replace with your actual backend URL!

---

## 🧪 Testing Checklist

- [ ] Sign up with new account
- [ ] Login with email/password
- [ ] Send magic link
- [ ] Request password reset
- [ ] Change password (logged in)
- [ ] Logout
- [ ] Access admin panel (as admin)
- [ ] Update user role (as admin)
- [ ] Search users (as admin)

---

## 🎨 UI Features

### All Screens Include
- ✅ Dark theme design
- ✅ Loading indicators
- ✅ Error handling (alerts)
- ✅ Success feedback
- ✅ Form validation
- ✅ Mobile responsive
- ✅ Password visibility toggle
- ✅ Empty states

---

## 📱 User Roles & Dashboards

| Role | Dashboard | Features |
|------|-----------|----------|
| **Customer** | Menu (Home) | Browse menu, place orders, view history |
| **Waiter** | Orders | Manage tables, take orders, mark complete |
| **Chef** | Kitchen | View orders, mark preparing, mark complete |
| **Admin** | Any + Admin Panel | Full access + user management |

---

## 🔄 Token Management

### Automatic Features
- Access tokens stored securely
- Refresh tokens used for renewal
- Auto-refresh before expiration
- Auto-logout if refresh fails
- Session persistence across app restarts

---

## 🛡️ Security Features

1. **Password Requirements**
   - Minimum 6 characters
   - Confirmation required

2. **Token Security**
   - Secure storage (AsyncStorage)
   - Auto-expiration
   - Refresh mechanism

3. **Route Protection**
   - Redirect to login if not authenticated
   - Role-based access control
   - Admin-only features

4. **Admin Controls**
   - Cannot change own role
   - Server-side verification
   - Access logging

---

## 📞 Support

### Common Issues

**"Not authenticated" error:**
- Make sure you're logged in
- Token may have expired → try logout/login

**"Access Denied" for Admin Panel:**
- Only admin users can access
- Contact your administrator

**Email not received:**
- Check spam folder
- Verify email address
- Backend may not be configured

**Can't login:**
- Verify email/password
- Check `EXPO_PUBLIC_API_URL` in .env
- Ensure backend is running

---

## 🚀 Ready to Use!

All authentication features are fully implemented and ready for testing. Just configure your backend API URL and start the app!

```bash
# Start the app
npx expo start
```

---

**Happy Coding! 🎉**
