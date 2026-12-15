import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  PenSquare,
  Plus,
  Search,
  ShieldAlert,
  UserX,
} from 'lucide-react';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, isCanonicalBuEmail } from '../lib/firebase';
import {
  formatFirestoreActionErrorThai,
  handleFirestoreError,
  OperationType,
} from '../lib/firestoreErrors';
import { AllowlistEntry, AppUser, UserRole } from '../types/mail';
import { formatThaiDateTime } from '../utils/mailHelpers';
import { Modal } from '../components/Modal';

interface AdminUsersPageProps {
  currentUser: AppUser;
  onShowToast: (msg: string) => void;
}

function formatFirestoreTimestamp(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString().slice(0, 16);
  }
  if (typeof value === 'string') {
    return value;
  }
  return '';
}

export function AdminUsersPage({
  currentUser,
  onShowToast,
}: AdminUsersPageProps) {
  const [entries, setEntries] = useState<AllowlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [queryText, setQueryText] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<AllowlistEntry | null>(null);

  const [emailInput, setEmailInput] = useState('');
  const [roleInput, setRoleInput] = useState<UserRole>(UserRole.STAFF);
  const [activeInput, setActiveInput] = useState<boolean>(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [needsSensitiveConfirm, setNeedsSensitiveConfirm] = useState(false);

  useEffect(() => {
    if (!db || currentUser.role !== UserRole.ADMIN) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(null);
    const allowlistRef = collection(db, 'allowlist');
    const q = query(allowlistRef, orderBy('email'), limit(200));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: AllowlistEntry[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            email: typeof data.email === 'string' ? data.email : docSnap.id,
            role: data.role === UserRole.ADMIN ? UserRole.ADMIN : UserRole.STAFF,
            active: Boolean(data.active),
            createdAt: formatFirestoreTimestamp(data.createdAt),
            updatedAt: formatFirestoreTimestamp(data.updatedAt),
          };
        });
        setEntries(list);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        setLoadError(formatFirestoreActionErrorThai(error));
        try {
          handleFirestoreError(error, OperationType.LIST, 'allowlist');
        } catch {
          // Error already logged cleanly by handleFirestoreError; surfaced in UI via loadError
        }
      }
    );

    return () => unsubscribe();
  }, [currentUser.role]);

  const filteredEntries = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.email.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q)
    );
  }, [entries, queryText]);

  const openAdd = () => {
    setEditingEntry(null);
    setEmailInput('');
    setRoleInput(UserRole.STAFF);
    setActiveInput(true);
    setFormError(null);
    setNeedsSensitiveConfirm(false);
    setModalOpen(true);
  };

  const openEdit = (entry: AllowlistEntry) => {
    if (entry.email === currentUser.email) {
      onShowToast('ไม่สามารถแก้ไขบทบาทหรือปิดใช้งานบัญชีตนเองได้');
      return;
    }
    setEditingEntry(entry);
    setEmailInput(entry.email);
    setRoleInput(entry.role);
    setActiveInput(entry.active);
    setFormError(null);
    setNeedsSensitiveConfirm(false);
    setModalOpen(true);
  };

  const isSensitiveChange = useMemo(() => {
    if (!editingEntry) {
      return roleInput === UserRole.ADMIN || !activeInput;
    }
    const disabling = editingEntry.active && !activeInput;
    const roleChangedToOrFromAdmin =
      editingEntry.role !== roleInput &&
      (roleInput === UserRole.ADMIN || editingEntry.role === UserRole.ADMIN);
    return disabling || roleChangedToOrFromAdmin;
  }, [editingEntry, roleInput, activeInput]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!db) {
      setFormError('ไม่สามารถเชื่อมต่อฐานข้อมูล Firestore ได้');
      return;
    }

    const canonicalEmail = emailInput.trim().toLowerCase();
    if (!isCanonicalBuEmail(canonicalEmail)) {
      setFormError(
        'กรุณาระบุอีเมลสถาบัน @bu.ac.th ที่ถูกต้อง (ตัวพิมพ์เล็กเท่านั้น เช่น name.s@bu.ac.th)'
      );
      return;
    }

    if (canonicalEmail === currentUser.email) {
      setFormError('ไม่อนุญาตให้แก้ไขบทบาทหรือปิดใช้งานบัญชีตนเอง');
      return;
    }

    if (roleInput !== UserRole.ADMIN && roleInput !== UserRole.STAFF) {
      setFormError('บทบาทที่เลือกไม่ถูกต้อง');
      return;
    }

    if (isSensitiveChange && !needsSensitiveConfirm) {
      setNeedsSensitiveConfirm(true);
      return;
    }

    setSubmitting(true);
    try {
      const targetRef = doc(db, 'allowlist', canonicalEmail);
      if (editingEntry) {
        await updateDoc(targetRef, {
          role: roleInput,
          active: activeInput,
          updatedAt: serverTimestamp(),
        }).catch((err) =>
          handleFirestoreError(
            err,
            OperationType.UPDATE,
            `allowlist/${canonicalEmail}`
          )
        );
        onShowToast(`อัปเดตสิทธิ์ของ ${canonicalEmail} ใน Firestore แล้ว`);
      } else {
        const existingSnap = await getDoc(targetRef).catch((err) =>
          handleFirestoreError(
            err,
            OperationType.GET,
            `allowlist/${canonicalEmail}`
          )
        );
        if (existingSnap.exists()) {
          setFormError(
            `มีอีเมล ${canonicalEmail} อยู่ใน Allowlist แล้ว กรุณาใช้ปุ่มแก้ไขสิทธิ์แทน`
          );
          setSubmitting(false);
          return;
        }
        await setDoc(targetRef, {
          email: canonicalEmail,
          role: roleInput,
          active: activeInput,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch((err) =>
          handleFirestoreError(
            err,
            OperationType.CREATE,
            `allowlist/${canonicalEmail}`
          )
        );
        onShowToast(`เพิ่ม ${canonicalEmail} เข้าสู่ Allowlist แล้ว`);
      }
      setModalOpen(false);
    } catch (error) {
      setFormError(formatFirestoreActionErrorThai(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">
            จัดการผู้ใช้งานและสิทธิ์ (Admin Users)
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            จัดการรายชื่อบัญชี @bu.ac.th ใน Firestore Allowlist และกำหนดบทบาท Admin / Staff
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0B57D0] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0947ad] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>เพิ่มผู้ใช้งานใน Allowlist</span>
        </button>
      </div>

      {/* Console Provisioning & Policy Note */}
      <div className="border-b border-slate-200 bg-slate-50/80 px-6 py-2.5">
        <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0B57D0]" />
          <span>
            ระบบไม่อนุญาตให้ลบเอกสารหรือแก้ไขบัญชีตนเองจากหน้าเว็บ (แนะนำให้ปิดการใช้งาน{' '}
            <span className="font-mono">active: false</span> แทนการลบ) การตั้งค่าผู้ดูแลระบบเริ่มต้นและการกู้คืนฉุกเฉินต้องดำเนินการโดยผู้ดูแลผ่าน Firebase Console
          </span>
        </p>
      </div>

      {/* Search */}
      <div className="border-b border-slate-200 px-6 py-3">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="ค้นหาอีเมล @bu.ac.th หรือบทบาท..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0B57D0] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="p-6">
        {loadError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/80 p-4 text-xs text-red-800"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div>
              <p className="font-semibold">ไม่สามารถโหลดข้อมูล Allowlist ได้</p>
              <p className="mt-0.5">{loadError}</p>
            </div>
          </div>
        )}

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">อีเมล (@bu.ac.th)</th>
                <th className="px-4 py-3 font-semibold">บทบาท</th>
                <th className="px-4 py-3 font-semibold">สถานะ</th>
                <th className="px-4 py-3 font-semibold">สร้างเมื่อ</th>
                <th className="px-4 py-3 font-semibold">อัปเดตล่าสุด</th>
                <th className="px-4 py-3 text-right font-semibold">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    กำลังโหลดข้อมูล Allowlist จาก Firestore...
                  </td>
                </tr>
              ) : filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    ไม่พบรายการผู้ใช้งานที่ตรงกับคำค้นหา
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry) => {
                  const isSelf = entry.email === currentUser.email;
                  return (
                    <tr key={entry.email} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono font-medium text-slate-900">
                        {entry.email}
                        {isSelf && (
                          <span className="ml-2 font-sans text-[11px] font-normal text-slate-500">
                            (บัญชีปัจจุบันของคุณ)
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {entry.role === UserRole.ADMIN
                          ? 'ผู้ดูแลระบบ (Admin)'
                          : 'บุคลากร (Staff)'}
                      </td>
                      <td className="px-4 py-3">
                        {entry.active ? (
                          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            <span>เปิดใช้งาน</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
                            <UserX className="h-3.5 w-3.5 text-slate-400" />
                            <span>ปิดใช้งาน</span>
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-500 tabular-nums">
                        {entry.createdAt ? formatThaiDateTime(entry.createdAt) : '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-500 tabular-nums">
                        {entry.updatedAt ? formatThaiDateTime(entry.updatedAt) : '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openEdit(entry)}
                          disabled={isSelf}
                          title={
                            isSelf
                              ? 'ไม่สามารถแก้ไขสิทธิ์หรือปิดใช้งานบัญชีตนเองได้'
                              : 'แก้ไขสิทธิ์'
                          }
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
                        >
                          <PenSquare className="h-3.5 w-3.5 text-slate-500" />
                          <span>แก้ไขสิทธิ์</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit User Modal */}
      <Modal
        open={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        title={
          editingEntry
            ? `แก้ไขสิทธิ์: ${editingEntry.email}`
            : 'เพิ่มผู้ใช้งานใน Allowlist'
        }
        subtitle="บันทึกข้อมูลลง Firestore collection: allowlist/{email} ด้วย Server Timestamp"
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label
              htmlFor="allowlist-email"
              className="mb-1 block font-semibold text-slate-700"
            >
              อีเมล @bu.ac.th <span className="text-red-600">*</span>
            </label>
            <input
              id="allowlist-email"
              type="email"
              required
              disabled={Boolean(editingEntry)}
              value={emailInput}
              onChange={(e) => {
                setEmailInput(e.target.value);
                setNeedsSensitiveConfirm(false);
              }}
              placeholder="name.s@bu.ac.th"
              className="h-9 w-full rounded-lg border border-slate-300 px-3 font-mono text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none disabled:bg-slate-100 disabled:text-slate-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="allowlist-role"
                className="mb-1 block font-semibold text-slate-700"
              >
                บทบาท
              </label>
              <select
                id="allowlist-role"
                value={roleInput}
                onChange={(e) => {
                  setRoleInput(e.target.value as UserRole);
                  setNeedsSensitiveConfirm(false);
                }}
                className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
              >
                <option value={UserRole.STAFF}>บุคลากร (Staff)</option>
                <option value={UserRole.ADMIN}>ผู้ดูแลระบบ (Admin)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="allowlist-active"
                className="mb-1 block font-semibold text-slate-700"
              >
                สถานะบัญชี
              </label>
              <select
                id="allowlist-active"
                value={activeInput ? 'active' : 'inactive'}
                onChange={(e) => {
                  setActiveInput(e.target.value === 'active');
                  setNeedsSensitiveConfirm(false);
                }}
                className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
              >
                <option value="active">เปิดใช้งาน (Active)</option>
                <option value="inactive">ปิดใช้งาน (Inactive)</option>
              </select>
            </div>
          </div>

          {needsSensitiveConfirm && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-semibold">ยืนยันการเปลี่ยนแปลงสิทธิ์ที่สำคัญ</p>
                <p className="mt-0.5 leading-relaxed">
                  คุณกำลัง{!activeInput ? 'ปิดการใช้งานบัญชี' : 'กำหนดบทบาทระดับ Admin'} ให้กับ{' '}
                  <span className="font-mono font-medium">
                    {emailInput.trim().toLowerCase()}
                  </span>{' '}
                  กดปุ่ม &ldquo;ยืนยันบันทึกสิทธิ์&rdquo; อีกครั้งเพื่อดำเนินการ
                </p>
              </div>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700"
            >
              {formError}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setModalOpen(false)}
              className="h-9 rounded-lg border border-slate-300 bg-white px-4 font-medium text-slate-700 hover:bg-slate-50"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-9 rounded-lg bg-[#0B57D0] px-4 font-semibold text-white hover:bg-[#0947ad] disabled:bg-slate-300"
            >
              {submitting
                ? 'กำลังบันทึก...'
                : needsSensitiveConfirm
                ? 'ยืนยันบันทึกสิทธิ์'
                : 'บันทึกข้อมูล'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
