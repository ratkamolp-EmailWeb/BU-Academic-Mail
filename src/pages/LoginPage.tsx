import { AlertCircle, Mail, ShieldCheck } from 'lucide-react';

interface LoginPageProps {
  onSignIn: () => void;
  signingIn: boolean;
  authError: string | null;
}

export function LoginPage({ onSignIn, signingIn, authError }: LoginPageProps) {
  const currentHost =
    typeof window !== 'undefined' ? window.location.hostname : '';
  const isInIframe =
    typeof window !== 'undefined' && window.self !== window.top;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F8FC] px-4 py-10 text-slate-900">
      <div className="w-full max-w-md rounded-2xl border border-slate-200/90 bg-white p-8 shadow-xs">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B57D0] text-white">
            <Mail className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              ระบบส่งอีเมลกลุ่มเป้าหมาย
            </h1>
            <p className="text-xs text-slate-500">สำนักวิชาการ · มหาวิทยาลัยกรุงเทพ</p>
          </div>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <h2 className="text-sm font-semibold text-slate-900">
            เข้าสู่ระบบด้วยบัญชี Google ของมหาวิทยาลัย
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            เฉพาะบุคลากรที่ใช้อีเมล <span className="font-mono font-medium">@bu.ac.th</span>{' '}
            ที่ผ่านการยืนยันแล้ว และมีรายชื่อเปิดใช้งานใน Allowlist เท่านั้น
          </p>
        </div>

        {authError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/80 p-3.5 text-xs leading-relaxed text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{authError}</span>
          </div>
        )}

        <button
          type="button"
          onClick={onSignIn}
          disabled={signingIn}
          className="mt-6 flex h-11 w-full items-center justify-center gap-2.5 rounded-xl bg-[#0B57D0] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0947ad] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B57D0] disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <span>
            {signingIn ? 'กำลังเปิดหน้าต่างเข้าสู่ระบบ...' : 'เข้าสู่ระบบด้วย Google (@bu.ac.th)'}
          </span>
        </button>

        <div className="mt-5 space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-[11px] leading-relaxed text-slate-600">
          <div className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0B57D0]" />
            <div>
              <p className="font-semibold text-slate-700">ข้อมูลสำคัญก่อนใช้งาน</p>
              <p className="mt-0.5">
                การเข้าสู่ระบบ Google เพียงอย่างเดียวยังไม่ให้สิทธิ์เข้าใช้งานจนกว่าบัญชีจะอยู่ใน
                Allowlist ที่เปิดใช้งาน และเผยแพร่ Firestore Security Rules แล้ว
              </p>
            </div>
          </div>

          {isInIframe && (
            <p className="border-t border-slate-200 pt-2 text-slate-500">
              หากเปิดในหน้าต่างตัวอย่าง (iframe) และถูกบล็อกป๊อปอัป ให้เปิดลิงก์แอปในแท็บใหม่ระดับบนสุด
              และตรวจสอบว่าเพิ่มโดเมน <span className="font-mono text-slate-700">{currentHost}</span>{' '}
              ใน Firebase Authorized domains แล้ว
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
