import { LogOut, RefreshCw, ShieldAlert } from 'lucide-react';
import { AuthDenialReason } from '../types/mail';

interface AccessDeniedPageProps {
  reason: AuthDenialReason;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  detail?: string;
  onRetry: () => void;
  onSignOut: () => void;
}

const REASON_CONTENT: Record<
  AuthDenialReason,
  { title: string; description: string }
> = {
  unverified_email: {
    title: 'อีเมลยังไม่ได้รับการยืนยัน',
    description:
      'บัญชี Google ของคุณยังไม่มีสถานะยืนยันอีเมล (emailVerified) จึงไม่สามารถเข้าใช้งานระบบได้',
  },
  invalid_domain: {
    title: 'บัญชีไม่ได้อยู่ในโดเมน @bu.ac.th',
    description:
      'ระบบนี้อนุญาตเฉพาะอีเมลสถาบัน @bu.ac.th ที่เป็นตัวพิมพ์เล็กมาตรฐานเท่านั้น กรุณาออกจากระบบและเข้าสู่ระบบใหม่ด้วยบัญชี @bu.ac.th',
  },
  not_in_allowlist: {
    title: 'บัญชีของคุณยังไม่ได้รับอนุญาตใน Allowlist',
    description:
      'แม้การยืนยันตัวตนด้วย Google จะสำเร็จแล้ว แต่ยังไม่มีรายชื่ออีเมลของคุณในระบบ Allowlist (หรือยังไม่ได้สร้างข้อมูลผู้ดูแลระบบเริ่มต้นใน Firestore Console)',
  },
  inactive: {
    title: 'บัญชีของคุณถูกปิดการใช้งาน',
    description:
      'สิทธิ์การเข้าใช้งานของบัญชีนี้ถูกตั้งค่าเป็นปิดใช้งาน (active: false) กรุณาติดต่อผู้ดูแลระบบสำนักวิชาการ',
  },
  invalid_allowlist_record: {
    title: 'ข้อมูลสิทธิ์ใน Allowlist ไม่ถูกต้อง',
    description:
      'ข้อมูลสิทธิ์ที่บันทึกไว้ไม่สอดคล้องกับรูปแบบที่กำหนด (เช่น email ไม่ตรงกับ Document ID หรือ role ไม่ถูกต้อง) ระบบจึงระงับการเข้าถึงไว้เพื่อความปลอดภัย',
  },
  permission_or_rules_error: {
    title: 'ไม่สามารถตรวจสอบสิทธิ์จากฐานข้อมูลได้',
    description:
      'การอ่านข้อมูล Allowlist จาก Firestore ถูกปฏิเสธหรือเกิดข้อผิดพลาด ซึ่งอาจเกิดจากยังไม่ได้เผยแพร่ Firestore Security Rules สำหรับ Module 2 ใน Firebase Console',
  },
};

export function AccessDeniedPage({
  reason,
  email,
  displayName,
  photoURL,
  detail,
  onRetry,
  onSignOut,
}: AccessDeniedPageProps) {
  const info = REASON_CONTENT[reason];
  const initial = (displayName || email || 'U').slice(0, 1).toUpperCase();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F8FC] px-4 py-10 text-slate-900">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <ShieldAlert className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-lg font-semibold text-slate-900">{info.title}</h1>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {info.description}
            </p>
          </div>
        </div>

        {/* Signed-in account summary */}
        <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          {photoURL ? (
            <img
              src={photoURL}
              alt={displayName || email || 'โปรไฟล์ผู้ใช้'}
              referrerPolicy="no-referrer"
              className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover"
            />
          ) : (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-700 text-sm font-semibold text-white">
              {initial}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {displayName || 'ผู้ใช้งาน Google'}
            </p>
            <p className="truncate font-mono text-xs text-slate-600">
              {email || 'ไม่พบอีเมล'}
            </p>
          </div>
        </div>

        {detail && (
          <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-600">
            รายละเอียด: {detail}
          </div>
        )}

        {reason === 'permission_or_rules_error' && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-amber-950">
            <p className="font-semibold">สิ่งที่ผู้ดูแลระบบต้องตรวจสอบใน Firebase Console:</p>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-amber-900">
              <li>
                นำเนื้อหาจากไฟล์ <span className="font-mono">firestore.rules</span> ไปตรวจสอบและกด{' '}
                <strong>Publish</strong> ในเมนู Firestore Database &gt; Rules
              </li>
              <li>
                ตรวจสอบว่ามีเอกสารใน <span className="font-mono">allowlist/{email || 'email'}</span>{' '}
                และตั้งค่า <span className="font-mono">active: true</span> เรียบร้อยแล้ว
              </li>
              <li>จากนั้นกดปุ่ม &ldquo;ตรวจสอบสิทธิ์อีกครั้ง&rdquo; ด้านล่าง</li>
            </ol>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
            <span>ตรวจสอบสิทธิ์อีกครั้ง</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0B57D0] px-4 text-xs font-semibold text-white hover:bg-[#0947ad]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </div>
    </div>
  );
}
