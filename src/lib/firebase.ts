import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

export const FIREBASE_API_KEY =
  import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyADtHImkACxl94pydBlPDglN3PI2N8ODVw";

const firebaseConfig = {
  apiKey: FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "cbraqua-769e9.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "cbraqua-769e9",
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "cbraqua-769e9.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "673393091761",
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID || "1:673393091761:web:f7df54475db7ee74cbae90",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-N2JW1J3M7P",
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

// Initialize Analytics only where browser IndexedDB/cookies support it
export const analyticsPromise =
  typeof window !== "undefined"
    ? isSupported()
        .then((ok) => (ok ? getAnalytics(firebaseApp) : null))
        .catch(() => null)
    : Promise.resolve(null);
