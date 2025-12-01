# Complete Firestore Database Schema - Updated

## Project: expense-ca1a1
**Last Updated:** 2025-11-27  
**Version:** 2.0

---

## 📚 Collections Overview

1. **organizations** - Company/client organizations
2. **projects** - Projects linked to organizations
3. **users** - User accounts with approval workflow
4. **activities** - Task activities
5. **categories** - Expense categories
6. **currency** - Multi-currency support
7. **expenses** - Expense claims with approval workflow
8. **advances** - Employee advances with adjustment tracking
9. **notifications** - System notifications

---

## 1. organizations Collection

**Path:** `/organizations/{organizationId}`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | String | Yes | Organization name |
| `code` | String | Yes | Unique code (e.g., "ORG001") |
| `contactPerson` | String | No | Primary contact name |
| `email` | String | No | Contact email |
| `phone` | String | No | Contact phone |
| `address` | String | No | Full address |
| `isActive` | Boolean | Yes | Active status (true/false) |
| `createdAt` | Timestamp | Yes | Creation timestamp |
| `updatedAt` | Timestamp | Yes | Last update timestamp |
| `createdBy` | String | Yes | User ID who created |
| `updatedBy` | String | No | User ID who last updated |
| `deletedAt` | Timestamp | No | Soft delete timestamp |
| `deletedBy` | String | No | User ID who deleted |

**Indexes:**
- `isActive` (Ascending), `name` (Ascending)

---

## 2. projects Collection

**Path:** `/projects/{projectId}`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | String | Yes | Project name |
| `code` | String | Yes | Unique code (e.g., "PROJ001") |
| `description` | String | No | Project description |
| `customerName` | String | No | Customer/client name |
| `organizationId` | String | Yes | Reference to organization |
| `startDate` | Date | No | Project start date (YYYY-MM-DD) |
| `endDate` | Date | No | Project end date (YYYY-MM-DD) |
| `status` | String | Yes | "Active", "Completed", "In Progress", "Parked", "Not Started", "Not Applicable" |
| `isActive` | Boolean | Yes | Active status |
| `createdAt` | Timestamp | Yes | Creation timestamp |
| `updatedAt` | Timestamp | Yes | Last update timestamp |
| `createdBy` | String | Yes | User ID who created |
| `updatedBy` | String | No | User ID who last updated |
| `deletedAt` | Timestamp | No | Soft delete timestamp |
| `deletedBy` | String | No | User ID who deleted |

**Business Rules:**
- Completed projects hidden by default
- "View All" option shows all projects including completed

**Indexes:**
- `isActive` (Ascending), `organizationId` (Ascending), `status` (Ascending)
- `isActive` (Ascending), `status` (Ascending), `name` (Ascending)

---

## 3. users Collection

**Path:** `/users/{userId}`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `firstName` | String | Yes | First name |
| `lastName` | String | Yes | Last name |
| `email` | String | Yes | Email (unique) |
| `phone` | String | No | Phone number |
| `organizationIds` | Array | No | Array of organization IDs (multi-org support) |
| `role` | String | Yes | "user", "admin", "manager" |
| `isDisabled` | Boolean | Yes | Account disabled status |
| `isApproved` | Boolean | Yes | Admin approval status |
| `approvedBy` | String | No | User ID of approver |
| `approvedAt` | Timestamp | No | Approval timestamp |
| `rejectedBy` | String | No | User ID who rejected |
| `rejectedAt` | Timestamp | No | Rejection timestamp |
| `rejectionReason` | String | No | Reason for rejection |
| `canApproveExpenses` | Boolean | No | Can approve expense claims |
| `createdAt` | Timestamp | Yes | Registration timestamp |
| `updatedAt` | Timestamp | Yes | Last update timestamp |
| `lastLoginAt` | Timestamp | No | Last login timestamp |

**Sign-up Workflow:**
1. User registers → `isApproved: false`, `role: "user"`
2. Admin notified (in-app + email)
3. Admin approves/rejects
4. If approved → can login
5. If rejected → marked with `rejectedAt`, can re-apply

**Indexes:**
- `isApproved` (Ascending), `isDisabled` (Ascending)
- `email` (Ascending)

---

## 4. activities Collection

**Path:** `/activities/{activityId}`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | String | Yes | Activity name |
| `code` | String | Yes | Unique code |
| `description` | String | No | Activity description |
| `category` | String | No | Activity category |
| `estimatedHours` | Number | No | Estimated hours |
| `isActive` | Boolean | Yes | Active status |
| `createdAt` | Timestamp | Yes | Creation timestamp |
| `updatedAt` | Timestamp | Yes | Last update timestamp |
| `createdBy` | String | Yes | User ID who created |
| `updatedBy` | String | No | User ID who last updated |
| `deletedAt` | Timestamp | No | Soft delete timestamp |
| `deletedBy` | String | No | User ID who deleted |

**Indexes:**
- `isActive` (Ascending), `name` (Ascending)

---

## 5. categories Collection (NEW)

**Path:** `/categories/{categoryId}`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | String | Yes | Category name (e.g., "Travel") |
| `code` | String | Yes | Unique code (e.g., "TRAVEL") |
| `remarks` | String | No | Additional notes |
| `description` | String | No | Description |
| `icon` | String | No | Icon name for UI |
| `color` | String | No | Color code (#hex) |
| `sortOrder` | Number | No | Display order |
| `isActive` | Boolean | Yes | Active status |
| `createdAt` | Timestamp | Yes | Creation timestamp |
| `updatedAt` | Timestamp | Yes | Last update timestamp |
| `createdBy` | String | Yes | User ID who created |
| `updatedBy` | String | No | User ID who last updated |

**Sample Categories:**
- Travel, Food, Accommodation, Office Supplies, Software, Training

**Indexes:**
- `isActive` (Ascending), `sortOrder` (Ascending)

---

## 6. currency Collection (NEW)

**Path:** `/currency/{currencyId}`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | String | Yes | Currency name (e.g., "Indian Rupee") |
| `code` | String | Yes | ISO code (e.g., "INR") |
| `symbol` | String | Yes | Symbol (e.g., "₹") |
| `exchangeRate` | Number | No | Rate to base currency |
| `exchangeRateDate` | Timestamp | No | Last rate update |
| `isActive` | Boolean | Yes | Active status |
| `isDefault` | Boolean | No | Default currency flag |
| `createdAt` | Timestamp | Yes | Creation timestamp |
| `updatedAt` | Timestamp | Yes | Last update timestamp |
| `createdBy` | String | Yes | User ID who created |
| `updatedBy` | String | No | User ID who last updated |

**Sample Currencies:**
- INR, USD, EUR, GBP, AED

**Indexes:**
- `isActive` (Ascending), `code` (Ascending)

---

## 7. expenses Collection (NEW)

**Path:** `/expenses/{expenseId}`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `userId` | String | Yes | User who created expense |
| `organizationId` | String | No | Organization (optional) |
| `projectId` | String | No | Project (optional) |
| `activityId` | String | Yes | Activity reference |
| `categoryId` | String | Yes | Category reference |
| `currencyId` | String | Yes | Currency reference |
| `amount` | Number | Yes | Expense amount (decimal) |
| `date` | Date | Yes | Expense date (YYYY-MM-DD) |
| `remarks` | String | No | Notes/description |
| `fileUrl` | String | No | Receipt/bill upload (single file) |
| `fileName` | String | No | Original file name |
| `fileSize` | Number | No | File size in bytes |
| `status` | String | Yes | "draft", "submitted", "approved", "rejected", "paid" |
| `submittedAt` | Timestamp | No | Submission timestamp |
| `approvedBy` | String | No | Approval manager user ID |
| `approvedAt` | Timestamp | No | Approval timestamp |
| `rejectedBy` | String | No | User ID who rejected |
| `rejectedAt` | Timestamp | No | Rejection timestamp |
| `rejectionReason` | String | No | Reason for rejection |
| `paidAt` | Timestamp | No | Payment timestamp |
| `advanceAdjusted` | Number | No | Amount adjusted from advance |
| `advanceIds` | Array | No | Array of advance IDs used |
| `createdAt` | Timestamp | Yes | Creation timestamp |
| `updatedAt` | Timestamp | Yes | Last update timestamp |

**File Upload Constraints:**
- Max size: 5MB
- Allowed formats: PDF, JPEG, PNG, WORD (.doc, .docx)
- Single file per expense

**Approval Workflow:**
1. User creates expense (draft)
2. User submits → approvalManager notified
3. Manager approves/rejects
4. If approved → Admin marks as paid
5. Advance auto-adjusted if applicable

**Indexes:**
- `userId` (Ascending), `status` (Ascending), `date` (Descending)
- `approvedBy` (Ascending), `status` (Ascending)
- `status` (Ascending), `createdAt` (Descending)

---

## 8. advances Collection (NEW)

**Path:** `/advances/{advanceId}`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `userId` | String | Yes | Employee receiving advance |
| `amount` | Number | Yes | Advance amount |
| `adjustedAmount` | Number | No | Total amount adjusted |
| `remainingAmount` | Number | No | Balance remaining |
| `currencyId` | String | Yes | Currency reference |
| `remarks` | String | No | Notes |
| `purpose` | String | No | Reason for advance |
| `paymentMethod` | String | Yes | "Cash", "Bank Transfer", "Cheque" |
| `fileUrl` | String | No | Request/confirmation document |
| `paidBy` | String | Yes | Admin/authorized user ID |
| `paidAt` | Timestamp | No | Payment timestamp |
| `approvedBy` | String | No | Approver user ID |
| `approvedAt` | Timestamp | No | Approval timestamp |
| `createdAt` | Timestamp | Yes | Creation timestamp |
| `updatedAt` | Timestamp | Yes | Last update timestamp |
| `createdBy` | String | Yes | User ID who created |

**Indexes:**
- `userId` (Ascending), `remainingAmount` (Descending)

---

## 9. adjustments Sub-collection

**Path:** `/advances/{advanceId}/adjustments/{adjustmentId}`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `expenseId` | String | Yes | Expense claim ID |
| `amount` | Number | Yes | Amount adjusted |
| `adjustedAt` | Timestamp | Yes | Adjustment timestamp |
| `adjustedBy` | String | Yes | User ID who adjusted |

**Purpose:** Track partial/full adjustments of advances against expenses

---

## 10. notifications Collection (NEW)

**Path:** `/notifications/{notificationId}`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `userId` | String | Yes | Recipient user ID |
| `type` | String | Yes | "signup", "expense_submitted", "expense_approved", "expense_rejected" |
| `title` | String | Yes | Notification title |
| `message` | String | Yes | Notification body |
| `data` | Object | No | Related data (IDs, etc.) |
| `isRead` | Boolean | Yes | Read status |
| `readAt` | Timestamp | No | Read timestamp |
| `createdAt` | Timestamp | Yes | Creation timestamp |

**Indexes:**
- `userId` (Ascending), `isRead` (Ascending), `createdAt` (Descending)

---

## 🔐 Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    function isSignedIn() {
      return request.auth != null;
    }
    
    function isAdmin() {
      return isSignedIn() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    function isApproved() {
      return isSignedIn() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isApproved == true;
    }
    
    function isApprovalManager() {
      return isSignedIn() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.canApproveExpenses == true;
    }
    
    // Organizations
    match /organizations/{orgId} {
      allow read: if isApproved();
      allow write: if isAdmin();
    }
    
    // Projects
    match /projects/{projectId} {
      allow read: if isApproved();
      allow write: if isAdmin();
    }
    
    // Users
    match /users/{userId} {
      allow read: if isSignedIn();
      allow create: if true; // Signup
      allow update: if isAdmin() || request.auth.uid == userId;
      allow delete: if isAdmin();
    }
    
    // Activities
    match /activities/{activityId} {
      allow read: if isApproved();
      allow write: if isAdmin();
    }
    
    // Categories
    match /categories/{categoryId} {
      allow read: if isApproved();
      allow write: if isAdmin();
    }
    
    // Currency
    match /currency/{currencyId} {
      allow read: if isApproved();
      allow write: if isAdmin();
    }
    
    // Expenses
    match /expenses/{expenseId} {
      allow read: if isApproved();
      allow create: if isApproved();
      allow update: if isApproved() && (
        resource.data.userId == request.auth.uid || // Own expense
        isApprovalManager() || // Approval manager
        isAdmin()
      );
      allow delete: if isAdmin();
    }
    
    // Advances
    match /advances/{advanceId} {
      allow read: if isApproved();
      allow create: if isAdmin();
      allow update: if isAdmin();
      allow delete: if isAdmin();
      
      // Adjustments sub-collection
      match /adjustments/{adjustmentId} {
        allow read: if isApproved();
        allow write: if isAdmin();
      }
    }
    
    // Notifications
    match /notifications/{notificationId} {
      allow read: if isSignedIn() && resource.data.userId == request.auth.uid;
      allow create: if isAdmin();
      allow update: if isSignedIn() && resource.data.userId == request.auth.uid;
      allow delete: if isAdmin();
    }
  }
}
```

---

**End of Schema Document**
