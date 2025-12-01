// Firebase Configuration
// Project: expense-ca1a1
// Platform: Web
// Updated: 2025-11-27

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';

// Firebase web app configuration
const firebaseConfig = {
    apiKey: "AIzaSyBQTpWRsD1e_zx5Z_n_EPd8MybypE4Xric",
    authDomain: "expense-ca1a1.firebaseapp.com",
    projectId: "expense-ca1a1",
    storageBucket: "expense-ca1a1.firebasestorage.app",
    messagingSenderId: "994550487083",
    appId: "1:994550487083:web:70593a92135920d5b9f26e",
    measurementId: "G-D6JCVPLC46"
};

// Initialize Firebase
let app;
let auth;
let db;
let storage;
let analytics;

try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);

    // Initialize Analytics (only for web platform)
    if (typeof window !== 'undefined') {
        analytics = getAnalytics(app);
    }

    console.log('✅ Firebase initialized successfully');
} catch (error) {
    console.error('❌ Firebase initialization error:', error);
}

export { auth, db, storage, analytics };
export default app;
