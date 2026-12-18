import { initializeApp } from "firebase/app";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported as isAnalyticsSupported, logEvent } from "firebase/analytics";

// Firebase configuration (supports environment variable overrides for multi-environment scaling)
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "AIzaSyCwg-1AdZVAN-DBtHLgkUYTU7cMhNbYojE",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "store-for-all-c42fa.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "store-for-all-c42fa",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "store-for-all-c42fa.firebasestorage.app",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "632956842036",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "1:632956842036:web:f96adb4be074a7468c9a61",
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID || "G-S2PPY745WX"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore with multi-tab IndexedDB offline persistence when supported
let db;
try {
  if (typeof window !== "undefined" && typeof indexedDB !== "undefined") {
    db = initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager()
      })
    });
  } else {
    db = getFirestore(app);
  }
} catch (err) {
  // Fallback if Firestore was already initialized (e.g. HMR) or persistence unavailable
  db = getFirestore(app);
}

// Initialize Firebase Authentication & Cloud Storage
const auth = getAuth(app);
const storage = getStorage(app);

// Initialize Firebase Analytics safely (skips SSR / jsdom / unsupported browsers)
let analytics = null;
if (typeof window !== "undefined" && !/jsdom/i.test(navigator?.userAgent || "")) {
  isAnalyticsSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {});
}

// Unified SPA page_view tracker for Google Analytics (gtag.js) + Firebase Analytics
export function trackPageView(pagePath, pageTitle) {
  if (typeof window === "undefined") return;
  const path = pagePath || window.location.pathname;
  const title = pageTitle || document?.title || "Krishna General Store";

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", "page_view", {
        page_path: path,
        page_title: title,
        page_location: window.location.href
      });
    }
    if (analytics) {
      logEvent(analytics, "page_view", {
        page_path: path,
        page_title: title
      });
    }
  } catch (err) {
    // Analytics should never interrupt app flow
  }
}

export { app, db, auth, storage, analytics };
export default db;
