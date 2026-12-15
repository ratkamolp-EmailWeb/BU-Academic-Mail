/**
 * Firestore Security Rules Emulator Test Suite for Module 2
 *
 * Prerequisites to run locally with Java + Firebase Emulator Suite:
 *   npm i -D @firebase/rules-unit-testing vitest
 *   firebase emulators:exec --only firestore "npx vitest run firestore.rules.test.ts"
 */
import fs from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

const PROJECT_ID = 'bu-academic-mail-rules-test';
const ADMIN_EMAIL = 'ratkamol.p@bu.ac.th';
const STAFF_EMAIL = 'staff.academic@bu.ac.th';
const INACTIVE_EMAIL = 'inactive.user@bu.ac.th';
const OUTSIDER_BU_EMAIL = 'notlisted@bu.ac.th';

let testEnv: RulesTestEnvironment;

function authContext(email: string, emailVerified = true) {
  return testEnv
    .authenticatedContext(`uid-${email}`, {
      email,
      email_verified: emailVerified,
    })
    .firestore();
}

describe('Module 2 Candidate Firestore Rules', () => {
  beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        rules: fs.readFileSync('firestore.rules', 'utf8'),
      },
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      const now = Timestamp.now();
      await setDoc(doc(db, 'allowlist', ADMIN_EMAIL), {
        email: ADMIN_EMAIL,
        role: 'admin',
        active: true,
        createdAt: now,
        updatedAt: now,
      });
      await setDoc(doc(db, 'allowlist', STAFF_EMAIL), {
        email: STAFF_EMAIL,
        role: 'staff',
        active: true,
        createdAt: now,
        updatedAt: now,
      });
      await setDoc(doc(db, 'allowlist', INACTIVE_EMAIL), {
        email: INACTIVE_EMAIL,
        role: 'staff',
        active: false,
        createdAt: now,
        updatedAt: now,
      });
    });
  });

  it('denies all unauthenticated reads and writes', async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(db, 'allowlist', ADMIN_EMAIL)));
    await assertFails(getDocs(collection(db, 'allowlist')));
    await assertFails(
      setDoc(doc(db, 'allowlist', 'new.user@bu.ac.th'), {
        email: 'new.user@bu.ac.th',
        role: 'staff',
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('denies verified non-@bu.ac.th email accounts', async () => {
    const db = authContext('person@gmail.com', true);
    await assertFails(getDoc(doc(db, 'allowlist', 'person@gmail.com')));
    await assertFails(getDoc(doc(db, 'allowlist', STAFF_EMAIL)));
    await assertFails(getDocs(collection(db, 'allowlist')));
  });

  it('denies unverified @bu.ac.th email accounts', async () => {
    const db = authContext(ADMIN_EMAIL, false);
    await assertFails(getDoc(doc(db, 'allowlist', ADMIN_EMAIL)));
    await assertFails(getDocs(collection(db, 'allowlist')));
    await assertFails(
      updateDoc(doc(db, 'allowlist', STAFF_EMAIL), {
        role: 'admin',
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('allows non-allowlisted verified @bu.ac.th user to get only own entry and denies list/writes', async () => {
    const db = authContext(OUTSIDER_BU_EMAIL, true);
    await assertSucceeds(getDoc(doc(db, 'allowlist', OUTSIDER_BU_EMAIL)));
    await assertFails(getDoc(doc(db, 'allowlist', STAFF_EMAIL)));
    await assertFails(getDocs(collection(db, 'allowlist')));
    await assertFails(
      setDoc(doc(db, 'allowlist', OUTSIDER_BU_EMAIL), {
        email: OUTSIDER_BU_EMAIL,
        role: 'admin',
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('allows inactive user to get own status only and denies everything else', async () => {
    const db = authContext(INACTIVE_EMAIL, true);
    await assertSucceeds(getDoc(doc(db, 'allowlist', INACTIVE_EMAIL)));
    await assertFails(getDoc(doc(db, 'allowlist', STAFF_EMAIL)));
    await assertFails(getDocs(collection(db, 'allowlist')));
    await assertFails(
      updateDoc(doc(db, 'allowlist', INACTIVE_EMAIL), {
        active: true,
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('allows active Staff to read own allowlist doc only and denies list or privilege escalation', async () => {
    const db = authContext(STAFF_EMAIL, true);
    await assertSucceeds(getDoc(doc(db, 'allowlist', STAFF_EMAIL)));
    await assertFails(getDoc(doc(db, 'allowlist', ADMIN_EMAIL)));
    await assertFails(getDocs(collection(db, 'allowlist')));
    await assertFails(
      updateDoc(doc(db, 'allowlist', STAFF_EMAIL), {
        role: 'admin',
        updatedAt: serverTimestamp(),
      })
    );
    await assertFails(
      setDoc(doc(db, 'allowlist', 'another.staff@bu.ac.th'), {
        email: 'another.staff@bu.ac.th',
        role: 'staff',
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('allows active Admin to read and list allowlist, and create/update valid other users', async () => {
    const db = authContext(ADMIN_EMAIL, true);
    await assertSucceeds(getDoc(doc(db, 'allowlist', STAFF_EMAIL)));
    await assertSucceeds(getDocs(collection(db, 'allowlist')));

    await assertSucceeds(
      setDoc(doc(db, 'allowlist', 'new.staff@bu.ac.th'), {
        email: 'new.staff@bu.ac.th',
        role: 'staff',
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    await assertSucceeds(
      updateDoc(doc(db, 'allowlist', STAFF_EMAIL), {
        role: 'admin',
        active: false,
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('rejects invalid Allowlist payloads, self-demotion/self-disable, and deletes even for Admin', async () => {
    const db = authContext(ADMIN_EMAIL, true);

    // Non-BU domain
    await assertFails(
      setDoc(doc(db, 'allowlist', 'external@gmail.com'), {
        email: 'external@gmail.com',
        role: 'staff',
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    // Document ID / email field mismatch
    await assertFails(
      setDoc(doc(db, 'allowlist', 'one@bu.ac.th'), {
        email: 'two@bu.ac.th',
        role: 'staff',
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    // Extra unexpected key or invalid role
    await assertFails(
      setDoc(doc(db, 'allowlist', 'extra@bu.ac.th'), {
        email: 'extra@bu.ac.th',
        role: 'superadmin',
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    // Immutable field modification (email or createdAt)
    await assertFails(
      updateDoc(doc(db, 'allowlist', STAFF_EMAIL), {
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    // Self-demotion / self-disablement
    await assertFails(
      updateDoc(doc(db, 'allowlist', ADMIN_EMAIL), {
        role: 'staff',
        updatedAt: serverTimestamp(),
      })
    );
    await assertFails(
      updateDoc(doc(db, 'allowlist', ADMIN_EMAIL), {
        active: false,
        updatedAt: serverTimestamp(),
      })
    );

    // Delete denied
    await assertFails(deleteDoc(doc(db, 'allowlist', STAFF_EMAIL)));
  });

  it('denies all unmatched and future module collections even for active Admin', async () => {
    const db = authContext(ADMIN_EMAIL, true);
    await assertFails(getDocs(collection(db, 'lists')));
    await assertFails(getDocs(collection(db, 'drafts')));
    await assertFails(getDocs(collection(db, 'templates')));
    await assertFails(getDocs(collection(db, 'sendHistory')));
    await assertFails(getDoc(doc(db, 'users', `uid-${ADMIN_EMAIL}`)));
    await assertFails(getDoc(doc(db, 'systemSettings', 'global')));
    await assertFails(getDoc(doc(db, 'test', 'connection')));
  });
});
