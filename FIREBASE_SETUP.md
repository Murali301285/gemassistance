# 🚀 Firebase Setup - Quick Start Guide

## ✅ Configuration Complete!

Your Firebase project has been configured successfully with the following details:

### Project Information
- **Project ID:** expense-ca1a1
- **Project Number:** 994550487083
- **Storage Bucket:** expense-ca1a1.firebasestorage.app
- **Auth Domain:** expense-ca1a1.firebaseapp.com
- **Platform:** Web (with Analytics enabled)
- **Measurement ID:** G-D6JCVPLC46

### Configuration File Updated
✅ `src/config/firebase.js` - Updated with your web platform credentials
✅ Firebase Analytics - Enabled and configured

---

## 🔧 Next Steps to Complete Setup

### 1. Enable Firebase Authentication
1. Go to [Firebase Console](https://console.firebase.google.com/project/expense-ca1a1)
2. Navigate to **Build** → **Authentication**
3. Click **Get Started**
4. Enable **Email/Password** sign-in provider
5. Add test users:
   ```
   Email: admin@gemassistant.com
   Password: admin123
   (Mark as admin in Firestore users collection)
   
   Email: user@gemassistant.com
   Password: user123
   ```

### 2. Create Firestore Database
1. In Firebase Console, go to **Build** → **Firestore Database**
2. Click **Create Database**
3. Select **Start in production mode**
4. Choose location: **asia-south1** (Mumbai) - closest to India
5. Click **Enable**

### 3. Set Up Security Rules
Copy and paste these rules in **Firestore Database** → **Rules**:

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
    
    // Master Data - Admin only write, all users read
    match /organizations/{doc} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    match /projects/{doc} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    match /users/{doc} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    match /activities/{doc} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    match /ticketTypes/{doc} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
  }
}
```

### 4. Create Initial Admin User in Firestore
After enabling Authentication, create a user document:

**Collection:** `users`
**Document ID:** (same as auth UID)

```json
{
  "name": "Admin User",
  "email": "admin@gemassistant.com",
  "role": "admin",
  "phone": "+91 12345 67890",
  "isActive": true,
  "createdAt": "2025-11-27T11:00:00.000Z",
  "updatedAt": "2025-11-27T11:00:00.000Z"
}
```

### 5. Add Sample Organizations (Optional)
Go to **Firestore Database** → **Start collection**

**Collection ID:** `organizations`

Add sample documents:

```json
{
  "name": "Silotech Solutions",
  "code": "SILO001",
  "contactPerson": "Manager Name",
  "email": "contact@silotech.com",
  "phone": "+91 98765 43210",
  "address": "Tech Park, Bangalore",
  "isActive": true
}
```

---

## 🧪 Testing the Connection

### Test 1: Check Firebase Connection
Start your app and check the browser console:
```bash
npm run web
```

You should see Firebase initializing without errors.

### Test 2: Test Authentication
1. Try logging in with test credentials
2. Check Firebase Console → Authentication for new user

### Test 3: Test Firestore Operations
1. Navigate to Admin Masters
2. Click on Organizations
3. Try creating a new organization
4. Verify it appears in Firebase Console → Firestore

---

## 📊 Database Collections to Create

You'll need these collections (they'll be auto-created on first write):
- ✅ `users` - User management
- ✅ `organizations` - Company organizations
- ✅ `projects` - Project tracking
- ✅ `activities` - Task activities
- ✅ `ticketTypes` - Support ticket categories
- 📝 `expenses` - Expense records (future)
- 📝 `tasks` - Task management (future)
- 📝 `tickets` - Support tickets (future)

---

## 🔐 Security Checklist

- [x] Firebase credentials configured
- [ ] Authentication enabled
- [ ] Firestore database created
- [ ] Security rules deployed
- [ ] Admin user created
- [ ] Test login successful
- [ ] Test CRUD operations

---

## 🐛 Troubleshooting

### Error: "Firebase app not initialized"
**Solution:** Restart your development server (npm run web)

### Error: "Missing or insufficient permissions"
**Solution:** 
1. Check Firestore security rules are deployed
2. Ensure user is authenticated
3. Verify admin role in users collection

### Error: "Network request failed"
**Solution:**
1. Check internet connection
2. Verify Firebase project is active
3. Check API key is correct

---

## 📞 Support

For detailed documentation, see:
- [FIREBASE_DOCUMENTATION.md](./FIREBASE_DOCUMENTATION.md) - Complete database schema
- [Firebase Console](https://console.firebase.google.com/project/expense-ca1a1)

---

**Project Status:** ✅ Firebase Configured
**Last Updated:** 2025-11-27
**Ready for Development:** YES 🚀
