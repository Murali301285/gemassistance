# Implementation Roadmap - Phase 1-4

## Project: GemAssistanceAG - Complete System Implementation
**Started:** 2025-11-27  
**Target Completion:** 4 Weeks

---

## ✅ Phase 1: Core Updates & Master Data (Week 1)

### Day 1-2: Database Schema & Services
- [x] Create complete Firestore schema (FIRESTORE_SCHEMA.md)
- [x] Update masterDataService.js with all collections
- [x] Add audit trail fields (createdBy, updatedBy, deletedBy)
- [x] Implement soft delete across all collections

### Day 3-4: Update Existing Collections
- [ ] Update OrganizationForm to include all new fields
- [ ] Update ProjectForm with:
  - Status dropdown (Active, Completed, In Progress, Parked, Not Started, Not Applicable)
  - Start Date & End Date pickers
  - Organization dropdown
  - "View All Projects" toggle (show/hide completed)
- [ ] Create CategoryForm (name, code, remarks, icon, color)
- [ ] Create CurrencyForm (name, code, symbol, exchange rate)

### Day 5-7: User Sign-Up & Approval Workflow
- [ ] Create SignUpScreen with fields:
  - firstName, lastName, email, phone, password
  - Organization selection (optional multi-org)
  - Auto-assign role = "user"
- [ ] Create Admin User Approval Screen:
  - List pending users
  - Approve/Reject actions
  - Assign organization
  - Modify role if needed
- [ ] Implement notifications:
  - In-app notification component
  - Email notification service (Firebase Functions or third-party)
- [ ] Update LoginScreen to check `isApproved` status
- [ ] Handle rejected users (can re-apply)

**Deliverables:**
- ✅ All master data forms functional
- ✅ Sign-up workflow complete
- ✅ Admin approval system working
- ✅ Notifications active

---

## 📋 Phase 2: Expense System (Week 2)

### Day 8-9: Expense Entry Form
- [ ] Create ExpenseEntryForm with fields:
  - Activity dropdown (from activities collection)
  - Category dropdown (from categories collection)
  - Amount input (number, 2 decimals)
  - Currency dropdown (from currency collection) 
  - Date picker
  - Project dropdown (optional)
  - Organization dropdown (optional)
  - Remarks (textarea)
  - File upload (single file, max 5MB, PDF/JPEG/PNG/WORD)
- [ ] Implement file upload to Firebase Storage:
  - Validate file type and size
  - Upload to Storage
  - Save URL to expense document
- [ ] Status: Draft by default
- [ ] Save as Draft functionality
- [ ] Submit for Approval button

### Day 10-11: Expense Approval Workflow
- [ ] Create Expense Approval Manager Screen:
  - List submitted expenses
  - Filter by date, user, status
  - View expense details
  - Approve/Reject actions
  - Add rejection reason
- [ ] Implement approval notifications:
  - Notify user on approval
  - Notify user on rejection
- [ ] Create "My Expenses" screen for users:
  - View all expenses with status
  - Edit draft expenses
  - Re-submit rejected expenses
  - Filter by date range, status

### Day 12-14: Expense Management & Reports
- [ ] Update ExpensesScreen with:
  - Date range filter (from/to)
  - Amount and Status as separate columns
  - Indian currency formatting (1,00,000.00)
  - Status filters (Draft, Submitted, Approved, Rejected, Paid)
  - Export to CSV functionality
- [ ] Create Mark as Paid functionality (Admin only)
- [ ] Integrate advance adjustment on payment
- [ ] Create Expense Reports:
  - By user
  - By category
  - By project
  - By date range
  - Total and average calculations

**Deliverables:**
- ✅ Complete expense entry system
- ✅ Approval workflow functional
- ✅ Reports and analytics

---

## 💰 Phase 3: Advances System (Week 3)

### Day 15-16: Advance Request & Management
- [ ] Create Advance Request Form (Admin/Authorized only):
  - User dropdown (employee)
  - Amount input
  - Currency dropdown
  - Purpose/Remarks
  - Payment method dropdown (Cash, Bank Transfer, Cheque)
  - Confirmation file upload
  - Approved By field
  - Approved At timestamp
- [ ] Create Advance Management Screen:
  - List all advances
  - Filter by user, date range
  - Show: Amount, Adjusted, Remaining
  - Edit advance details
  - View adjustment history

### Day 17-18: Automatic Adjustment Logic
- [ ] Implement `processAdvanceAdjustment` function:
  - Find oldest advance with remaining balance
  - Deduct from advance up to expense amount
  - Create adjustment record in sub-collection
  - Update advance: adjustedAmount, remainingAmount
  - Update expense: advanceAdjusted, advanceIds
  - Support partial adjustments across multiple advances
- [ ] Create Adjustment History View:
  - Per advance: list all adjustments
  - Per expense: show which advances were used
  - Timeline view of adjustments

### Day 19-21: Advance Reports & Notifications
- [ ] Create Advance Balance Report:
  - Per user: Total advance, Adjusted, Remaining
  - Overall summary
  - Export functionality
- [ ] Create notifications:
  - Advance approved/paid
  - Advance fully adjusted
  - Low balance alerts
- [ ] Add advance info to user profile:
  - Current advance balance
  - Recent adjustments

**Deliverables:**
- ✅ Complete advance management system
- ✅ Automatic adjustment working
- ✅ Reports and tracking

---

## 🎯 Phase 4: Refinements & Polish (Week 4)

### Day 22-23: Notification System
- [ ] Create Notification Center Screen:
  - List all notifications
  - Mark as read
  - Filter by type
  - Clear all
- [ ] Add notification badge to header:
  - Unread count
  - Click to view notifications
- [ ] Implement email notifications (optional):
  - Firebase Cloud Functions for email
  - SendGrid/Mailgun integration
  - Templates for each notification type

### Day 24-25: UI/UX Refinements
- [ ] Add loading states to all forms
- [ ] Add success/error toasts
- [ ] Implement form validation:
  - Required fields
  - Email format
  - Phone number format
  - File size/type validation
  - Amount > 0validation
- [ ] Add confirmation dialogs for:
  - Delete operations
  - Reject actions
  - Approve actions
- [ ] Improve mobile responsiveness
- [ ] Add empty states for lists

### Day 26-27: Testing & Bug Fixes
- [ ] Test all CRUD operations
- [ ] Test approval workflows
- [ ] Test advance adjustment logic
- [ ] Test file uploads
- [ ] Test notifications
- [ ] Test filters and search
- [ ] Fix any bugs found
- [ ] Performance optimization:
  - Lazy loading
  - Pagination
  - Image optimization

### Day 28: Documentation & Deployment
- [ ] Update README.md
- [ ] Create user manual
- [ ] Create admin guide- [ ] Deploy Firebase security rules
- [ ] Set up Firebase indexes
- [ ] Configure Firebase backup
- [ ] Final testing on production

**Deliverables:**
- ✅ All systems tested and working
- ✅ Documentation complete
- ✅ Production ready

---

## 📊 Progress Tracking

### Current Status
- [x] Firebase configuration
- [x] Complete schema designed
- [x] masterDataService.js updated
- [x] OrganizationForm created
- [x] ProjectForm created
- [x] Forgot Password feature
- [x] Indian currency formatting
- [ ] CategoryForm
- [ ] CurrencyForm
- [ ] SignUpScreen
- [ ] Admin Approval System
- [ ] Expense Entry Form
- [ ] Expense Approval Workflow
- [ ] Advance Management
- [ ] Automatic Adjustments
- [ ] Notification System

### Completion: 20%

---

## 🔧 Technical Stack

**Frontend:**
- React Native (Expo)
- React Navigation
- React Native Paper
- Firebase SDK v9

**Backend:**
- Firebase Authentication
- Firebase Firestore
- Firebase Storage
- Firebase Cloud Functions (optional for emails)
- Firebase Cloud Messaging (optional for push)

**Additional Services:**
- SendGrid/Mailgun (email notifications)
- Firebase Analytics

---

## 📝 Forms to Create

### Master Data Forms
1. ✅ OrganizationForm - Done
2. ✅ ProjectForm - Done  
3. [ ] CategoryForm - Pending
4. [ ] CurrencyForm - Pending
5. [ ] ActivityForm - Pending

### User Management Forms
6. [ ] SignUpScreen - Pending
7. [ ] UserApprovalScreen - Pending
8. [ ] UserProfileScreen - Pending

### Expense Forms
9. [ ] ExpenseEntryForm - Pending
10. [ ] ExpenseApprovalScreen - Pending
11. [ ] MyExpensesScreen - Pending

### Advance Forms
12. [ ] AdvanceRequestForm - Pending
13. [ ] AdvanceManagementScreen - Pending
14. [ ] AdvanceBalanceScreen - Pending

### Additional Screens
15. [ ] NotificationCenter - Pending
16. [ ] ReportsScreen - Pending
17. [ ] DashboardScreen - Pending

---

## 🚨 Critical Path Items

1. **User Sign-Up & Approval** - Blocks user onboarding
2. **Expense Entry Form** - Core functionality
3. **Approval Workflow** - Core functionality
4. **Advance Adjustment Logic** - Complex, needs testing
5. **File Upload** - Storage setup required
6. **Notifications** - User engagement

---

## 🎯 Success Criteria

### Phase 1
- ✅ All master data manageable
- ✅ Users can sign up
- ✅ Admins can approve/reject
- ✅ Multi-organization support works

### Phase 2
- ✅ Users can create/submit expenses
- ✅ Managers can approve/reject
- ✅ Files upload successfully
- ✅ Status workflow correct

### Phase 3
- ✅ Admins can create advances
- ✅ Advances auto-adjust on payment
- ✅ Balances track correctly
- ✅ Partial adjustments work

### Phase 4
- ✅ All notifications work
- ✅ No critical bugs
- ✅ Performance acceptable
- ✅ Ready for production

---

## 📞 Next Immediate Tasks

**Tomorrow (Day 1):**
1. Create CategoryForm
2. Create CurrencyForm
3. Update AdminScreen to include Categories and Currency
4. Add navigation routes

**Day After (Day 2):**
1. Create SignUpScreen
2. Update AuthContext for sign-up
3. Create UserApprovalScreen for admin
4. Test sign-up workflow

**Will proceed with this plan. Confirm to continue or request changes!**
