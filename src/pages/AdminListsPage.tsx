import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  PenSquare,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import {
  ContactMember,
  ListScope,
  MailingList,
  RecipientDisplayMode,
} from '../types/mail';
import { formatThaiDateTime } from '../utils/mailHelpers';
import { Modal } from '../components/Modal';

interface AdminListsPageProps {
  sharedLists: MailingList[];
  onCreateSharedList: (list: MailingList) => void;
  onUpdateSharedList: (list: MailingList) => void;
  onDeleteSharedList: (id: string) => void;
  onShowToast: (msg: string) => void;
}

export function AdminListsPage({
  sharedLists,
  onCreateSharedList,
  onUpdateSharedList,
  onDeleteSharedList,
  onShowToast,
}: AdminListsPageProps) {
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingList, setEditingList] = useState<MailingList | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [displayMode, setDisplayMode] = useState<RecipientDisplayMode>(
    RecipientDisplayMode.EXPAND_MEMBERS
  );
  const [googleGroupEmail, setGoogleGroupEmail] = useState('');
  const [subjectSuffix, setSubjectSuffix] = useState('');
  const [membersText, setMembersText] = useState('');

  const filteredLists = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sharedLists;
    return sharedLists.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        (l.subjectSuffix || '').toLowerCase().includes(q)
    );
  }, [sharedLists, query]);

  const openCreate = () => {
    setEditingList(null);
    setName('');
    setDescription('');
    setDisplayMode(RecipientDisplayMode.EXPAND_MEMBERS);
    setGoogleGroupEmail('');
    setSubjectSuffix('');
    setMembersText('');
    setModalOpen(true);
  };

  const openEdit = (list: MailingList) => {
    setEditingList(list);
    setName(list.name);
    setDescription(list.description);
    setDisplayMode(list.recipientDisplayMode);
    setGoogleGroupEmail(list.googleGroupEmail || '');
    setSubjectSuffix(list.subjectSuffix || '');
    setMembersText(list.members.map((m) => m.email).join('\n'));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const parsedMembers: ContactMember[] = membersText
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((email, idx) => ({
        id: `adm-m-${Date.now()}-${idx}`,
        email,
        displayName: email.split('@')[0],
      }));

    const now = '2026-12-15 09:40';
    if (editingList) {
      onUpdateSharedList({
        ...editingList,
        name: name.trim(),
        description: description.trim(),
        recipientDisplayMode: displayMode,
        googleGroupEmail:
          displayMode === RecipientDisplayMode.GOOGLE_GROUP
            ? googleGroupEmail.trim()
            : undefined,
        subjectSuffix: subjectSuffix.trim() || undefined,
        members: parsedMembers,
        updatedAt: now,
      });
      onShowToast(`อัปเดต List กลางตัวอย่าง "${name.trim()}" แล้ว`);
    } else {
      onCreateSharedList({
        id: `list-${Date.now()}`,
        name: name.trim(),
        scope: ListScope.SHARED,
        description: description.trim() || 'กลุ่มรายชื่อกลางสำนักวิชาการ',
        recipientDisplayMode: displayMode,
        googleGroupEmail:
          displayMode === RecipientDisplayMode.GOOGLE_GROUP
            ? googleGroupEmail.trim()
            : undefined,
        subjectSuffix: subjectSuffix.trim() || undefined,
        active: true,
        updatedAt: now,
        createdBy: 'admin.academic@bu.ac.th',
        members: parsedMembers,
      });
      onShowToast(`สร้าง List กลางตัวอย่าง "${name.trim()}" แล้ว`);
    }
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">
            จัดการ List กลาง (Admin Lists)
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            ตั้งค่ากลุ่มเป้าหมายกลาง รูปแบบการแสดงผู้รับ (ขยายสมาชิก / Google Group) และ Subject Suffix
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0B57D0] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0947ad] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>สร้าง List กลางใหม่</span>
        </button>
      </div>

      {/* Restricted Admin Mock View Notice */}
      <div className="border-b border-amber-200 bg-amber-50/70 px-6 py-2.5">
        <p className="flex items-center gap-2 text-xs text-amber-900">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            <strong>หน้าจำกัดสิทธิ์สำหรับผู้ดูแลระบบ (Admin Only):</strong>{' '}
            การเข้าถึงหน้านี้อยู่ภายใต้สิทธิ์ Admin จริงจาก Allowlist แล้ว ส่วนข้อมูล List กลางในหน้านี้ยังเป็นข้อมูลตัวอย่างชั่วคราว (ยังไม่บันทึกลง Firestore)
          </span>
        </p>
      </div>

      {/* Search */}
      <div className="border-b border-slate-200 px-6 py-3">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่อ List กลาง เช่น BU-list, AC, BA..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0B57D0] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Shared Lists Table */}
      <div className="p-6">
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">ชื่อ List</th>
                <th className="px-4 py-3 font-semibold">รูปแบบผู้รับ (Display Mode)</th>
                <th className="px-4 py-3 font-semibold">Subject Suffix</th>
                <th className="px-4 py-3 text-right font-semibold">สมาชิก</th>
                <th className="px-4 py-3 font-semibold">สถานะ</th>
                <th className="px-4 py-3 font-semibold">อัปเดตล่าสุด</th>
                <th className="px-4 py-3 text-right font-semibold">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredLists.map((list) => {
                const isGroup =
                  list.recipientDisplayMode === RecipientDisplayMode.GOOGLE_GROUP;
                return (
                  <tr key={list.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{list.name}</div>
                      <div className="mt-0.5 max-w-xs truncate text-[11px] text-slate-500">
                        {list.description}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {isGroup ? (
                        <div>
                          <div className="font-medium">Google Group จริง</div>
                          <div className="font-mono text-[11px] text-slate-500">
                            {list.googleGroupEmail}
                          </div>
                        </div>
                      ) : (
                        <span>ขยายสมาชิกทุกอีเมล</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-700">
                      {list.subjectSuffix ? `[${list.subjectSuffix}]` : '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-slate-800 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        <span>{list.members.length}</span>
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        <span>ใช้งานอยู่</span>
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500 tabular-nums">
                      {formatThaiDateTime(list.updatedAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(list)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <PenSquare className="h-3.5 w-3.5 text-slate-500" />
                          <span>แก้ไข</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteSharedList(list.id);
                            onShowToast(`ลบ List กลางตัวอย่าง "${list.name}" แล้ว`);
                          }}
                          aria-label={`ลบ ${list.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredLists.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    ไม่พบ List กลางที่ตรงกับคำค้นหา
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Shared List Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingList ? 'แก้ไข List กลาง (ตัวอย่าง)' : 'สร้าง List กลางใหม่ (ตัวอย่าง)'}
        subtitle="ข้อมูลจำลองภายในเซสชัน ยังไม่เชื่อมต่อ Firestore"
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                ชื่อ List กลาง <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="เช่น ENG"
                className="h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                Subject Suffix
              </label>
              <input
                type="text"
                value={subjectSuffix}
                onChange={(e) => setSubjectSuffix(e.target.value)}
                placeholder="เช่น ENG"
                className="h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700">คำอธิบาย</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="อธิบายขอบเขตกลุ่มเป้าหมาย"
              className="h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              รูปแบบการแสดงผู้รับ (Recipient Display Mode)
            </label>
            <select
              value={displayMode}
              onChange={(e) =>
                setDisplayMode(e.target.value as RecipientDisplayMode)
              }
              className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
            >
              <option value={RecipientDisplayMode.EXPAND_MEMBERS}>
                ขยายสมาชิกทุกอีเมล (expand_members)
              </option>
              <option value={RecipientDisplayMode.GOOGLE_GROUP}>
                ใช้ที่อยู่ Google Group จริง (google_group)
              </option>
            </select>
          </div>

          {displayMode === RecipientDisplayMode.GOOGLE_GROUP && (
            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                อีเมล Google Group จริง
              </label>
              <input
                type="email"
                required
                value={googleGroupEmail}
                onChange={(e) => setGoogleGroupEmail(e.target.value)}
                placeholder="eng-faculty@bu.ac.th"
                className="h-9 w-full rounded-lg border border-slate-300 px-3 font-mono text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              รายชื่อสมาชิก (บรรทัดละ 1 อีเมล)
            </label>
            <textarea
              rows={4}
              value={membersText}
              onChange={(e) => setMembersText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-3 font-mono text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-9 rounded-lg border border-slate-300 bg-white px-4 font-medium text-slate-700 hover:bg-slate-50"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="h-9 rounded-lg bg-[#0B57D0] px-4 font-semibold text-white hover:bg-[#0947ad]"
            >
              บันทึก List กลาง
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
