import { getApp, getApps, initializeApp, FirebaseApp } from 'firebase/app';
import { Auth, getAuth, GoogleAuthProvider } from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';

export const EXPECTED_PROJECT_ID = 'bu-academic-mail';
export const EXPECTED_AUTH_DOMAIN = 'bu-academic-mail.firebaseapp.com';

// Canonical lowercase @bu.ac.th institutional email check (matches firestore.rules)
export const CANONICAL_BU_EMAIL_REGEX = /^[a-z0-9._%+\-]+@bu\.ac\.th$/;

export function isCanonicalBuEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return (
    email.length >= 11 &&
    email.length <= 128 &&
    CANONICAL_BU_EMAIL_REGEX.test(email)
  );
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

export const firebaseConfigError: string | null = (() => {
  if (
    !firebaseConfig.apiKey ||
    !firebaseConfig.authDomain ||
    !firebaseConfig.projectId ||
    !firebaseConfig.storageBucket ||
    !firebaseConfig.messagingSenderId ||
    !firebaseConfig.appId
  ) {
    return 'ยังไม่ได้ตั้งค่า Environment Variables ของ Firebase (VITE_FIREBASE_*) ให้ครบถ้วน';
  }
  if (
    firebaseConfig.projectId !== EXPECTED_PROJECT_ID ||
    firebaseConfig.authDomain !== EXPECTED_AUTH_DOMAIN
  ) {
    return `ค่าการเชื่อมต่อ Firebase ไม่ตรงกับโปรเจกต์ที่กำหนด (${EXPECTED_PROJECT_ID})`;
  }
  return null;
})();

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

if (!firebaseConfigError) {
  appInstance = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  authInstance = getAuth(appInstance);
  dbInstance = getFirestore(appInstance);
}

export const firebaseApp = appInstance;
export const auth = authInstance;
export const db = dbInstance;

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});
