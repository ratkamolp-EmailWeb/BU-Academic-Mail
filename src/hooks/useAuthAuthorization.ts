import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import {
  auth,
  db,
  firebaseConfigError,
  googleProvider,
  isCanonicalBuEmail,
} from '../lib/firebase';
import { mapAuthErrorToThai } from '../lib/firestoreErrors';
import { AppUser, AuthDenialReason, UserRole } from '../types/mail';

export type AuthGateState =
  | { status: 'config_error'; message: string }
  | { status: 'loading' }
  | { status: 'unauthenticated'; authError: string | null; signingIn: boolean }
  | {
      status: 'denied';
      reason: AuthDenialReason;
      email: string | null;
      displayName: string | null;
      photoURL: string | null;
      detail?: string;
    }
  | {
      status: 'authorized';
      user: AppUser;
      firebaseUser: FirebaseUser;
    };

export function useAuthAuthorization() {
  const [authState, setAuthState] = useState<AuthGateState>(() =>
    firebaseConfigError
      ? { status: 'config_error', message: firebaseConfigError }
      : { status: 'loading' }
  );
  const [retryCounter, setRetryCounter] = useState(0);

  useEffect(() => {
    if (firebaseConfigError || !auth || !db) {
      setAuthState({
        status: 'config_error',
        message: firebaseConfigError || 'การตั้งค่า Firebase ไม่สมบูรณ์',
      });
      return;
    }

    const firebaseAuth = auth;
    const firestoreDb = db;
    let unsubscribeAllowlist: (() => void) | null = null;

    const cleanupAllowlistListener = () => {
      if (unsubscribeAllowlist) {
        unsubscribeAllowlist();
        unsubscribeAllowlist = null;
      }
    };

    const unsubscribeAuth = onAuthStateChanged(firebaseAuth, (fbUser) => {
      cleanupAllowlistListener();

      if (!fbUser) {
        setAuthState({
          status: 'unauthenticated',
          authError: null,
          signingIn: false,
        });
        return;
      }

      // Immediately enter loading state so protected views never flash while allowlist is checked
      setAuthState({ status: 'loading' });

      const email = fbUser.email ?? null;
      if (!fbUser.emailVerified) {
        setAuthState({
          status: 'denied',
          reason: 'unverified_email',
          email,
          displayName: fbUser.displayName,
          photoURL: fbUser.photoURL,
        });
        return;
      }

      // Reject non-@bu.ac.th or non-canonical email rather than silently authorizing a different identity
      if (!email || !isCanonicalBuEmail(email)) {
        setAuthState({
          status: 'denied',
          reason: 'invalid_domain',
          email,
          displayName: fbUser.displayName,
          photoURL: fbUser.photoURL,
        });
        return;
      }

      const allowlistRef = doc(firestoreDb, 'allowlist', email);
      unsubscribeAllowlist = onSnapshot(
        allowlistRef,
        (snapshot) => {
          if (!snapshot.exists()) {
            setAuthState({
              status: 'denied',
              reason: 'not_in_allowlist',
              email,
              displayName: fbUser.displayName,
              photoURL: fbUser.photoURL,
            });
            return;
          }

          const data = snapshot.data();
          const docEmail = typeof data.email === 'string' ? data.email : '';
          const docRole = data.role;
          const docActive = data.active;

          if (
            docEmail !== email ||
            typeof docActive !== 'boolean' ||
            (docRole !== UserRole.ADMIN && docRole !== UserRole.STAFF)
          ) {
            setAuthState({
              status: 'denied',
              reason: 'invalid_allowlist_record',
              email,
              displayName: fbUser.displayName,
              photoURL: fbUser.photoURL,
            });
            return;
          }

          if (!docActive) {
            setAuthState({
              status: 'denied',
              reason: 'inactive',
              email,
              displayName: fbUser.displayName,
              photoURL: fbUser.photoURL,
            });
            return;
          }

          setAuthState({
            status: 'authorized',
            firebaseUser: fbUser,
            user: {
              uid: fbUser.uid,
              email,
              displayName: fbUser.displayName || email.split('@')[0],
              department: 'สำนักวิชาการ',
              role: docRole as UserRole,
              photoURL: fbUser.photoURL,
            },
          });
        },
        (error) => {
          console.warn('Allowlist check blocked (fail-closed):', error.code);
          setAuthState({
            status: 'denied',
            reason: 'permission_or_rules_error',
            email,
            displayName: fbUser.displayName,
            photoURL: fbUser.photoURL,
            detail: `${error.code}: ${error.message}`,
          });
        }
      );
    });

    return () => {
      cleanupAllowlistListener();
      unsubscribeAuth();
    };
  }, [retryCounter]);

  const signInWithGoogle = useCallback(async () => {
    if (!auth) return;
    setAuthState({
      status: 'unauthenticated',
      authError: null,
      signingIn: true,
    });
    try {
      await signInWithPopup(auth, googleProvider);
      // onAuthStateChanged will take over and resolve allowlist
    } catch (error) {
      const msg = mapAuthErrorToThai(error);
      setAuthState({
        status: 'unauthenticated',
        authError: msg,
        signingIn: false,
      });
    }
  }, []);

  const signOutUser = useCallback(async () => {
    if (!auth) return;
    await signOut(auth);
  }, []);

  const retryAuthorization = useCallback(() => {
    setRetryCounter((c) => c + 1);
  }, []);

  return {
    authState,
    signInWithGoogle,
    signOutUser,
    retryAuthorization,
  };
}
