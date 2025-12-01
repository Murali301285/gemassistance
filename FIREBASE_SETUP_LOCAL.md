# 🔥 Firebase Setup for Local Testing (expense-ca1a1)

## ✅ Current Status
- **Project**: expense-ca1a1
- **Configuration**: Already set in `src/config/firebase.js` ✅
- **Server**: Running locally on http://localhost:8082 ✅
- **Next Step**: Enable authentication and create users

---

## 🛠️ Firebase Console Setup (5 Minutes)

### Step 1: Enable Email/Password Authentication

1. **Open Firebase Console:**
   - Go to: https://console.firebase.google.com/project/expense-ca1a1/authentication/providers

2. **Enable Email/Password:**
   - Click on "Email/Password" in the Sign-in providers list
   - Toggle **"Enable"** to ON
   - Click **"Save"**

### Step 2: Create Admin User

1. **Go to Users Tab:**
   - Visit: https://console.firebase.google.com/project/expense-ca1a1/authentication/users

2. **Add User:**
   - Click **"Add User"** button
   - **Email:** `admin@silotech.com`
   - **Password:** `admin123`
   - Click **"Add User"**

3. **Get User ID (UID):**
   - After creating, click on the user
   - Copy the **User UID** (you'll need this for the next step)

### Step 3: Create Admin User Document in Firestore

1. **Go to Firestore Database:**
   - Visit: https://console.firebase.google.com/project/expense-ca1a1/firestore/data

2. **Create Collection (if not exists):**
   - Click **"Start collection"**
   - Collection ID: `users`
   - Click "Next"

3. **Add Document:**
   - **Document ID:** Paste the User UID you copied earlier
   - Add the following fields:
   
   | Field Name | Type | Value |
   |------------|------|-------|
   | `email` | string | `admin@silotech.com` |
   | `name` | string | `Admin User` |
   | `role` | string | `admin` |
   | `isAdmin` | boolean | `true` |
   | `isApproved` | boolean | `true` |
   | `isDisabled` | boolean | `false` |
   | `createdAt` | timestamp | (current timestamp) |

4. **Save the document**

---

## 🎯 Test Login & Logout

After completing the setup above:

### ✅ Test Login:
1. Go to http://localhost:8082
2. Enter:
   - **Email:** `admin@silotech.com`
   - **Password:** `admin123`
3. Click **"Sign In"**
4. **Expected:** Navigate to main app

### ✅ Test Logout:
1. After logging in, click the **hamburger menu** (☰) in the top-left
2. Scroll down to **"Logout"**
3. Click **"Logout"**
4. **Expected:** Confirmation dialog appears
5. Click **"Logout"** again
6. **Expected:** Returns to login screen

---

## 🐛 Troubleshooting

### If Login Still Shows Error:
1. **Check browser console** (F12) for specific error message
2. **Verify Firebase config** in `src/config/firebase.js`:
   - Project ID should be `expense-ca1a1` ✅
   - API key should match your Firebase project

### If "Account Pending" Error:
- Make sure `isApproved` is set to `true` in the Firestore user document

### If "Account Disabled" Error:
- Make sure `isDisabled` is set to `false` in the Firestore user document

---

## 📝 Quick Links

- **Firebase Console:** https://console.firebase.google.com/project/expense-ca1a1
- **Authentication:** https://console.firebase.google.com/project/expense-ca1a1/authentication/users
- **Firestore:** https://console.firebase.google.com/project/expense-ca1a1/firestore/data
- **Local App:** http://localhost:8082

---

## ⚡ After Setup Complete

Once you've completed the Firebase setup:

1. **Refresh** http://localhost:8082
2. **Login** with `admin@silotech.com` / `admin123`
3. **Test logout** from the drawer menu

**Both login and logout will work perfectly!** ✅

---

## 📌 Notes

- **No hosting/deployment** - App runs locally only
- **Firebase project:** expense-ca1a1 (for authentication and database)
- **Port:** 8082
- **All fixes applied:** Loading indicators, error messages, logout functionality

---

**Estimated time to complete setup: 5 minutes**  
**After setup, everything will work!** 🚀
