# Database Structure Analysis & Recommendations

## 📋 My Understanding

### Current Collections Overview

#### 1. **organizations** (Existing)
**Current Fields:**
- `name` (string)
- `active` (boolean)
- `createdAt` (datetime)

**Additions Needed:**
- ✅ Already suggested in masterDataService.js:
  - `code` (string) - Unique organization code
  - `contactPerson` (string)
  - `email` (string)
  - `phone` (string)
  - `address` (string)
  - `isActive` (boolean) - Replace `active`
  - `updatedAt` (timestamp)

---

#### 2. **projects** (Existing + Updates Required)
**Current Fields:**
- `name` (string)
- `active` (boolean)
- `createdAt` (datetime)
- `customerName` (string)

**New Fields to Add:**
- `code` (string) ✅ - Unique project code
- `description` (string) ✅
- `startDate` (date) ✅
- `endDate` (date) - *Suggestion: Add this too*
- `status` (string) ✅ - Dropdown values:
  - "Active"
  - "Completed"
  - "In Progress"
  - "Parked"
  - "Not Started"
  - "Not Applicable"
- `organizationId` (string) - *Link to organization*

---

#### 3. **users** (Existing + Sign Up Flow)
**Current Fields:**
- `firstName` (string)
- `lastName` (string)
- `email` (string)
- `isDisabled` (boolean)
- `organizationId` (string)
- `phone` (string)
- `role` (string)
- `createdAt` (datetime)
- `isApproved` (boolean) ✅ - For admin approval

**Sign Up Flow:**
1. User fills signup form
2. Creates pending account (`isApproved: false`)
3. Admin gets notified
4. Admin approves/rejects
5. Only approved users can login

---

#### 4. **activities** ✅
Already created as per suggestion in masterDataService.js

---

#### 5. **categories** (NEW - For Expense Categories)
**Fields:**
- `name` (string)
- `active` (boolean)
- `remarks` (string)

**Purpose:** Categorize expenses (Travel, Food, Office, etc.)

---

#### 6. **currency** (NEW - Multi-Currency Support)
**Fields:**
- `name` (string) - e.g., "Indian Rupee"
- `active` (boolean)
- `code` (string) - e.g., "INR"
- `symbol` (string) - e.g., "₹"

**Purpose:** Support expenses in multiple currencies

---

#### 7. **expenses** (NEW - Expense Entry)
**Fields:**
- `userId` (string) - Who submitted
- `remarks` (string)
- `activityId` (string) - Link to activity
- `amount` (decimal/number)
- `category` (string) - Link to category
- `createdAt` (timestamp)
- `currency` (string) - Link to currency
- `date` (date) - Expense date
- `fileUrl` (string) - Receipt/bill upload

---

#### 8. **advances** (NEW - Employee Advance Tracking)
**Fields:**
- `amount` (decimal/number)
- `createdAt` (timestamp)
- `remarks` (string)
- `userId` (string) - Employee receiving advance
- `paidBy` (string) - Admin/authorized person userId

**Purpose:** Track advances and auto-adjust during expense reimbursement

---

## ❓ Questions & Clarifications

### 1. **Organizations**
**Q1:** Should `active` be renamed to `isActive` for consistency?
**Q2:** Do you want to keep `customerName` in projects or link via `organizationId`?

### 2. **Projects**
**Q3:** Should we add `endDate` field for project completion tracking?
**Q4:** Do you want `organizationId` to link projects to organizations?
**Q5:** Should project status affect visibility (e.g., hide completed projects)?

### 3. **Users - Sign Up & Approval**
**Q6:** What fields are required in signup form?
- ✅ firstName, lastName, email, phone, password
- ❓ organizationId - Should user select or admin assign?
- ❓ role - Should user select (User/Admin) or auto-assign as "User"?

**Q7:** How should admin be notified?
- Option A: In-app notification
- Option B: Email notification
- Option C: Both

**Q8:** What happens to rejected users?
- Delete account?
- Mark as rejected (add `rejectedAt` field)?
- Send rejection email?

**Q9:** Can rejected users re-apply?

**Q10:** Should we add email verification before admin approval?

### 4. **Expenses**
**Q11:** `category` field - Should this be:
- Option A: `categoryId` (string) - Reference to categories collection
- Option B: `category` (string) - Direct category name

**Q12:** `currency` field - Should this be:
- Option A: `currencyId` (string) - Reference to currency collection
- Option B: `currencyCode` (string) - e.g., "INR"

**Q13:** File upload - Multiple files or single file per expense?

**Q14:** Should expenses have status? (Draft, Submitted, Approved, Rejected, Paid)

**Q15:** Who approves expenses? Admin only or project manager too?

**Q16:** Should we add `projectId` to link expense to project?

### 5. **Advances**
**Q17:** Should advances have status? (Pending, Approved, Paid, Adjusted)

**Q18:** How to track adjustment?
- Should we add `adjustedAmount` field?
- Should we add `remainingAmount` field?
- Should we create separate `adjustments` sub-collection?

**Q19:** Can advances be partially adjusted across multiple expense claims?

**Q20:** Should advances require approval before payment?

**Q21:** Do we need `approvedBy` and `approvedAt` fields?

**Q22:** Should we track payment method? (Cash, Bank Transfer, etc.)

### 6. **General Questions**
**Q23:** Do you need audit trails?
- `createdBy`, `updatedBy`, `deletedBy` fields?
- `updatedAt`, `deletedAt` timestamps?

**Q24:** Soft delete or hard delete for records?

**Q25:** Do you need multi-organization support (one user in multiple orgs)?

---

## 💡 Suggestions & Recommendations

### 1. **Enhanced Field Naming Consistency**
```javascript
// Current inconsistency:
organizations: { active: boolean }
users: { isDisabled: boolean, isApproved: boolean }

// Suggested consistency:
All boolean fields should use "is" prefix:
- isActive (instead of active)
- isDisabled
- isApproved
```

### 2. **Improved Projects Collection**
```javascript
projects: {
  // Existing
  name: string,
  code: string,
  description: string,
  customerName: string,
  
  // New additions
  organizationId: string, // Link to organization
  startDate: date,
  endDate: date, // Add this
  status: string, // Active, Completed, In Progress, etc.
  
  // Budget tracking (optional)
  budget: number,
  actualCost: number,
  
  // Standard fields
  isActive: boolean,
  createdAt: timestamp,
  updatedAt: timestamp,
  createdBy: string, // userId
}
```

### 3. **Enhanced Users Collection**
```javascript
users: {
  // Personal info
  firstName: string,
  lastName: string,
  email: string,
  phone: string,
  
  // Organization & Role
  organizationId: string,
  role: string, // "admin", "user", "manager"
  
  // Account status
  isDisabled: boolean,
  isApproved: boolean,
  isEmailVerified: boolean, // NEW
  
  // Approval tracking
  approvedBy: string, // userId of approver
  approvedAt: timestamp,
  rejectedBy: string, // If rejected
  rejectedAt: timestamp,
  rejectionReason: string,
  
  // Timestamps
  createdAt: timestamp,
  updatedAt: timestamp,
  lastLoginAt: timestamp, // Track last login
}
```

### 4. **Enhanced Categories Collection**
```javascript
categories: {
  name: string,
  code: string, // NEW - Unique code like "TRAVEL", "FOOD"
  description: string, // More detailed than remarks
  icon: string, // Icon name for UI
  color: string, // Color code for UI
  isActive: boolean,
  sortOrder: number, // Display order
  createdAt: timestamp,
  updatedAt: timestamp,
}
```

### 5. **Enhanced Currency Collection**
```javascript
currency: {
  name: string, // "Indian Rupee"
  code: string, // "INR" (ISO 4217)
  symbol: string, // "₹"
  
  // Exchange rate (optional)
  exchangeRate: number, // To base currency (e.g., USD)
  exchangeRateDate: timestamp,
  
  isActive: boolean,
  isDefault: boolean, // Default currency for organization
  
  createdAt: timestamp,
  updatedAt: timestamp,
}
```

### 6. **Enhanced Expenses Collection**
```javascript
expenses: {
  // Who & What
  userId: string,
  projectId: string, // NEW - Link to project
  activityId: string,
  categoryId: string, // Reference to categories
  
  // Amount & Currency
  amount: number,
  currencyCode: string, // "INR"
  currencySymbol: string, // "₹" (denormalized)
  
  // Converted amount (if multi-currency)
  convertedAmount: number, // To base currency
  exchangeRate: number,
  
  // Details
  date: date, // Expense date
  remarks: string,
  description: string, // More detailed
  
  // Attachments
  fileUrls: array, // Multiple files
  
  // Approval workflow
  status: string, // "draft", "submitted", "approved", "rejected", "paid"
  submittedAt: timestamp,
  approvedBy: string,
  approvedAt: timestamp,
  rejectedBy: string,
  rejectedAt: timestamp,
  rejectionReason: string,
  paidAt: timestamp,
  
  // Advance adjustment
  advanceAdjusted: number,
  advanceIds: array, // Which advances were adjusted
  
  // Timestamps
  createdAt: timestamp,
  updatedAt: timestamp,
}
```

### 7. **Enhanced Advances Collection**
```javascript
advances: {
  // Who
  userId: string, // Employee
  paidBy: string, // Admin
  approvedBy: string, // If approval required
  
  // Amount tracking
  amount: number,
  adjustedAmount: number, // Total adjusted
  remainingAmount: number, // Remaining balance
  currencyCode: string,
  
  // Status & workflow
  status: string, // "pending", "approved", "paid", "fully_adjusted", "partially_adjusted"
  
  // Details
  remarks: string,
  purpose: string, // Reason for advance
  
  // Documents
  fileUrl: string,
  confirmationFileUrl: string, // Payment confirmation
  
  // Dates
  requestedAt: timestamp,
  approvedAt: timestamp,
  paidAt: timestamp,
  fullyAdjustedAt: timestamp,
  
  createdAt: timestamp,
  updatedAt: timestamp,
}
```

### 8. **NEW: Expense Adjustments Sub-collection**
```javascript
// Path: advances/{advanceId}/adjustments/{adjustmentId}
adjustments: {
  expenseId: string,
  amount: number,
  adjustedAt: timestamp,
  adjustedBy: string,
}
```

### 9. **NEW: Notifications Collection**
```javascript
notifications: {
  userId: string, // Recipient
  type: string, // "signup_request", "expense_submitted", "advance_request"
  title: string,
  message: string,
  data: object, // Related data
  isRead: boolean,
  readAt: timestamp,
  createdAt: timestamp,
}
```

### 10. **Security Rules Enhancement**
```javascript
// Example for expenses with approval workflow
match /expenses/{expenseId} {
  allow read: if isSignedIn();
  allow create: if isSignedIn();
  allow update: if isSignedIn() && (
    resource.data.userId == request.auth.uid || // Own expense
    isAdmin() || // Admin can update
    request.resource.data.status == "approved" // Approver
  );
  allow delete: if isAdmin();
}
```

---

## 🚀 Implementation Priority

### Phase 1: Core Updates (Week 1)
1. ✅ Update existing collections with new fields
2. ✅ Create categories collection
3. ✅ Create currency collection
4. ✅ Implement sign-up form
5. ✅ Admin approval workflow

### Phase 2: Expense System (Week 2)
1. ✅ Create expenses collection
2. ✅ Build expense entry form
3. ✅ Implement file upload
4. ✅ Category & currency selection
5. ✅ Expense listing & filtering

### Phase 3: Advances System (Week 3)
1. ✅ Create advances collection
2. ✅ Build advance request form
3. ✅ Admin advance management
4. ✅ Automatic adjustment logic
5. ✅ Balance tracking

### Phase 4: Refinements (Week 4)
1. ✅ Approval workflows
2. ✅ Notifications system
3. ✅ Reports & analytics
4. ✅ Email notifications
5. ✅ Testing & bug fixes

---

## 📊 Sample Data Structures

### Sample Category Document
```json
{
  "id": "cat_001",
  "name": "Travel",
  "code": "TRAVEL",
  "description": "Business travel expenses",
  "icon": "airplane-outline",
  "color": "#FF6B35",
  "isActive": true,
  "sortOrder": 1,
  "createdAt": "2025-11-27T12:00:00Z"
}
```

### Sample Currency Document
```json
{
  "id": "curr_001",
  "name": "Indian Rupee",
  "code": "INR",
  "symbol": "₹",
  "exchangeRate": 1,
  "isActive": true,
  "isDefault": true,
  "createdAt": "2025-11-27T12:00:00Z"
}
```

### Sample Expense Document
```json
{
  "id": "exp_001",
  "userId": "user_123",
  "projectId": "proj_456",
  "activityId": "act_789",
  "categoryId": "cat_001",
  "amount": 5000,
  "currencyCode": "INR",
  "currencySymbol": "₹",
  "date": "2025-11-25",
  "remarks": "Client meeting in Mumbai",
  "fileUrls": ["receipt_001.jpg", "invoice_001.pdf"],
  "status": "submitted",
  "submittedAt": "2025-11-25T14:30:00Z",
  "createdAt": "2025-11-25T14:25:00Z"
}
```

### Sample Advance Document
```json
{
  "id": "adv_001",
  "userId": "user_123",
  "paidBy": "admin_001",
  "amount": 10000,
  "adjustedAmount": 5000,
  "remainingAmount": 5000,
  "currencyCode": "INR",
  "status": "partially_adjusted",
  "remarks": "Advance for upcoming business trip",
  "purpose": "Travel expenses",
  "fileUrl": "advance_request_001.pdf",
  "paidAt": "2025-11-20T10:00:00Z",
  "createdAt": "2025-11-20T09:00:00Z"
}
```

---

## 📝 Next Steps

1. **Review & Answer Questions** - Please provide answers to clarification questions above
2. **Approve/Modify Suggestions** - Let me know which suggestions to implement
3. **Create Updated Schema** - I'll create complete Firestore schema with all fields
4. **Update masterDataService.js** - Add new collections (categories, currency, expenses, advances)
5. **Build Forms** - Create UI forms for all new features
6. **Implement Workflows** - Sign-up approval, expense submission, advance adjustment

---

**Would you like me to proceed with implementation based on these suggestions, or do you need modifications?**
