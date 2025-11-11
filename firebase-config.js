/**
 * Firebase Configuration
 * Initialize Firebase and Firestore for real-time sync
 * 
 * For local development with emulator:
 *   Use firebase-emulator-config.js instead
 * 
 * For cloud production:
 *   Update the firebaseConfig below with your credentials
 */

const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

// Detect if using emulator (for development)
const useEmulator = location.hostname === "localhost" || location.hostname === "127.0.0.1";

if (useEmulator) {
    console.log("🔥 Using Firebase EMULATOR (Local Development)");
    db.useEmulator("localhost", 8080);
    auth.useEmulator("http://localhost:9099", { disableWarnings: true });
    db.disablePersistence().catch(err => console.warn("Persistence already disabled"));
} else {
    console.log("☁️ Using Firebase CLOUD (Production)");
    // Enable offline persistence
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

console.log('Firebase initialized successfully');
