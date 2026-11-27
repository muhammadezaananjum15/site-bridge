import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env?.VITE_FIREBASE_API_KEY || "AIzaSyBqpyqz1ZfqrICXY1eEdErROXFZOKhLQ_Q",
  authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN || "sitebridge-30a04.firebaseapp.com",
  projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID || "sitebridge-30a04",
  storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET || "sitebridge-30a04.firebasestorage.app",
  messagingSenderId: import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID || "969613808950",
  appId: import.meta.env?.VITE_FIREBASE_APP_ID || "1:969613808950:web:56c6d20d9a89423c854f97",
  measurementId: import.meta.env?.VITE_FIREBASE_MEASUREMENT_ID || "G-60L4Y4G7N2"
};

// Initialize Firebase Core App
export const app = initializeApp(firebaseConfig);

// Initialize Firebase Backend Services
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);

// Initialize Firebase Analytics safely (ensures support in browser/environment)
export let analytics = null;
if (typeof window !== "undefined") {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch((err) => {
      console.warn("Firebase Analytics not initialized:", err);
    });
}

export default app;
