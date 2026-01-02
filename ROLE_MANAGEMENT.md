# Role Management System Documentation

Complete guide for role assignment and hierarchy management in RestaurantOS.

## Table of Contents
- [Role Management APIs](#role-management-apis)
- [Role Hierarchy System](#role-hierarchy-system)
- [Implementation Details](#implementation-details)
- [UI Screens](#ui-screens)
- [Usage Examples](#usage-examples)
- [Testing Guide](#testing-guide)

---

## Role Management APIs

### 1. Assign Role
```
POST /roles/assign
```

**Description:** Admin/Owner upgrades user roles. Only admins and owners can assign roles based on hierarchy.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "target_user_id": "123e4567-e89b-12d3-a456-426614174000",
  "new_role": "waiter"
}
```

**Response:**
```json
{
  "target_user_id": "123e4567-e89b-12d3-a456-426614174000",
  "assigned_role": "waiter",
  "message": "Role assigned successfully"
}
```

**Implementation:** `assignRole()` in [contexts/AuthContext.tsx](contexts/AuthContext.tsx)

**Features:**
- Hierarchy-based permission checking
- Cannot assign roles higher than your own
- Cannot change your own role
- Immediate effect
- Audit logging (backend)

**Usage:**
```typescript
const { assignRole } = useAuth();

try {
  const response = await assignRole(
    'user-id-123',
    'waiter'
  );
  console.log(response.message); // "Role assigned successfully"
} catch (error) {
  console.error(error.message); // Permission denied or other error
}
```

---

### 2. Get Role Hierarchy
```
GET /roles/hierarchy
```

**Description:** Get complete role hierarchy information including permissions and assignments.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "roles": ["owner", "admin", "chef", "waiter", "customer"],
  "hierarchy": {
    "owner": {
      "level": 100,
      "can_assign": ["admin", "chef", "waiter", "customer"],
      "description": "Full system access and control"
    },
    "admin": {
      "level": 50,
      "can_assign": ["chef", "waiter", "customer"],
      "description": "Administrative access and user management"
    },
    "chef": {
      "level": 30,
      "can_assign": [],
      "description": "Kitchen staff with order management"
    },
    "waiter": {
      "level": 20,
      "can_assign": [],
      "description": "Service staff with table and order management"
    },
    "customer": {
      "level": 10,
      "can_assign": [],
      "description": "Standard customer access"
    }
  }
}
```

**Implementation:** `getRoleHierarchy()` in [contexts/AuthContext.tsx](contexts/AuthContext.tsx)

**Features:**
- Complete hierarchy structure
- Permission mappings
- Level-based ordering
- Role descriptions

**Usage:**
```typescript
const { getRoleHierarchy } = useAuth();

try {
  const hierarchy = await getRoleHierarchy();
  console.log(hierarchy.roles); // ["owner", "admin", "chef", "waiter", "customer"]
  console.log(hierarchy.hierarchy.admin.can_assign); // ["chef", "waiter", "customer"]
} catch (error) {
  console.error(error.message);
}
```

---

## Role Hierarchy System

### Role Levels (Highest to Lowest)

| Role | Level | Can Assign | Description |
|------|-------|------------|-------------|
| **Owner** | 100 | Admin, Chef, Waiter, Customer | Full system access and control |
| **Admin** | 50 | Chef, Waiter, Customer | Administrative access and user management |
| **Chef** | 30 | - | Kitchen staff with order management |
| **Waiter** | 20 | - | Service staff with table and order management |
| **Customer** | 10 | - | Standard customer access |

### Permission Rules

1. **Assignment Rule**
   - You can only assign roles that are listed in your `can_assign` array
   - You cannot assign a role higher than or equal to your own level

2. **Self-Assignment Rule**
   - You cannot change your own role
   - Prevents accidental privilege escalation or demotion

3. **Hierarchy Rule**
   - Higher level roles have more permissions
   - Role changes are validated server-side

4. **Audit Rule**
   - All role changes are logged (backend)
   - Includes who made the change and when

---

## Implementation Details

### Context Updates

**New Types** ([contexts/AuthContext.tsx](contexts/AuthContext.tsx)):
```typescript
type RoleHierarchy = {
  roles: string[];
  hierarchy: {
    [key: string]: {
      level: number;
      can_assign: string[];
      description: string;
    };
  };
};

type RoleAssignResponse = {
  target_user_id: string;
  assigned_role: string;
  message: string;
};
```

**New Methods:**
- `assignRole(targetUserId: string, newRole: string): Promise<RoleAssignResponse>`
- `getRoleHierarchy(): Promise<RoleHierarchy>`

**Key Features:**
- Automatic permission checking
- Hierarchy validation
- Error handling with descriptive messages
- Integration with existing admin panel

---

## UI Screens

### 1. User Management Screen (Updated)
**File:** [app/(admin)/users.tsx](app/(admin)/users.tsx)

**Updates:**
- ✅ Uses new `assignRole()` endpoint
- ✅ Loads role hierarchy on mount
- ✅ Validates permissions before allowing role change
- ✅ Shows "View Role Hierarchy" button
- ✅ Permission-based role assignment
- ✅ Cannot assign roles not in `can_assign` list

**New Features:**
```typescript
// Load hierarchy
const loadRoleHierarchy = async () => {
  const hierarchy = await getRoleHierarchy();
  setRoleHierarchy(hierarchy);
};

// Check permissions before assignment
const currentUserRole = user?.role || 'customer';
const canAssign = roleHierarchy.hierarchy?.[currentUserRole]?.can_assign || [];

if (!canAssign.includes(newRole)) {
  Alert.alert('Permission Denied', `You cannot assign the role: ${newRole}`);
  return;
}
```

---

### 2. Role Hierarchy Screen (New)
**File:** [app/(admin)/role-hierarchy.tsx](app/(admin)/role-hierarchy.tsx)

**Features:**
- ✅ Visual hierarchy display (highest to lowest)
- ✅ Shows current user's role (highlighted)
- ✅ Role icons with color coding:
  - Owner: Red crown icon
  - Admin: Orange shield icon
  - Chef: Purple chef hat icon
  - Waiter: Cyan utensils icon
  - Customer: Green user icon
- ✅ Level badges
- ✅ "Can Assign" tags for each role
- ✅ Role descriptions
- ✅ Legend explaining the system
- ✅ Loading states
- ✅ Error handling

**Visual Elements:**
- Role cards sorted by level
- Arrows showing hierarchy flow
- Current role card has blue border
- Color-coded level badges
- Assignable role tags

**Access:** Admin Panel → View Role Hierarchy

---

## Usage Examples

### Example 1: Assign Role
```typescript
import { useAuth } from '@/contexts/AuthContext';
import { Alert } from 'react-native';

function AssignRoleComponent() {
  const { assignRole, user } = useAuth();
  
  const handleAssignRole = async (userId: string, newRole: string) => {
    try {
      const response = await assignRole(userId, newRole);
      Alert.alert('Success', response.message);
      // Refresh user list
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };
  
  return (
    <Button 
      title="Make Waiter" 
      onPress={() => handleAssignRole('user-123', 'waiter')}
    />
  );
}
```

---

### Example 2: View Hierarchy with Permissions
```typescript
import { useAuth } from '@/contexts/AuthContext';

function RolePermissions() {
  const { getRoleHierarchy, user } = useAuth();
  const [canAssign, setCanAssign] = useState<string[]>([]);
  
  useEffect(() => {
    loadPermissions();
  }, []);
  
  const loadPermissions = async () => {
    try {
      const hierarchy = await getRoleHierarchy();
      const myRole = user?.role || 'customer';
      const assignable = hierarchy.hierarchy[myRole]?.can_assign || [];
      setCanAssign(assignable);
    } catch (error) {
      console.error(error);
    }
  };
  
  return (
    <View>
      <Text>I can assign these roles:</Text>
      {canAssign.map(role => (
        <Text key={role}>{role}</Text>
      ))}
    </View>
  );
}
```

---

### Example 3: Permission Check Before Assignment
```typescript
import { useAuth } from '@/contexts/AuthContext';

function SmartRoleAssignment() {
  const { assignRole, getRoleHierarchy, user } = useAuth();
  const [hierarchy, setHierarchy] = useState(null);
  
  const canAssignRole = (targetRole: string) => {
    if (!hierarchy) return false;
    const myRole = user?.role || 'customer';
    const canAssign = hierarchy.hierarchy[myRole]?.can_assign || [];
    return canAssign.includes(targetRole);
  };
  
  const handleAssign = async (userId: string, role: string) => {
    if (!canAssignRole(role)) {
      Alert.alert('Error', `You cannot assign the role: ${role}`);
      return;
    }
    
    try {
      await assignRole(userId, role);
      Alert.alert('Success', 'Role assigned!');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };
  
  return <View>...</View>;
}
```

---

## Testing Guide

### 1. Test Role Assignment
```
✓ Steps:
1. Login as admin user
2. Go to Admin Panel → User Management
3. Click on a user
4. Try to assign different roles
5. Verify permissions are checked

✓ Expected Results:
- Can assign roles in your can_assign list
- Cannot assign roles not in your list
- Cannot change your own role
- Success message on valid assignment
- Error message on invalid attempt

✓ Test Cases:
- Admin assigns "waiter" → Success
- Admin assigns "admin" → Permission Denied
- Admin changes own role → Error
- Waiter assigns any role → Permission Denied
```

---

### 2. Test Role Hierarchy Viewing
```
✓ Steps:
1. Login as any user
2. Go to Admin Panel → View Role Hierarchy
3. Verify all roles are displayed
4. Check your role is highlighted
5. Verify "Can Assign" sections

✓ Expected Results:
- All roles displayed in order (highest to lowest)
- Current role has blue border
- Level badges show correct numbers
- Can Assign tags show correct roles
- Legend explains system

✓ Visual Checks:
- Owner: Red crown icon, Level 100
- Admin: Orange shield, Level 50
- Chef: Purple chef hat, Level 30
- Waiter: Cyan utensils, Level 20
- Customer: Green user, Level 10
```

---

### 3. Test Permission Validation
```
✓ Scenario 1: Admin User
- Can assign: chef, waiter, customer
- Cannot assign: admin, owner
- Cannot change own role

✓ Scenario 2: Chef User
- Can assign: none
- Cannot access admin panel (should redirect)

✓ Scenario 3: Owner User
- Can assign: all roles
- Cannot change own role
- Can assign admin roles

✓ Scenario 4: Customer User
- Can assign: none
- Cannot access admin panel
```

---

### 4. Test Error Handling
```
✓ Network Errors:
- No internet → "Network request failed"
- Server error → Error message displayed
- Invalid token → Auto logout

✓ Permission Errors:
- Insufficient permissions → "Permission Denied"
- Invalid role → "Failed to assign role"
- Self-assignment attempt → "Cannot change your own role"

✓ UI Errors:
- Loading states show correctly
- Error alerts display properly
- Success messages appear
```

---

## Security Considerations

### 1. Server-Side Validation
**Critical:** All permission checks must be validated server-side!

```python
# Backend example
@app.post("/roles/assign")
async def assign_role(
    data: RoleAssignRequest,
    current_user: User = Depends(get_current_user)
):
    # Check if current user can assign the target role
    hierarchy = get_role_hierarchy()
    can_assign = hierarchy.hierarchy[current_user.role].can_assign
    
    if data.new_role not in can_assign:
        raise HTTPException(
            status_code=403,
            detail=f"Your role cannot assign {data.new_role}"
        )
    
    # Prevent self-assignment
    if data.target_user_id == current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Cannot change your own role"
        )
    
    # Assign role
    target_user = db.query(User).get(data.target_user_id)
    target_user.role = data.new_role
    db.commit()
    
    # Log the change
    log_role_change(current_user.id, data.target_user_id, data.new_role)
    
    return {
        "target_user_id": data.target_user_id,
        "assigned_role": data.new_role,
        "message": "Role assigned successfully"
    }
```

### 2. Client-Side Checks
Client-side checks are for UX only - **never trust client-side validation alone!**

```typescript
// Good: Quick feedback + server validation
if (!canAssignRole(newRole)) {
  Alert.alert('Error', 'Permission denied'); // Fast feedback
  return;
}
await assignRole(userId, newRole); // Server validates again

// Bad: Only client-side check
if (canAssignRole(newRole)) {
  // Directly update without server validation
  setUserRole(newRole); // INSECURE!
}
```

### 3. Audit Logging
All role changes should be logged:

```typescript
// Backend logging
{
  "timestamp": "2026-01-01T10:30:00Z",
  "actor_id": "admin-user-id",
  "actor_role": "admin",
  "target_id": "user-id-123",
  "old_role": "customer",
  "new_role": "waiter",
  "ip_address": "192.168.1.1",
  "status": "success"
}
```

---

## Data Flow

### Role Assignment Flow
```
1. Admin clicks user in User Management
2. Selects new role from modal
3. Client validates: can assign this role?
   ↓ No → Show error, stop
   ↓ Yes → Continue
4. Client validates: is this my own account?
   ↓ Yes → Show error, stop
   ↓ No → Continue
5. Call assignRole(userId, newRole)
6. Server validates all permissions again
7. Server updates database
8. Server logs change
9. Client receives success response
10. Client refreshes user list
11. Client shows success message
12. Modal closes
```

### Hierarchy Loading Flow
```
1. Admin opens User Management
2. loadRoleHierarchy() called
3. API request: GET /roles/hierarchy
4. Receive hierarchy data
5. Store in local state
6. Use for permission checks
7. Available for validation
```

---

## Backend Requirements

### Required Endpoints

**1. POST /roles/assign**
```python
Required validations:
- User is authenticated
- User has permission to assign target role
- Target role exists in system
- Target user exists
- Not assigning to self
- Log the change
```

**2. GET /roles/hierarchy**
```python
Response should include:
- Array of all roles
- Hierarchy object with:
  - level (number)
  - can_assign (array of roles)
  - description (string)
```

### Database Schema

**Users Table:**
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR UNIQUE NOT NULL,
    role VARCHAR DEFAULT 'customer',
    -- other fields...
    updated_at TIMESTAMP
);

-- Index for role queries
CREATE INDEX idx_users_role ON users(role);
```

**Role Change Log Table:**
```sql
CREATE TABLE role_changes (
    id UUID PRIMARY KEY,
    actor_id UUID REFERENCES users(id),
    target_id UUID REFERENCES users(id),
    old_role VARCHAR,
    new_role VARCHAR,
    timestamp TIMESTAMP DEFAULT NOW(),
    ip_address VARCHAR,
    status VARCHAR
);

-- Indexes
CREATE INDEX idx_role_changes_target ON role_changes(target_id);
CREATE INDEX idx_role_changes_timestamp ON role_changes(timestamp DESC);
```

---

## Summary

### ✅ Implemented Features

**Role Management:**
- Assign roles with hierarchy validation
- Get role hierarchy information
- Permission-based assignments
- Visual hierarchy display
- Audit trail support (backend)

**UI Components:**
- Updated User Management screen
- New Role Hierarchy screen
- Permission checks in UI
- Color-coded role icons
- Interactive role assignment

**Security:**
- Server-side validation
- Permission hierarchy
- Self-assignment prevention
- Comprehensive error handling

---

## Quick Reference

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/roles/assign` | POST | Assign role to user |
| `/roles/hierarchy` | GET | Get hierarchy info |

| Screen | File | Purpose |
|--------|------|---------|
| User Management | `app/(admin)/users.tsx` | Manage users & roles |
| Role Hierarchy | `app/(admin)/role-hierarchy.tsx` | View hierarchy |

| Role | Level | Can Assign |
|------|-------|------------|
| Owner | 100 | All roles |
| Admin | 50 | Chef, Waiter, Customer |
| Chef | 30 | None |
| Waiter | 20 | None |
| Customer | 10 | None |

---

**Ready to use!** Complete role management system with hierarchy-based permissions. 🎉

**Documentation Version:** 1.0  
**Last Updated:** January 1, 2026
