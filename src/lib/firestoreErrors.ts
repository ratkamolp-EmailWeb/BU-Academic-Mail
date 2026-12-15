import { FirebaseError } from 'firebase/app';
import { auth } from './firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function mapAuthErrorToThai(error: unknown): string {
  if (!(error instanceof FirebaseError)) {
    return 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ กรุณาลองใหม่อีกครั้ง';
  }

  switch (error.code) {
    case 'auth/popup-blocked':
      return 'เบราว์เซอร์บล็อกหน้าต่างเข้าสู่ระบบ (Popup) กรุณาอนุญาตป๊อปอัปสำหรับเว็บไซต์นี้ หรือเปิดแอปในแท็บใหม่ระดับบนสุดนอก iframe แล้วลองอีกครั้ง';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'คุณได้ปิดหน้าต่างเข้าสู่ระบบก่อนดำเนินการเสร็จสิ้น';
    case 'auth/unauthorized-domain':
      return `โดเมนปัจจุบัน (${window.location.hostname}) ยังไม่ได้รับอนุญาตใน Firebase Authentication > Settings > Authorized domains กรุณาให้ผู้ดูแลระบบเพิ่มโดเมนนี้ก่อนทดสอบ`;
    case 'auth/network-request-failed':
      return 'ไม่สามารถเชื่อมต่อเครือข่ายได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่อีกครั้ง';
    case 'auth/user-disabled':
      return 'บัญชีผู้ใช้นี้ถูกปิดใช้งานในระบบยืนยันตัวตน';
    case 'auth/operation-not-allowed':
      return 'ยังไม่ได้เปิดใช้งาน Google Sign-In ใน Firebase Authentication Console';
    default:
      return `ไม่สามารถเข้าสู่ระบบได้ (${error.code})`;
  }
}

export function formatFirestoreActionErrorThai(error: unknown): string {
  if (error instanceof FirebaseError) {
    if (error.code === 'permission-denied') {
      return 'ไม่มีสิทธิ์ดำเนินการนี้ตาม Firestore Security Rules (permission-denied)';
    }
    if (error.code === 'unavailable') {
      return 'ไม่สามารถติดต่อฐานข้อมูล Firestore ได้ชั่วคราว กรุณาลองใหม่';
    }
    return `เกิดข้อผิดพลาดจาก Firestore (${error.code})`;
  }
  if (error instanceof Error) {
    if (error.message.includes('permission-denied') || error.message.includes('Missing or insufficient permissions')) {
      return 'ไม่มีสิทธิ์ดำเนินการนี้ตาม Firestore Security Rules';
    }
    if (error.message.includes('the client is offline')) {
      return 'ไม่สามารถเชื่อมต่อฐานข้อมูล Firestore ได้ กรุณาตรวจสอบเครือข่ายและการตั้งค่า';
    }
  }
  return 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง';
}
