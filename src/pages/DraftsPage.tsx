import { FileText, PenSquare, Trash2, Send } from 'lucide-react';
import { EmailDraft } from '../types/mail';
import { formatThaiDateTime, stripHtml } from '../utils/mailHelpers';

interface DraftsPageProps {
  drafts: EmailDraft[];
  onOpenDraft: (draft: EmailDraft) => void;
  onDeleteDraft: (draftId: string) => void;
  onGoToCompose: () => void;
}

export function DraftsPage({
  drafts,
  onOpenDraft,
  onDeleteDraft,
  onGoToCompose,
}: DraftsPageProps) {
  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">ฉบับร่าง (Drafts)</h1>
          <p className="mt-0.5 text-xs text-slate-500">
            รายการอีเมลที่บันทึกไว้ชั่วคราว · ข้อมูลตัวอย่างในเซสชัน (ยังไม่บันทึกลง Firestore)
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToCompose}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0B57D0] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0947ad] whitespace-nowrap shrink-0"
        >
          <PenSquare className="h-3.5 w-3.5" />
          <span>เขียนอีเมลใหม่</span>
        </button>
      </div>

      <div className="p-6">
        {drafts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 px-4 py-12 text-center">
            <FileText className="mx-auto h-8 w-8 text-slate-400" />
            <h2 className="mt-3 text-sm font-semibold text-slate-800">
              ไม่มีฉบับร่างที่บันทึกไว้
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              เมื่อคุณกด &ldquo;บันทึกฉบับร่าง&rdquo; จากหน้าเขียนอีเมล รายการจะปรากฏที่นี่
            </p>
            <button
              type="button"
              onClick={onGoToCompose}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0B57D0] px-4 text-xs font-semibold text-white hover:bg-[#0947ad]"
            >
              <PenSquare className="h-3.5 w-3.5" />
              <span>เริ่มเขียนอีเมล</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {drafts.map((draft) => {
              const recipientLabels = [
                ...draft.to.map((t) => t.label),
                ...draft.cc.map((t) => t.label),
                ...draft.bcc.map((t) => t.label),
              ];
              const snippet = stripHtml(draft.bodyHtml);
              return (
                <div
                  key={draft.id}
                  className="flex flex-col justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-sm font-semibold text-slate-900">
                        {draft.subject || '(ไม่มีหัวข้อ)'}
                      </span>
                      <span className="text-xs text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs text-slate-500 tabular-nums">
                        แก้ไขล่าสุด {formatThaiDateTime(draft.updatedAt)}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-600">
                      <span>
                        ผู้รับ:{' '}
                        {recipientLabels.length > 0
                          ? recipientLabels.join(', ')
                          : 'ยังไม่ระบุผู้รับ'}
                      </span>
                      {draft.attachments.length > 0 && (
                        <>
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="tabular-nums">
                            ไฟล์แนบ {draft.attachments.length} ไฟล์
                          </span>
                        </>
                      )}
                    </div>

                    {snippet && (
                      <p className="mt-1 truncate text-xs text-slate-500">{snippet}</p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenDraft(draft)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#EDF5FF] px-3 text-xs font-semibold text-[#0B57D0] hover:bg-[#d8e8ff] whitespace-nowrap shrink-0"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>เปิดแก้ไขต่อ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDraft(draft.id)}
                      aria-label={`ลบฉบับร่าง ${draft.subject}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
