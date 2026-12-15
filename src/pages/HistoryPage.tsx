import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Info,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import {
  MailingList,
  SendHistoryRecord,
  SendStatus,
} from '../types/mail';
import { formatThaiDateTime } from '../utils/mailHelpers';
import { Modal } from '../components/Modal';

interface HistoryPageProps {
  historyRecords: SendHistoryRecord[];
  allLists: MailingList[];
}

function StatusLabel({ status }: { status: SendStatus }) {
  if (status === SendStatus.SENT) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
        <span>ส่งสำเร็จ</span>
      </span>
    );
  }
  if (status === SendStatus.PARTIAL_FAILURE) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
        <span>สำเร็จบางส่วน</span>
      </span>
    );
  }
  if (status === SendStatus.FAILED) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
        <XCircle className="h-3.5 w-3.5 shrink-0 text-red-600" />
        <span>ส่งล้มเหลว</span>
      </span>
    );
  }
  return <span className="text-xs font-medium text-slate-600">{status}</span>;
}

export function HistoryPage({ historyRecords, allLists }: HistoryPageProps) {
  const [subjectQuery, setSubjectQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [bodyQuery, setBodyQuery] = useState('');
  const [listFilter, setListFilter] = useState('');
  const [recipientEmailQuery, setRecipientEmailQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedRecord, setSelectedRecord] = useState<SendHistoryRecord | null>(
    null
  );

  const filteredRecords = useMemo(() => {
    return historyRecords.filter((rec) => {
      if (
        subjectQuery.trim() &&
        !rec.subject.toLowerCase().includes(subjectQuery.trim().toLowerCase())
      ) {
        return false;
      }

      const sentDateOnly = rec.sentAt.slice(0, 10);
      if (startDate && sentDateOnly < startDate) {
        return false;
      }
      if (endDate && sentDateOnly > endDate) {
        return false;
      }

      if (
        bodyQuery.trim() &&
        !rec.bodyTextSearch.toLowerCase().includes(bodyQuery.trim().toLowerCase())
      ) {
        return false;
      }

      if (listFilter && !rec.listIds.includes(listFilter)) {
        return false;
      }

      if (recipientEmailQuery.trim()) {
        const q = recipientEmailQuery.trim().toLowerCase();
        const allEmails = [...rec.to, ...rec.cc, ...rec.bcc];
        if (!allEmails.some((e) => e.toLowerCase().includes(q))) {
          return false;
        }
      }

      if (statusFilter && rec.status !== statusFilter) {
        return false;
      }

      return true;
    });
  }, [
    historyRecords,
    subjectQuery,
    startDate,
    endDate,
    bodyQuery,
    listFilter,
    recipientEmailQuery,
    statusFilter,
  ]);

  const hasActiveFilters = Boolean(
    subjectQuery ||
      startDate ||
      endDate ||
      bodyQuery ||
      listFilter ||
      recipientEmailQuery ||
      statusFilter
  );

  const resetFilters = () => {
    setSubjectQuery('');
    setStartDate('');
    setEndDate('');
    setBodyQuery('');
    setListFilter('');
    setRecipientEmailQuery('');
    setStatusFilter('');
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">
            ประวัติการส่งอีเมล (Send History)
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            ค้นหาและตรวจสอบสถานะการส่งอีเมลของคุณตามหัวข้อ วันที่ เนื้อหา กลุ่มเป้าหมาย และผู้รับ
          </p>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
            <span>ล้างตัวกรองทั้งหมด</span>
          </button>
        )}
      </div>

      {/* Sample Data Notice */}
      <div className="border-b border-slate-200 bg-slate-50/70 px-6 py-2.5">
        <p className="flex items-center gap-2 text-xs text-slate-600">
          <Info className="h-4 w-4 shrink-0 text-[#0B57D0]" />
          <span>
            <strong>ข้อมูลตัวอย่าง (Mock Data):</strong> รายการประวัติการส่งทั้งหมดในหน้านี้เป็นข้อมูลจำลองในเซสชัน ยังไม่บันทึกลง Firestore
          </span>
        </p>
      </div>

      {/* Search & Filters Grid */}
      <div className="border-b border-slate-200 px-6 py-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="hist-subject"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              คำค้นหาในหัวข้อ (Subject)
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                id="hist-subject"
                type="text"
                value={subjectQuery}
                onChange={(e) => setSubjectQuery(e.target.value)}
                placeholder="เช่น ส่งเกรด, AUN-QA"
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0B57D0] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="hist-body"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              คำบางส่วนในเนื้อหา (Body)
            </label>
            <input
              id="hist-body"
              type="text"
              value={bodyQuery}
              onChange={(e) => setBodyQuery(e.target.value)}
              placeholder="ค้นหาคำในเนื้อหาอีเมล..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0B57D0] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="hist-start"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              ตั้งแต่วันที่
            </label>
            <input
              id="hist-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 focus:border-[#0B57D0] focus:bg-white focus:outline-none tabular-nums"
            />
          </div>

          <div>
            <label
              htmlFor="hist-end"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              ถึงวันที่
            </label>
            <input
              id="hist-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 focus:border-[#0B57D0] focus:bg-white focus:outline-none tabular-nums"
            />
          </div>

          <div>
            <label
              htmlFor="hist-list"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              กลุ่มผู้รับ (List)
            </label>
            <select
              id="hist-list"
              value={listFilter}
              onChange={(e) => setListFilter(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 focus:border-[#0B57D0] focus:bg-white focus:outline-none"
            >
              <option value="">ทุกกลุ่มผู้รับ</option>
              {allLists.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="hist-recipient"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              อีเมลผู้รับ (Recipient)
            </label>
            <input
              id="hist-recipient"
              type="text"
              value={recipientEmailQuery}
              onChange={(e) => setRecipientEmailQuery(e.target.value)}
              placeholder="เช่น somchai.w@bu.ac.th"
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0B57D0] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="hist-status"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              สถานะการส่ง
            </label>
            <select
              id="hist-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 focus:border-[#0B57D0] focus:bg-white focus:outline-none"
            >
              <option value="">ทุกสถานะ</option>
              <option value={SendStatus.SENT}>ส่งสำเร็จ (Sent)</option>
              <option value={SendStatus.PARTIAL_FAILURE}>
                สำเร็จบางส่วน (Partial failure)
              </option>
              <option value={SendStatus.FAILED}>ส่งล้มเหลว (Failed)</option>
            </select>
          </div>

          <div className="flex items-end">
            <div className="text-xs text-slate-500 tabular-nums">
              พบข้อมูลตัวอย่าง{' '}
              <strong className="font-semibold text-slate-900">
                {filteredRecords.length}
              </strong>{' '}
              จาก {historyRecords.length} รายการ
            </div>
          </div>
        </div>
      </div>

      {/* Results View */}
      <div className="p-6">
        {filteredRecords.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 px-4 py-12 text-center">
            <p className="text-sm font-semibold text-slate-800">
              ไม่พบประวัติการส่งที่ตรงกับเงื่อนไขการค้นหา
            </p>
            <p className="mt-1 text-xs text-slate-500">
              ลองปรับช่วงวันที่หรือล้างตัวกรองเพื่อดูรายการตัวอย่างทั้งหมด
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                ล้างตัวกรอง
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto rounded-xl border border-slate-200 md:block">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">วัน-เวลาที่ส่ง</th>
                    <th className="px-4 py-3 font-semibold">หัวข้ออีเมล (ตัวอย่าง)</th>
                    <th className="px-4 py-3 font-semibold">กลุ่ม / ผู้รับ</th>
                    <th className="px-4 py-3 text-right font-semibold">จำนวน</th>
                    <th className="px-4 py-3 font-semibold">สถานะ</th>
                    <th className="px-4 py-3 text-right font-semibold">รายละเอียด</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredRecords.map((rec) => (
                    <tr
                      key={rec.id}
                      onClick={() => setSelectedRecord(rec)}
                      className="cursor-pointer transition-colors hover:bg-slate-50/80"
                    >
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600 tabular-nums">
                        {formatThaiDateTime(rec.sentAt)}
                      </td>
                      <td className="max-w-xs px-4 py-3">
                        <div className="truncate font-semibold text-slate-900">
                          {rec.subject}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-slate-500">
                          {rec.bodyTextSearch}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        <div className="truncate max-w-[200px]">
                          {rec.listNames.length > 0
                            ? rec.listNames.join(', ')
                            : 'ส่งรายบุคคล'}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-slate-800 tabular-nums">
                        {rec.recipientCount} คน
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <StatusLabel status={rec.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedRecord(rec);
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5 text-slate-500" />
                          <span>ดูข้อมูล</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile List View */}
            <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white md:hidden">
              {filteredRecords.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => setSelectedRecord(rec)}
                  className="block w-full px-4 py-3.5 text-left transition-colors hover:bg-slate-50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500 tabular-nums">
                      {formatThaiDateTime(rec.sentAt)}
                    </span>
                    <StatusLabel status={rec.status} />
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {rec.subject}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 tabular-nums">
                    กลุ่ม: {rec.listNames.join(', ') || 'รายบุคคล'} · ผู้รับ{' '}
                    {rec.recipientCount} คน
                  </p>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Detail Modal */}
      <Modal
        open={Boolean(selectedRecord)}
        onClose={() => setSelectedRecord(null)}
        title="รายละเอียดประวัติการส่ง (ข้อมูลตัวอย่าง)"
        subtitle={
          selectedRecord
            ? `ส่งเมื่อ ${formatThaiDateTime(selectedRecord.sentAt)}`
            : undefined
        }
        maxWidthClass="max-w-2xl"
        footer={
          <button
            type="button"
            onClick={() => setSelectedRecord(null)}
            className="h-9 rounded-lg border border-slate-300 bg-white px-4 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            ปิดหน้าต่าง
          </button>
        }
      >
        {selectedRecord && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {selectedRecord.subject}
                </p>
                <p className="mt-1 text-slate-600">
                  กลุ่มเป้าหมาย: {selectedRecord.listNames.join(', ') || '—'} ·
                  ไฟล์แนบ:{' '}
                  {selectedRecord.attachmentNames.length > 0
                    ? selectedRecord.attachmentNames.join(', ')
                    : 'ไม่มี'}
                </p>
              </div>
              <StatusLabel status={selectedRecord.status} />
            </div>

            {selectedRecord.errorSummary && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
                <strong>สรุปข้อผิดพลาดตัวอย่าง: </strong>
                {selectedRecord.errorSummary}
              </div>
            )}

            <div>
              <h3 className="mb-2 font-semibold text-slate-700">
                ผลการส่งแยกตามผู้รับ (Sample Delivery Breakdown)
              </h3>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2 font-semibold">อีเมลผู้รับ</th>
                      <th className="px-3 py-2 font-semibold">ช่อง</th>
                      <th className="px-3 py-2 font-semibold">List</th>
                      <th className="px-3 py-2 font-semibold">สถานะ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedRecord.deliveryDetails.map((d, i) => (
                      <tr key={`${d.recipient}-${i}`}>
                        <td className="px-3 py-2 font-mono text-slate-800">
                          {d.recipient}
                        </td>
                        <td className="px-3 py-2 uppercase text-slate-600">
                          {d.field}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {d.listName || '—'}
                        </td>
                        <td className="px-3 py-2">
                          {d.status === 'Sent' ? (
                            <span className="font-medium text-emerald-700">
                              ส่งสำเร็จ
                            </span>
                          ) : (
                            <span className="font-medium text-red-700">
                              ล้มเหลว{d.message ? ` (${d.message})` : ''}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="mb-1.5 font-semibold text-slate-700">เนื้อหาที่ส่ง</h3>
              <div
                className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-800"
                dangerouslySetInnerHTML={{ __html: selectedRecord.bodyHtml }}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
