/**
 * Firebase Emulator Configuration
 * For LOCAL DEVELOPMENT ONLY
 * Use this instead of firebase-config.js when running emulator
 */

// Emulator configuration (local development)
const firebaseConfig = {
    apiKey: "fake-key-for-emulator",
    authDomain: "localhost",
    projectId: "emulator",
    storageBucket: "emulator.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:emulator"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Get references
const db = firebase.firestore();
const auth = firebase.auth();

// Connect to local emulators (ONLY during development!)
// These must be called BEFORE any Firestore or Auth calls

if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
    console.log("🔥 Using Firebase EMULATOR (Local Development)");
    
    // Connect Firestore to local emulator
    db.useEmulator("localhost", 8080);
    
    // Connect Auth to local emulator
    auth.useEmulator("http://localhost:9099", {
        disableWarnings: true
    });
    
    // Disable persistence for emulator (speeds up development)
    db.disablePersistence()
        .catch(err => console.warn("Persistence already disabled"));
} else {
    console.log("☁️ Using Firebase CLOUD (Production)");
    
    // Enable offline persistence for cloud
    db.enablePersistence().catch((err) => {
        if (err.code == 'failed-precondition') {
            console.log('Multiple tabs open, persistence disabled');
        } else if (err.code == 'unimplemented') {
            console.log('Browser does not support persistence');
        }
    });
}

// Export database reference
window.firebaseDB = db;
window.firebaseAuth = auth;

console.log("✅ Firebase Emulator initialized successfully");
console.log("📍 Auth Emulator: http://localhost:9099");
console.log("📍 Firestore Emulator: http://localhost:8080");
console.log("📍 Emulator UI: http://localhost:4000");
