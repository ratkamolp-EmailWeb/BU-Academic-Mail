import React, { useState } from 'react';
import { LayoutTemplate, PenSquare, Plus, Send, Trash2 } from 'lucide-react';
import { EmailTemplate, MockCurrentUser } from '../types/mail';
import { formatThaiDateTime, stripHtml } from '../utils/mailHelpers';
import { Modal } from '../components/Modal';

interface TemplatesPageProps {
  currentUser: MockCurrentUser;
  templates: EmailTemplate[];
  onUseTemplate: (tpl: EmailTemplate) => void;
  onCreateTemplate: (tpl: EmailTemplate) => void;
  onUpdateTemplate: (tpl: EmailTemplate) => void;
  onDeleteTemplate: (id: string) => void;
}

export function TemplatesPage({
  currentUser,
  templates,
  onUseTemplate,
  onCreateTemplate,
  onUpdateTemplate,
  onDeleteTemplate,
}: TemplatesPageProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTpl, setEditingTpl] = useState<EmailTemplate | null>(null);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [bodyText, setBodyText] = useState('');

  const openCreate = () => {
    setEditingTpl(null);
    setName('');
    setSubject('');
    setBodyText('');
    setModalOpen(true);
  };

  const openEdit = (tpl: EmailTemplate) => {
    setEditingTpl(tpl);
    setName(tpl.name);
    setSubject(tpl.subject);
    setBodyText(stripHtml(tpl.bodyHtml));
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const html = bodyText
      .split('\n')
      .filter((line) => line.trim() !== '')
      .map((line) => `<p>${line}</p>`)
      .join('');
    const now = '2026-12-15 09:15';

    if (editingTpl) {
      onUpdateTemplate({
        ...editingTpl,
        name: name.trim(),
        subject: subject.trim(),
        bodyHtml: html || '<p></p>',
        updatedAt: now,
      });
    } else {
      onCreateTemplate({
        id: `tpl-${Date.now()}`,
        ownerUid: currentUser.uid,
        name: name.trim(),
        subject: subject.trim(),
        bodyHtml: html || '<p></p>',
        updatedAt: now,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">เทมเพลต (Templates)</h1>
          <p className="mt-0.5 text-xs text-slate-500">
            แม่แบบข้อความอีเมลที่ใช้ส่งซ้ำบ่อย · ข้อมูลตัวอย่างในเซสชัน (ยังไม่บันทึกลง Firestore)
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0B57D0] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0947ad] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>สร้างเทมเพลตใหม่</span>
        </button>
      </div>

      <div className="p-6">
        {templates.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 px-4 py-12 text-center">
            <LayoutTemplate className="mx-auto h-8 w-8 text-slate-400" />
            <h2 className="mt-3 text-sm font-semibold text-slate-800">
              ยังไม่มีเทมเพลตอีเมล
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              สร้างเทมเพลตมาตรฐานไว้ใช้งานซ้ำได้ เช่น หนังสือเชิญประชุม หรือขอส่งเอกสาร มคอ.
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0B57D0] px-4 text-xs font-semibold text-white hover:bg-[#0947ad]"
            >
              <Plus className="h-4 w-4" />
              <span>สร้างเทมเพลตแรก</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {templates.map((tpl) => {
              const preview = stripHtml(tpl.bodyHtml);
              return (
                <div
                  key={tpl.id}
                  className="flex flex-col justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-sm font-semibold text-slate-900">
                        {tpl.name}
                      </span>
                      <span className="text-xs text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs text-slate-500 tabular-nums">
                        อัปเดตล่าสุด {formatThaiDateTime(tpl.updatedAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-slate-700">
                      หัวข้อ: {tpl.subject || '(ไม่ระบุหัวข้อ)'}
                    </p>
                    {preview && (
                      <p className="mt-0.5 truncate text-xs text-slate-500">{preview}</p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(tpl)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      <PenSquare className="h-3.5 w-3.5 text-slate-500" />
                      <span>แก้ไข</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTemplate(tpl.id)}
                      aria-label={`ลบเทมเพลต ${tpl.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onUseTemplate(tpl)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#EDF5FF] px-3 text-xs font-semibold text-[#0B57D0] hover:bg-[#d8e8ff] whitespace-nowrap shrink-0"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>นำไปเขียนอีเมล</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / Edit Template Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTpl ? 'แก้ไขเทมเพลต' : 'สร้างเทมเพลตใหม่'}
        subtitle="ตัวอย่างการจัดการเทมเพลตในเซสชัน (ยังไม่บันทึกลงฐานข้อมูล)"
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              ชื่อเทมเพลต <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น หนังสือแจ้งเวียนกำหนดการสอบ"
              className="h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              หัวข้ออีเมลเริ่มต้น
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="ระบุหัวข้ออีเมล..."
              className="h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              เนื้อหาเทมเพลต
            </label>
            <textarea
              rows={5}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              placeholder="พิมพ์เนื้อหาอีเมล..."
              className="w-full rounded-lg border border-slate-300 p-3 text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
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
              บันทึกเทมเพลต
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
