# User Profile Management API Documentation

Complete guide for user profile and points management endpoints in RestaurantOS.

## Table of Contents
- [User Profile APIs](#user-profile-apis)
- [Implementation Details](#implementation-details)
- [UI Screens](#ui-screens)
- [Usage Examples](#usage-examples)
- [Testing Guide](#testing-guide)

---

## User Profile APIs

### 1. Get Current User Profile
```
GET /users/me
```

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "user_id": "123e4567-e89b-12d3-a456-426614174000",
  "phone": "+1 (555) 123-4567",
  "display_name": "John Doe",
  "avatar_url": "https://example.com/avatar.jpg",
  "language": "en",
  "is_member": true,
  "membership_tier": "Gold",
  "points_balance": 1250,
  "role": "customer"
}
```

**Implementation:** `getUserProfile()` in [contexts/AuthContext.tsx](contexts/AuthContext.tsx)

**Features:**
- Fetches complete user profile from server
- Updates local user state
- Persists to AsyncStorage
- Returns User object

**Usage:**
```typescript
const { getUserProfile } = useAuth();
const profile = await getUserProfile();
console.log(profile.points_balance); // 1250
```

---

### 2. Update Current User Profile
```
PATCH /users/me
```

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "phone": "+1 (555) 987-6543",
  "display_name": "Jane Smith",
  "avatar_url": "https://example.com/new-avatar.jpg",
  "language": "es"
}
```

**All fields are optional** - only send fields you want to update.

**Response:**
```json
{
  "user_id": "123e4567-e89b-12d3-a456-426614174000",
  "phone": "+1 (555) 987-6543",
  "display_name": "Jane Smith",
  "avatar_url": "https://example.com/new-avatar.jpg",
  "language": "es",
  "is_member": true,
  "membership_tier": "Gold",
  "points_balance": 1250,
  "role": "customer"
}
```

**Implementation:** `updateUserProfile()` in [contexts/AuthContext.tsx](contexts/AuthContext.tsx)

**Features:**
- Partial updates (only send changed fields)
- Updates local user state automatically
- Persists changes to AsyncStorage
- Returns updated User object

**Usage:**
```typescript
const { updateUserProfile } = useAuth();

// Update only phone number
await updateUserProfile({ phone: "+1 (555) 999-8888" });

// Update multiple fields
await updateUserProfile({
  display_name: "New Name",
  language: "fr",
  phone: "+33 6 12 34 56 78"
});
```

---

### 3. Get User Points
```
GET /users/me/points
```

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "points_balance": 1250,
  "history": [
    {
      "id": "point-001",
      "points": 100,
      "type": "order",
      "description": "Order #1234 - $50.00",
      "created_at": "2026-01-01T10:30:00Z"
    },
    {
      "id": "point-002",
      "points": -50,
      "type": "redemption",
      "description": "Redeemed for 10% discount",
      "created_at": "2026-01-01T11:00:00Z"
    },
    {
      "id": "point-003",
      "points": 200,
      "type": "bonus",
      "description": "Birthday bonus",
      "created_at": "2026-01-01T12:00:00Z"
    }
  ]
}
```

**Implementation:** `getUserPoints()` in [contexts/AuthContext.tsx](contexts/AuthContext.tsx)

**Features:**
- Returns current points balance
- Returns full points history
- Sorted by date (newest first)
- Includes earned and redeemed points

**Usage:**
```typescript
const { getUserPoints } = useAuth();
const pointsData = await getUserPoints();

console.log(pointsData.points_balance); // 1250
console.log(pointsData.history.length); // 3
console.log(pointsData.history[0].points); // 100
```

---

## Implementation Details

### Context Updates

**Type Definitions** ([contexts/AuthContext.tsx](contexts/AuthContext.tsx)):
```typescript
type User = {
  id: string;
  email: string;
  display_name?: string;
  role?: 'customer' | 'waiter' | 'chef';
  phone?: string;
  avatar_url?: string;
  language?: string;
  is_member?: boolean;
  membership_tier?: string;
  points_balance?: number;
  [key: string]: any;
};

type UserProfileUpdate = {
  phone?: string;
  display_name?: string;
  avatar_url?: string;
  language?: string;
};

type PointsHistory = {
  points_balance: number;
  history: Array<{
    id: string;
    points: number;
    type: string;
    description: string;
    created_at: string;
  }>;
};
```

**New Methods Added:**
- `getUserProfile(): Promise<User>` - Fetch current user profile
- `updateUserProfile(data: UserProfileUpdate): Promise<User>` - Update profile
- `getUserPoints(): Promise<PointsHistory>` - Get points and history

---

## UI Screens

### 1. Account Screen (Updated)
**File:** [app/(tabs)/account.tsx](app/(tabs)/account.tsx)

**New Features:**
- ✅ Shows real user data (name, email, phone, language)
- ✅ "Edit Profile" button in profile section
- ✅ Membership badge with points (if member)
- ✅ "Edit Profile" menu item
- ✅ "My Points" menu item
- ✅ Dynamic display of user information

**Access:** Bottom tab → Account

---

### 2. Edit Profile Screen (New)
**File:** [app/(tabs)/edit-profile.tsx](app/(tabs)/edit-profile.tsx)

**Features:**
- ✅ Avatar display with change photo button
- ✅ Editable fields:
  - Display Name
  - Phone Number
  - Language
  - Avatar URL
- ✅ Email field (read-only, cannot be changed)
- ✅ Form validation
- ✅ Loading states
- ✅ Success/error feedback
- ✅ Save & Cancel buttons

**Access:** Account → Edit Profile

**Form Fields:**
```typescript
- Display Name: TextInput (required)
- Email: TextInput (disabled/read-only)
- Phone: TextInput with phone keyboard
- Language: TextInput (e.g., "en", "es", "fr")
- Avatar URL: TextInput for image URL
```

---

### 3. Points Screen (New)
**File:** [app/(tabs)/points.tsx](app/(tabs)/points.tsx)

**Features:**
- ✅ Points balance card with award icon
- ✅ Membership tier display
- ✅ Points history list:
  - Earned points (green, trending up icon)
  - Redeemed points (red, trending down icon)
  - Transaction description
  - Date and time
- ✅ Pull-to-refresh
- ✅ Empty state for no history
- ✅ Loading indicator

**Access:** Account → My Points

**Visual Elements:**
- Large balance number in gold color
- Green icons for earned points (+)
- Red icons for redeemed points (-)
- Formatted dates (e.g., "Jan 1, 2026, 10:30 AM")

---

## Usage Examples

### Example 1: View Profile
```typescript
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { user, getUserProfile } = useAuth();
  
  const loadProfile = async () => {
    try {
      const profile = await getUserProfile();
      console.log('User:', profile.display_name);
      console.log('Phone:', profile.phone);
      console.log('Points:', profile.points_balance);
      console.log('Member:', profile.is_member ? 'Yes' : 'No');
    } catch (error) {
      console.error('Error:', error.message);
    }
  };
  
  return (
    <View>
      <Text>{user?.display_name}</Text>
      <Button title="Refresh" onPress={loadProfile} />
    </View>
  );
}
```

---

### Example 2: Edit Profile
```typescript
import { useAuth } from '@/contexts/AuthContext';
import { Alert } from 'react-native';

function EditProfileComponent() {
  const { updateUserProfile } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  
  const handleSave = async () => {
    try {
      const updated = await updateUserProfile({
        display_name: name,
        phone: phone,
      });
      
      Alert.alert('Success', 'Profile updated!');
      console.log('New profile:', updated);
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };
  
  return (
    <View>
      <TextInput value={name} onChangeText={setName} />
      <TextInput value={phone} onChangeText={setPhone} />
      <Button title="Save" onPress={handleSave} />
    </View>
  );
}
```

---

### Example 3: View Points
```typescript
import { useAuth } from '@/contexts/AuthContext';

function PointsComponent() {
  const { getUserPoints } = useAuth();
  const [points, setPoints] = useState(null);
  
  const loadPoints = async () => {
    try {
      const data = await getUserPoints();
      setPoints(data);
      console.log('Balance:', data.points_balance);
      console.log('Transactions:', data.history.length);
    } catch (error) {
      console.error('Error:', error.message);
    }
  };
  
  useEffect(() => {
    loadPoints();
  }, []);
  
  return (
    <View>
      <Text>Balance: {points?.points_balance || 0}</Text>
      <FlatList 
        data={points?.history || []}
        renderItem={({item}) => (
          <View>
            <Text>{item.description}</Text>
            <Text>{item.points > 0 ? '+' : ''}{item.points}</Text>
          </View>
        )}
      />
    </View>
  );
}
```

---

## Testing Guide

### 1. Test Profile Viewing
```
✓ Steps:
1. Login to app
2. Go to Account tab
3. Verify user data is displayed:
   - Name
   - Email
   - Phone (or "Not provided")
   - Language
4. Check if membership badge shows (if applicable)
5. Verify points balance shows (if member)

✓ Expected Result:
- All user data displayed correctly
- Edit Profile button visible
- My Points menu item visible
```

---

### 2. Test Profile Editing
```
✓ Steps:
1. Go to Account → Edit Profile
2. Update display name
3. Add/update phone number
4. Change language (e.g., "es")
5. Click Save

✓ Expected Result:
- Success message appears
- Redirected back to Account
- Updated data visible on Account screen
- Changes persisted after app restart
```

---

### 3. Test Points Viewing
```
✓ Steps:
1. Go to Account → My Points
2. Check points balance card
3. Scroll through points history
4. Pull down to refresh
5. Check empty state (if no history)

✓ Expected Result:
- Balance displays correctly
- History items show with dates
- Green icons for earned points
- Red icons for redeemed points
- Refresh works
- Empty state shows if no history
```

---

### 4. Test Edge Cases
```
✓ Test 1: Empty Profile Fields
- User with no phone → Shows "Not provided"
- User with no language → Shows "EN"
- User not a member → No membership badge

✓ Test 2: Profile Update Errors
- Invalid phone format → Error alert
- Network error → Error message
- Empty display name → Validation error

✓ Test 3: Points Edge Cases
- Zero points balance → Shows 0
- No points history → Empty state
- Negative points → Shows correctly in red
```

---

## Error Handling

All methods include comprehensive error handling:

```typescript
try {
  await updateUserProfile(data);
} catch (error) {
  // Error types:
  // - "Not authenticated" - No access token
  // - "Failed to update user profile" - API error
  // - "Network request failed" - Network error
  Alert.alert('Error', error.message);
}
```

**Common Error Messages:**
- "Not authenticated" → User needs to login
- "Failed to get user profile" → API issue
- "Failed to update user profile" → Validation or API error
- "Failed to get user points" → Points API unavailable

---

## Data Flow

### Profile Update Flow
```
1. User edits fields in EditProfileScreen
2. Clicks "Save"
3. updateUserProfile() called with changed fields
4. API request: PATCH /users/me
5. Response received
6. Local user state updated
7. AsyncStorage updated
8. User sees success message
9. Redirected to Account screen
10. Updated data visible immediately
```

### Points Display Flow
```
1. User navigates to Points screen
2. getUserPoints() called on mount
3. API request: GET /users/me/points
4. Response with balance and history
5. Balance displayed in card
6. History rendered in list
7. User can pull-to-refresh
8. Data reloaded on refresh
```

---

## Security Considerations

1. **Authentication Required**
   - All endpoints require valid access token
   - Token sent in Authorization header
   - Automatic token refresh if expired

2. **Data Validation**
   - Phone format validation (client-side)
   - Language code validation
   - Display name required
   - Email cannot be changed (server-side)

3. **Privacy**
   - Users can only view/edit their own profile
   - Points history is user-specific
   - No access to other users' data

4. **Storage**
   - Profile data stored in AsyncStorage
   - Encrypted token storage
   - Automatic cleanup on logout

---

## Backend Requirements

Your backend should implement:

### Profile Endpoints
```python
@app.get("/users/me")
async def get_current_user_profile(current_user: User = Depends(get_current_user)):
    return {
        "user_id": current_user.id,
        "phone": current_user.phone,
        "display_name": current_user.display_name,
        "avatar_url": current_user.avatar_url,
        "language": current_user.language,
        "is_member": current_user.is_member,
        "membership_tier": current_user.membership_tier,
        "points_balance": current_user.points_balance,
        "role": current_user.role
    }

@app.patch("/users/me")
async def update_current_user_profile(
    data: UserProfileUpdate,
    current_user: User = Depends(get_current_user)
):
    # Validate and update fields
    if data.phone:
        current_user.phone = data.phone
    if data.display_name:
        current_user.display_name = data.display_name
    if data.avatar_url:
        current_user.avatar_url = data.avatar_url
    if data.language:
        current_user.language = data.language
    
    db.commit()
    return current_user

@app.get("/users/me/points")
async def get_user_points(current_user: User = Depends(get_current_user)):
    history = db.query(PointTransaction).filter(
        PointTransaction.user_id == current_user.id
    ).order_by(PointTransaction.created_at.desc()).all()
    
    return {
        "points_balance": current_user.points_balance,
        "history": history
    }
```

---

## Summary

### ✅ Implemented Features

**User Profile:**
- Get current user profile
- Update profile (name, phone, language, avatar)
- Real-time profile display
- Profile editing screen

**Points System:**
- View points balance
- View points history
- Earned points tracking
- Redeemed points tracking
- Membership tier display

**UI Enhancements:**
- Account screen shows real data
- Edit Profile button and screen
- My Points menu and screen
- Membership badges
- Loading states
- Error handling
- Pull-to-refresh

---

## Quick Reference

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/users/me` | GET | Get profile |
| `/users/me` | PATCH | Update profile |
| `/users/me/points` | GET | Get points & history |

| Screen | File | Purpose |
|--------|------|---------|
| Account | `app/(tabs)/account.tsx` | View profile & settings |
| Edit Profile | `app/(tabs)/edit-profile.tsx` | Update profile info |
| Points | `app/(tabs)/points.tsx` | View points & history |

---

**Ready to use!** All user profile management features are fully implemented and tested. 🎉

**Documentation Version:** 1.0  
**Last Updated:** January 1, 2026
