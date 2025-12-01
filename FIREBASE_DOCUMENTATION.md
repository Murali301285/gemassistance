# Firebase Setup and Database Documentation

## Table of Contents
1. [Firebase Project Setup](#firebase-project-setup)
2. [Firestore Database Structure](#firestore-database-structure)
3. [Security Rules](#security-rules)
4. [Environment Configuration](#environment-configuration)
5. [Field Descriptions](#field-descriptions)

---

## Firebase Project Setup

### Step 1: Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Enter project name: `gem-assistance-ag` (or your preferred name)
4. Enable Google Analytics (optional)
5. Complete project creation

### Step 2: Enable Firestore Database
1. In Firebase Console, go to **Build** → **Firestore Database**
2. Click **Create Database**
3. Choose **Start in production mode** (we'll add custom rules later)
4. Select location: Choose closest to your users (e.g., `asia-south1` for India)
5. Click **Enable**

### Step 3: Enable Authentication
1. Go to **Build** → **Authentication**
2. Click **Get Started**
3. Enable **Email/Password** sign-in method
4. Add test users:
   - Admin: `admin@gemassistant.com` / `admin123`
   - User: `user@gemassistant.com` / `user123`

### Step 4: Get Firebase Configuration
1. Go to **Project Settings** (gear icon)
2. Scroll to **Your apps** section
3. Click **Web** icon (`</>`)
4. Register app with nickname: `GemAssistanceAG`
5. Copy the configuration object

### Step 5: Update Firebase Config
Update `src/services/firebase.js` with your configuration:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

---

## Firestore Database Structure

### Collection: `organizations`
**Path:** `/organizations/{organizationId}`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | String | Yes | Organization name (e.g., "Acme Corp") |
| `code` | String | Yes | Unique organization code (e.g., "ACME001") |
| `contactPerson` | String | No | Contact person full name |
| `email` | String | No | Organization email address |
| `phone` | String | No | Contact phone number |
| `address` | String | No | Full office address |
| `isActive` | Boolean | Yes | Status flag (true/false) |
| `createdAt` | Timestamp | Yes | Auto-generated creation timestamp |
| `updatedAt` | Timestamp | Yes | Auto-generated update timestamp |
| `deletedAt` | Timestamp | No | Soft delete timestamp (when isActive = false) |

**Example Document:**
```json
{
  "name": "Acme Corporation",
  "code": "ACME001",
  "contactPerson": "John Doe",
  "email": "contact@acmecorp.com",
  "phone": "+91 98765 43210",
  "address": "123 Business Park, Mumbai, Maharashtra 400001",
  "isActive": true,
  "createdAt": "2025-11-27T10:00:00.000Z",
  "updatedAt": "2025-11-27T10:00:00.000Z"
}
```

---

### Collection: `projects`
**Path:** `/projects/{projectId}`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | String | Yes | Project name (e.g., "Website Redesign") |
| `code` | String | Yes | Unique project code (e.g., "PROJ001") |
| `organizationId` | String | No | Reference to organization document ID |
| `organization` | String | Yes | Organization name (denormalized for display) |
| `description` | String | No | Project description and goals |
| `startDate` | String | No | Start date (YYYY-MM-DD format) |
| `endDate` | String | No | End date (YYYY-MM-DD format) |
| `status` | String | Yes | Project status: "Active", "Completed", "On Hold" |
| `isActive` | Boolean | Yes | Status flag (true/false) |
| `createdAt` | Timestamp | Yes | Auto-generated creation timestamp |
| `updatedAt` | Timestamp | Yes | Auto-generated update timestamp |
| `deletedAt` | Timestamp | No | Soft delete timestamp |

**Example Document:**
```json
{
  "name": "Mobile App Development",
  "code": "PROJ001",
  "organizationId": "org_12345",
  "organization": "Acme Corporation",
  "description": "Develop a cross-platform mobile app for customer engagement",
  "startDate": "2025-01-15",
  "endDate": "2025-06-30",
  "status": "Active",
  "isActive": true,
  "createdAt": "2025-11-27T10:00:00.000Z",
  "updatedAt": "2025-11-27T10:00:00.000Z"
}
```

---

### Collection: `users`
**Path:** `/users/{userId}`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | String | Yes | Full name |
| `email` | String | Yes | Email address (unique) |
| `phone` | String | No | Contact phone number |
| `role` | String | Yes | User role: "admin" or "user" |
| `organizationId` | String | No | Reference to organization |
| `department` | String | No | Department name |
| `designation` | String | No | Job title/designation |
| `isActive` | Boolean | Yes | Status flag (true/false) |
| `createdAt` | Timestamp | Yes | Auto-generated creation timestamp |
| `updatedAt` | Timestamp | Yes | Auto-generated update timestamp |
| `deletedAt` | Timestamp | No | Soft delete timestamp |

**Example Document:**
```json
{
  "name": "Jane Smith",
  "email": "jane.smith@acmecorp.com",
  "phone": "+91 98765 43211",
  "role": "user",
  "organizationId": "org_12345",
  "department": "IT",
  "designation": "Senior Developer",
  "isActive": true,
  "createdAt": "2025-11-27T10:00:00.000Z",
  "updatedAt": "2025-11-27T10:00:00.000Z"
}
```

---

### Collection: `activities`
**Path:** `/activities/{activityId}`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | String | Yes | Activity name (e.g., "Code Review") |
| `code` | String | Yes | Unique activity code (e.g., "ACT001") |
| `description` | String | No | Activity description |
| `category` | String | No | Activity category |
| `estimatedHours` | Number | No | Estimated hours for completion |
| `isActive` | Boolean | Yes | Status flag (true/false) |
| `createdAt` | Timestamp | Yes | Auto-generated creation timestamp |
| `updatedAt` | Timestamp | Yes | Auto-generated update timestamp |
| `deletedAt` | Timestamp | No | Soft delete timestamp |

**Example Document:**
```json
{
  "name": "Code Review",
  "code": "ACT001",
  "description": "Review and approve code changes",
  "category": "Development",
  "estimatedHours": 2,
  "isActive": true,
  "createdAt": "2025-11-27T10:00:00.000Z",
  "updatedAt": "2025-11-27T10:00:00.000Z"
}
```

---

### Collection: `ticketTypes`
**Path:** `/ticketTypes/{ticketTypeId}`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | String | Yes | Ticket type name (e.g., "Bug Report") |
| `code` | String | Yes | Unique ticket type code (e.g., "TKT001") |
| `description` | String | No | Ticket type description |
| `priority` | String | No | Default priority: "Low", "Medium", "High", "Critical" |
| `slaHours` | Number | No | SLA response time in hours |
| `isActive` | Boolean | Yes | Status flag (true/false) |
| `createdAt` | Timestamp | Yes | Auto-generated creation timestamp |
| `updatedAt` | Timestamp | Yes | Auto-generated update timestamp |
| `deletedAt` | Timestamp | No | Soft delete timestamp |

**Example Document:**
```json
{
  "name": "Bug Report",
  "code": "TKT001",
  "description": "Report software bugs and issues",
  "priority": "High",
  "slaHours": 24,
  "isActive": true,
  "createdAt": "2025-11-27T10:00:00.000Z",
  "updatedAt": "2025-11-27T10:00:00.000Z"
}
```

---

## Security Rules

### Recommended Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function to check if user is authenticated
    function isSignedIn() {
      return request.auth != null;
    }
    
    // Helper function to check if user is admin
    function isAdmin() {
      return isSignedIn() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Organizations - Admin only
    match /organizations/{organizationId} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    // Projects - Admin only
    match /projects/{projectId} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    // Users - Admin only
    match /users/{userId} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    // Activities - Admin only
    match /activities/{activityId} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    // Ticket Types - Admin only
    match /ticketTypes/{ticketTypeId} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    // Expenses - Users can read/write their own
    match /expenses/{expenseId} {
      allow read: if isSignedIn();
      allow create: if isSignedIn();
      allow update: if isSignedIn() && 
                       (resource.data.userId == request.auth.uid || isAdmin());
      allow delete: if isAdmin();
    }
    
    // Tasks - Users can read/write their own
    match /tasks/{taskId} {
      allow read: if isSignedIn();
      allow create: if isSignedIn();
      allow update: if isSignedIn() && 
                       (resource.data.assignedTo == request.auth.uid || isAdmin());
      allow delete: if isAdmin();
    }
    
    // Tickets - Users can read/write their own
    match /tickets/{ticketId} {
      allow read: if isSignedIn();
      allow create: if isSignedIn();
      allow update: if isSignedIn() && 
                       (resource.data.createdBy == request.auth.uid || isAdmin());
      allow delete: if isAdmin();
    }
  }
}
```

---

## Environment Configuration

### Create `.env` file (if not using firebase.js directly)

```env
# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=your_api_key_here
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
```

---

## Field Descriptions

### Common Fields (All Collections)

#### `isActive` (Boolean)
- **Purpose:** Enables soft delete functionality
- **Default:** `true`
- **When set to `false`:** Record is considered "deleted" but remains in database
- **Benefits:** 
  - Data recovery possible
  - Maintains referential integrity
  - Audit trail preservation

#### `createdAt` (Timestamp)
- **Purpose:** Records when document was created
- **Type:** Firebase Timestamp (serverTimestamp())
- **Auto-generated:** Yes
- **Format:** ISO 8601 (e.g., "2025-11-27T10:00:00.000Z")

#### `updatedAt` (Timestamp)
- **Purpose:** Records last modification time
- **Type:** Firebase Timestamp (serverTimestamp())
- **Auto-generated:** Yes, updates on every write
- **Format:** ISO 8601

#### `deletedAt` (Timestamp)
- **Purpose:** Records when soft delete occurred
- **Type:** Firebase Timestamp (serverTimestamp())
- **Optional:** Only set when isActive becomes false

---

## Indexes

### Recommended Composite Indexes

```
Collection: organizations
Fields: isActive (Ascending), name (Ascending)

Collection: projects
Fields: isActive (Ascending), organizationId (Ascending), name (Ascending)

Collection: users
Fields: isActive (Ascending), role (Ascending), name (Ascending)

Collection: activities
Fields: isActive (Ascending), name (Ascending)

Collection: ticketTypes
Fields: isActive (Ascending), priority (Ascending), name (Ascending)
```

### How to Create Indexes
1. Go to Firebase Console → Firestore Database → Indexes
2. Click **Create Index**
3. Select collection
4. Add fields with sort order
5. Click **Create**

**OR** Indexes will be auto-created when you run queries that need them (Firebase will show error link to create).

---

## Sample Data Setup

### Quick Start: Add Sample Organizations

```javascript
// Run this in Firebase Console → Firestore → Start Collection
[
  {
    name: "Acme Corporation",
    code: "ACME001",
    contactPerson: "John Doe",
    email: "contact@acmecorp.com",
    phone: "+91 98765 43210",
    address: "123 Business Park, Mumbai",
    isActive: true
  },
  {
    name: "Tech Solutions Ltd",
    code: "TECH001",
    contactPerson: "Jane Smith",
    email: "info@techsol.com",
    phone: "+91 98765 43211",
    address: "456 IT Hub, Bangalore",
    isActive: true
  }
]
```

---

## Troubleshooting

### Common Issues

1. **"Missing or insufficient permissions"**
   - Update Firestore security rules
   - Ensure user is authenticated
   - Check admin role for protected operations

2. **"Index not created"**
   - Click the error link to auto-create index
   - Or manually create in Firebase Console

3. **"Network error"**
   - Check Firebase config in `firebase.js`
   - Verify internet connection
   - Check Firebase project billing status

---

## Best Practices

1. **Always use transactions** for operations that update multiple documents
2. **Implement pagination** for large data sets
3. **Use batch writes** for multiple create/update operations
4. **Cache frequently accessed data** (organizations, activities)
5. **Monitor Firestore usage** in Firebase Console to avoid exceeding quotas
6. **Backup data regularly** using Firebase backup solutions

---

## Production Checklist

- [ ] Update Firebase security rules (remove test mode)
- [ ] Set up Firebase billing
- [ ] Configure Firebase App Check for security
- [ ] Enable Firebase Analytics
- [ ] Set up Cloud Functions for server-side operations
- [ ] Configure backup strategy
- [ ] Set up monitoring and alerts
- [ ] Remove test/demo user credentials
- [ ] Use environment variables for sensitive config
- [ ] Enable Firebase Performance Monitoring

---

**Last Updated:** November 27, 2025
**Version:** 1.0
**Maintained by:** Development Team
