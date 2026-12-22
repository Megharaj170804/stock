
import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, confirmPasswordReset, type Auth } from "firebase/auth";
import { initializeFirestore, serverTimestamp as firestoreTimestamp, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";


const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId:     import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Warn if any required env var is missing (caught immediately in dev)
const REQUIRED_KEYS = [
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_AUTH_DOMAIN",
  "VITE_FIREBASE_PROJECT_ID",
  "VITE_FIREBASE_STORAGE_BUCKET",
  "VITE_FIREBASE_MESSAGING_SENDER_ID",
  "VITE_FIREBASE_APP_ID",
] as const;

export const missingFirebaseKeys = REQUIRED_KEYS.filter((key) => !import.meta.env[key]);
export const isFirebaseConfigured = missingFirebaseKeys.length === 0;

const getMissingConfigError = () =>
  new Error(
    `Firebase is not configured. Missing env vars in .env: ${missingFirebaseKeys.join(", ")}`
  );

// Initialize Firebase only when all required env vars are present so missing
// configuration does not throw at module load time and cause a blank screen.
let app: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let storageInstance: FirebaseStorage | null = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  authInstance = getAuth(app);
  // Force long polling so the APIs show up cleanly in the Network tab as readable requests
  dbInstance = initializeFirestore(app, {
    experimentalForceLongPolling: true,
  });
  storageInstance = getStorage(app);
} else {
  missingFirebaseKeys.forEach((key) => {
    console.warn(`⚠️  Missing Firebase env var: ${key}. Check your .env file.`);
  });
}

export const auth = authInstance as Auth;
export const db = dbInstance as Firestore;
export const storage = storageInstance as FirebaseStorage;
export const serverTimestamp = firestoreTimestamp;

const requireAuth = (): Auth => {
  if (!authInstance) {
    throw getMissingConfigError();
  }
  return authInstance;
};

// Auth functions
export const registerUser = async (email: string, password: string) => {
  return createUserWithEmailAndPassword(requireAuth(), email, password);
};

export const loginUser = async (email: string, password: string) => {
  return signInWithEmailAndPassword(requireAuth(), email, password);
};

export const logoutUser = async () => {
  return signOut(requireAuth());
};

// Password reset functions
export const sendPasswordResetEmailToUser = async (email: string) => {
  return sendPasswordResetEmail(requireAuth(), email);
};

export const resetPassword = async (oobCode: string, newPassword: string) => {
  return confirmPasswordReset(requireAuth(), oobCode, newPassword);
};

// Date formatting helper
export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

// Time formatting helper
export const formatTime = (date: Date): string => {
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Format date and time
export const formatDateTime = (date: Date): string => {
  return `${formatDate(date)} ${formatTime(date)}`;
};
