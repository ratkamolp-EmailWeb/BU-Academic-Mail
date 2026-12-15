import React, { useMemo, useState } from 'react';
import {
  Eye,
  FileSpreadsheet,
  Lock,
  PenSquare,
  Plus,
  Search,
  Send,
  Trash2,
  Users,
} from 'lucide-react';
import {
  ContactMember,
  ListScope,
  MailingList,
  MockCurrentUser,
  RecipientDisplayMode,
} from '../types/mail';
import { Modal } from '../components/Modal';

interface ListsPageProps {
  currentUser: MockCurrentUser;
  sharedLists: MailingList[];
  personalLists: MailingList[];
  onCreatePersonalList: (list: MailingList) => void;
  onUpdatePersonalList: (list: MailingList) => void;
  onDeletePersonalList: (listId: string) => void;
  onUseListInCompose: (list: MailingList) => void;
  onShowToast: (msg: string) => void;
}

export function ListsPage({
  currentUser,
  sharedLists,
  personalLists,
  onCreatePersonalList,
  onUpdatePersonalList,
  onDeletePersonalList,
  onUseListInCompose,
  onShowToast,
}: ListsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewingList, setViewingList] = useState<MailingList | null>(null);
  const [editingList, setEditingList] = useState<MailingList | null>(null);
  const [isNewPersonalModal, setIsNewPersonalModal] = useState(false);
  const [importModalList, setImportModalList] = useState<MailingList | null>(null);

  // Form state for create/edit personal list
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formSuffix, setFormSuffix] = useState('');
  const [formMembersText, setFormMembersText] = useState('');

  // Mock CSV import text state
  const [csvSampleText, setCsvSampleText] = useState(
    'somying.k@bu.ac.th, อ.สมหญิง เก่งกิจ, คณะบัญชี\nprawit.s@bu.ac.th, ดร.ประวิตร สุขใจ, คณะบริหารธุรกิจ'
  );

  // Add personal contact inside members modal
  const [newContactEmail, setNewContactEmail] = useState('');
  const [newContactName, setNewContactName] = useState('');
  const [newContactDept, setNewContactDept] = useState('');

  const filterList = (lists: MailingList[]) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return lists;
    return lists.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        (l.subjectSuffix || '').toLowerCase().includes(q) ||
        l.members.some(
          (m) =>
            m.email.toLowerCase().includes(q) ||
            m.displayName.toLowerCase().includes(q)
        )
    );
  };

  const filteredShared = useMemo(() => filterList(sharedLists), [sharedLists, searchQuery]);
  const filteredPersonal = useMemo(
    () => filterList(personalLists),
    [personalLists, searchQuery]
  );

  const openCreateModal = () => {
    setEditingList(null);
    setFormName('');
    setFormDesc('');
    setFormSuffix('');
    setFormMembersText('somchai.w@bu.ac.th\nkanokwan.p@bu.ac.th');
    setIsNewPersonalModal(true);
  };

  const openEditModal = (list: MailingList) => {
    setEditingList(list);
    setFormName(list.name);
    setFormDesc(list.description);
    setFormSuffix(list.subjectSuffix || '');
    setFormMembersText(list.members.map((m) => m.email).join('\n'));
    setIsNewPersonalModal(true);
  };

  const handleSavePersonalList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const parsedMembers: ContactMember[] = formMembersText
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((email, idx) => ({
        id: `pm-${Date.now()}-${idx}`,
        email,
        displayName: email.split('@')[0],
      }));

    const now = '2026-12-15 09:00';
    if (editingList) {
      onUpdatePersonalList({
        ...editingList,
        name: formName.trim(),
        description: formDesc.trim(),
        subjectSuffix: formSuffix.trim() || undefined,
        members: parsedMembers,
        updatedAt: now,
      });
      onShowToast(`แก้ไข List ส่วนตัว "${formName.trim()}" แล้ว (ข้อมูลจำลองในเซสชัน)`);
    } else {
      const created: MailingList = {
        id: `plist-${Date.now()}`,
        name: formName.trim(),
        scope: ListScope.PERSONAL,
        ownerUid: currentUser.uid,
        description: formDesc.trim() || 'กลุ่มรายชื่อส่วนตัว',
        recipientDisplayMode: RecipientDisplayMode.EXPAND_MEMBERS,
        subjectSuffix: formSuffix.trim() || undefined,
        active: true,
        updatedAt: now,
        createdBy: currentUser.email,
        members: parsedMembers,
      };
      onCreatePersonalList(created);
      onShowToast(`สร้าง List ส่วนตัว "${created.name}" แล้ว (ข้อมูลจำลองในเซสชัน)`);
    }
    setIsNewPersonalModal(false);
  };

  const handleSimulateCsvImport = () => {
    if (!importModalList) return;
    const rows = csvSampleText
      .split('\n')
      .map((r) => r.trim())
      .filter(Boolean);
    const importedMembers: ContactMember[] = rows.map((row, idx) => {
      const [email = '', displayName = '', department = ''] = row
        .split(',')
        .map((c) => c.trim());
      return {
        id: `imp-${Date.now()}-${idx}`,
        email,
        displayName: displayName || email.split('@')[0],
        department: department || undefined,
      };
    });
    const existingEmails = new Set(
      importModalList.members.map((m) => m.email.toLowerCase())
    );
    const merged = [
      ...importModalList.members,
      ...importedMembers.filter(
        (m) => m.email && !existingEmails.has(m.email.toLowerCase())
      ),
    ];
    onUpdatePersonalList({
      ...importModalList,
      members: merged,
      updatedAt: '2026-12-15 09:10',
    });
    onShowToast(
      `จำลองนำเข้ารายชื่อเข้า "${importModalList.name}" แล้ว (ไม่บันทึกถาวร)`
    );
    setImportModalList(null);
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">จัดการรายชื่อ (Lists)</h1>
          <p className="mt-0.5 text-xs text-slate-500">
            แยกส่วนระหว่าง List กลางของสำนักวิชาการ และ List ส่วนตัวของคุณ
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0B57D0] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0947ad] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>สร้าง List ส่วนตัว</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="border-b border-slate-200 px-6 py-3">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่อ List, Suffix หรืออีเมลสมาชิก..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0B57D0] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-8 p-6">
        {/* Section 1: Shared Lists */}
        <section aria-labelledby="shared-lists-heading">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="shared-lists-heading"
                className="flex items-center gap-2 text-base font-semibold text-slate-900"
              >
                <span>List กลาง (Shared Lists)</span>
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                จัดการโดยผู้ดูแลระบบ (Admin) · บุคลากรสำนักวิชาการทุกคนเลือกใช้ส่งอีเมลได้ แต่แก้ไขหรือลบไม่ได้
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Lock className="h-3.5 w-3.5 text-slate-400" />
              <span>สิทธิ์อ่านและเลือกใช้งาน</span>
            </span>
          </div>

          {filteredShared.length === 0 ? (
            <div className="rounded-xl border border-slate-200 px-4 py-8 text-center text-xs text-slate-500">
              ไม่พบ List กลางที่ตรงกับคำค้นหา
            </div>
          ) : (
            <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
              {filteredShared.map((list) => {
                const isGroup =
                  list.recipientDisplayMode === RecipientDisplayMode.GOOGLE_GROUP;
                return (
                  <div
                    key={list.id}
                    className="flex flex-col justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm font-semibold text-slate-900">
                          {list.name}
                        </span>
                        <span className="text-xs text-slate-400" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs text-slate-600 tabular-nums">
                          {list.members.length} สมาชิก
                        </span>
                        <span className="text-xs text-slate-400" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs text-slate-600">
                          {isGroup
                            ? `Google Group (${list.googleGroupEmail})`
                            : 'ขยายสมาชิกทุกอีเมล'}
                        </span>
                        {list.subjectSuffix && (
                          <>
                            <span className="text-xs text-slate-400" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-xs font-medium text-slate-700">
                              Suffix: [{list.subjectSuffix}]
                            </span>
                          </>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{list.description}</p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setViewingList(list)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                      >
                        <Eye className="h-3.5 w-3.5 text-slate-500" />
                        <span>ดูรายชื่อ</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onUseListInCompose(list)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#EDF5FF] px-3 text-xs font-semibold text-[#0B57D0] hover:bg-[#d8e8ff] whitespace-nowrap shrink-0"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>เขียนอีเมลถึงกลุ่มนี้</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Section 2: Personal Lists */}
        <section aria-labelledby="personal-lists-heading">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="personal-lists-heading"
                className="text-base font-semibold text-slate-900"
              >
                List ส่วนตัวของคุณ (Personal Lists)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                สร้าง แก้ไข และจัดการสมาชิกได้เองเฉพาะบัญชีของคุณ ({currentUser.email})
              </p>
            </div>
          </div>

          {filteredPersonal.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center">
              <Users className="mx-auto h-7 w-7 text-slate-400" />
              <p className="mt-2 text-sm font-medium text-slate-700">
                {searchQuery ? 'ไม่พบ List ส่วนตัวที่ตรงกับคำค้นหา' : 'ยังไม่มี List ส่วนตัว'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                คุณสามารถสร้างกลุ่มรายชื่อส่วนตัวเพื่อใช้งานซ้ำในการส่งอีเมลได้
              </p>
              {!searchQuery && (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0B57D0] px-4 text-xs font-semibold text-white hover:bg-[#0947ad]"
                >
                  <Plus className="h-4 w-4" />
                  <span>สร้าง List ส่วนตัวแรก</span>
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
              {filteredPersonal.map((list) => (
                <div
                  key={list.id}
                  className="flex flex-col justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-sm font-semibold text-slate-900">
                        {list.name}
                      </span>
                      <span className="text-xs text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs text-slate-600 tabular-nums">
                        {list.members.length} สมาชิก
                      </span>
                      {list.subjectSuffix && (
                        <>
                          <span className="text-xs text-slate-400" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-xs font-medium text-slate-700">
                            Suffix: [{list.subjectSuffix}]
                          </span>
                        </>
                      )}
                      <span className="text-xs text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs text-slate-500 tabular-nums">
                        อัปเดต {list.updatedAt}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{list.description}</p>
                  </div>

                  <div className="flex flex-wrap shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setViewingList(list)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      <Eye className="h-3.5 w-3.5 text-slate-500" />
                      <span>สมาชิก</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setImportModalList(list)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5 text-slate-500" />
                      <span>นำเข้า CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(list)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      <PenSquare className="h-3.5 w-3.5 text-slate-500" />
                      <span>แก้ไข</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeletePersonalList(list.id);
                        onShowToast(`ลบ List "${list.name}" ออกจากรายการตัวอย่างแล้ว`);
                      }}
                      aria-label={`ลบ ${list.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onUseListInCompose(list)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#EDF5FF] px-3 text-xs font-semibold text-[#0B57D0] hover:bg-[#d8e8ff] whitespace-nowrap shrink-0"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>ส่งอีเมล</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* View / Manage Members Modal */}
      <Modal
        open={Boolean(viewingList)}
        onClose={() => setViewingList(null)}
        title={viewingList ? `รายชื่อสมาชิก: ${viewingList.name}` : ''}
        subtitle={
          viewingList
            ? `${
                viewingList.scope === ListScope.SHARED ? 'List กลาง (อ่านอย่างเดียว)' : 'List ส่วนตัว'
              } · ${viewingList.members.length} รายชื่อ`
            : undefined
        }
        footer={
          <button
            type="button"
            onClick={() => setViewingList(null)}
            className="h-9 rounded-lg border border-slate-300 bg-white px-4 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            ปิด
          </button>
        }
      >
        {viewingList && (
          <div className="space-y-4">
            {viewingList.recipientDisplayMode === RecipientDisplayMode.GOOGLE_GROUP && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                โหมดผู้รับ: <strong>Google Group จริง</strong> ({viewingList.googleGroupEmail})
              </div>
            )}

            {viewingList.scope === ListScope.PERSONAL && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const cleanedEmail = newContactEmail.trim();
                  if (!cleanedEmail) return;
                  if (
                    viewingList.members.some(
                      (m) => m.email.toLowerCase() === cleanedEmail.toLowerCase()
                    )
                  ) {
                    onShowToast('อีเมลนี้มีอยู่ในรายชื่อกลุ่มแล้ว');
                    return;
                  }
                  const newMember: ContactMember = {
                    id: `pm-${Date.now()}`,
                    email: cleanedEmail,
                    displayName:
                      newContactName.trim() || cleanedEmail.split('@')[0],
                    department: newContactDept.trim() || undefined,
                  };
                  const updated: MailingList = {
                    ...viewingList,
                    members: [...viewingList.members, newMember],
                    updatedAt: '2026-12-15 10:00',
                  };
                  onUpdatePersonalList(updated);
                  setViewingList(updated);
                  setNewContactEmail('');
                  setNewContactName('');
                  setNewContactDept('');
                  onShowToast(`เพิ่มสมาชิก ${cleanedEmail} แล้ว (ข้อมูลจำลอง)`);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs"
              >
                <p className="mb-2 font-semibold text-slate-700">
                  เพิ่มสมาชิกใน List ส่วนตัว
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    type="email"
                    required
                    value={newContactEmail}
                    onChange={(e) => setNewContactEmail(e.target.value)}
                    placeholder="อีเมล (เช่น name@bu.ac.th)"
                    className="h-8 rounded-lg border border-slate-300 bg-white px-2.5 font-mono text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={newContactName}
                    onChange={(e) => setNewContactName(e.target.value)}
                    placeholder="ชื่อ-นามสกุล (ถ้ามี)"
                    className="h-8 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newContactDept}
                      onChange={(e) => setNewContactDept(e.target.value)}
                      placeholder="สังกัด/คณะ"
                      className="h-8 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-8 shrink-0 rounded-lg bg-[#0B57D0] px-3 font-semibold text-white hover:bg-[#0947ad]"
                    >
                      เพิ่ม
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">ชื่อ-นามสกุล</th>
                    <th className="px-4 py-2.5 font-semibold">อีเมล</th>
                    <th className="px-4 py-2.5 font-semibold">สังกัด/คณะ</th>
                    {viewingList.scope === ListScope.PERSONAL && (
                      <th className="px-4 py-2.5 text-right font-semibold">ลบ</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {viewingList.members.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-medium text-slate-900">
                        {m.displayName}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-700">{m.email}</td>
                      <td className="px-4 py-2.5 text-slate-500">
                        {m.department || '—'}
                      </td>
                      {viewingList.scope === ListScope.PERSONAL && (
                        <td className="px-4 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              const updated: MailingList = {
                                ...viewingList,
                                members: viewingList.members.filter(
                                  (item) => item.id !== m.id
                                ),
                                updatedAt: '2026-12-15 10:00',
                              };
                              onUpdatePersonalList(updated);
                              setViewingList(updated);
                              onShowToast(`นำ ${m.email} ออกจาก List แล้ว`);
                            }}
                            aria-label={`ลบ ${m.email}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                  {viewingList.members.length === 0 && (
                    <tr>
                      <td
                        colSpan={viewingList.scope === ListScope.PERSONAL ? 4 : 3}
                        className="px-4 py-6 text-center text-slate-500"
                      >
                        ยังไม่มีสมาชิกในกลุ่มนี้
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>

      {/* Create / Edit Personal List Modal */}
      <Modal
        open={isNewPersonalModal}
        onClose={() => setIsNewPersonalModal(false)}
        title={editingList ? 'แก้ไข List ส่วนตัว' : 'สร้าง List ส่วนตัวใหม่'}
        subtitle="การเปลี่ยนแปลงนี้เป็นตัวอย่างภายในเซสชัน (ยังไม่บันทึกลงฐานข้อมูล)"
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSavePersonalList} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              ชื่อ List <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="เช่น คณะทำงานประกันคุณภาพ 2569"
              className="h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              คำอธิบายกลุ่ม
            </label>
            <input
              type="text"
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="อธิบายวัตถุประสงค์ของรายชื่อกลุ่มนี้"
              className="h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              Subject Suffix (ถ้ามี)
            </label>
            <input
              type="text"
              value={formSuffix}
              onChange={(e) => setFormSuffix(e.target.value)}
              placeholder="เช่น QA-Team"
              className="h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              อีเมลสมาชิก (บรรทัดละ 1 อีเมล)
            </label>
            <textarea
              rows={4}
              value={formMembersText}
              onChange={(e) => setFormMembersText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-3 font-mono text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsNewPersonalModal(false)}
              className="h-9 rounded-lg border border-slate-300 bg-white px-4 font-medium text-slate-700 hover:bg-slate-50"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="h-9 rounded-lg bg-[#0B57D0] px-4 font-semibold text-white hover:bg-[#0947ad]"
            >
              {editingList ? 'บันทึกการแก้ไข' : 'สร้าง List'}
            </button>
          </div>
        </form>
      </Modal>

      {/* CSV / Excel Import Demonstration Modal */}
      <Modal
        open={Boolean(importModalList)}
        onClose={() => setImportModalList(null)}
        title={`นำเข้ารายชื่อเข้ากลุ่ม: ${importModalList?.name || ''}`}
        subtitle="ตัวอย่างหน้าจอนำเข้า CSV/Excel (ข้อมูลจำลองในเซสชัน ยังไม่บันทึกลง Firestore)"
        maxWidthClass="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setImportModalList(null)}
              className="h-9 rounded-lg border border-slate-300 bg-white px-4 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={handleSimulateCsvImport}
              className="h-9 rounded-lg bg-[#0B57D0] px-4 text-xs font-semibold text-white hover:bg-[#0947ad]"
            >
              จำลองการนำเข้า
            </button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <p className="text-slate-600">
            รูปแบบตัวอย่างข้อมูล (อีเมล, ชื่อ-นามสกุล, หน่วยงาน):
          </p>
          <textarea
            rows={4}
            value={csvSampleText}
            onChange={(e) => setCsvSampleText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 p-3 font-mono text-xs text-slate-800 focus:border-[#0B57D0] focus:outline-none"
          />
        </div>
      </Modal>
    </div>
  );
}
