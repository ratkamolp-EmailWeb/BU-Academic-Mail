import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Eye,
  FilePlus2,
  Highlighter,
  ImagePlus,
  IndentDecrease,
  IndentIncrease,
  Italic,
  LayoutTemplate,
  Link2,
  List,
  ListOrdered,
  Palette,
  Paperclip,
  RemoveFormatting,
  Save,
  Send,
  Trash2,
  Underline,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import {
  AttachmentMeta,
  ComposeState,
  EmailTemplate,
  MailingList,
  MockCurrentUser,
  RecipientDisplayMode,
} from '../types/mail';
import { RecipientInput } from '../components/RecipientInput';
import { Modal } from '../components/Modal';
import {
  detectDuplicates,
  formatFileSize,
  getSelectedListsFromTokens,
  resolveTokenEmails,
  stripHtml,
} from '../utils/mailHelpers';

interface ComposePageProps {
  currentUser: MockCurrentUser;
  composeState: ComposeState;
  onChangeCompose: (next: ComposeState) => void;
  allLists: MailingList[];
  templates: EmailTemplate[];
  onSaveDraft: () => void;
  onResetCompose: () => void;
  onShowToast: (msg: string) => void;
}

const FONT_FAMILIES = [
  { label: 'แบบอักษรเริ่มต้น', value: '"Plus Jakarta Sans", "Noto Sans Thai", sans-serif' },
  { label: 'Tahoma (อ่านง่าย)', value: 'Tahoma, "Noto Sans Thai", sans-serif' },
  { label: 'Arial (มาตรฐาน)', value: 'Arial, "Noto Sans Thai", sans-serif' },
  { label: 'Georgia (มีเชิง)', value: 'Georgia, "Noto Sans Thai", serif' },
  { label: 'Monospace (รหัส)', value: '"JetBrains Mono", monospace' },
];

const FONT_SIZES = [
  { label: 'เล็ก (12px)', value: '2' },
  { label: 'ปกติ (14px)', value: '3' },
  { label: 'กลาง (16px)', value: '4' },
  { label: 'ใหญ่ (18px)', value: '5' },
  { label: 'ใหญ่มาก (24px)', value: '6' },
];

const TEXT_COLOR_PRESETS = [
  { label: 'ดำ', value: '#0F172A' },
  { label: 'เทาเข้ม', value: '#475569' },
  { label: 'แดง', value: '#DC2626' },
  { label: 'น้ำเงิน', value: '#0B57D0' },
  { label: 'เขียว', value: '#16A34A' },
  { label: 'ส้ม', value: '#D97706' },
  { label: 'ม่วง', value: '#7C3AED' },
];

const BG_COLOR_PRESETS = [
  { label: 'ไม่มีสี', value: 'transparent' },
  { label: 'เหลืองอ่อน', value: '#FEF08A' },
  { label: 'เขียวอ่อน', value: '#BBF7D0' },
  { label: 'ฟ้าอ่อน', value: '#BAE6FD' },
  { label: 'ชมพูอ่อน', value: '#FBCFE8' },
  { label: 'ส้มอ่อน', value: '#FED7AA' },
  { label: 'เทาอ่อน', value: '#E2E8F0' },
];

export function ComposePage({
  currentUser,
  composeState,
  onChangeCompose,
  allLists,
  templates,
  onSaveDraft,
  onResetCompose,
  onShowToast,
}: ComposePageProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const commonFileInputRef = useRef<HTMLInputElement>(null);
  const perListFileInputRef = useRef<HTMLInputElement>(null);
  const inlineImageInputRef = useRef<HTMLInputElement>(null);

  const [selectedPerListId, setSelectedPerListId] = useState<string>('');
  const [templateMenuOpen, setTemplateMenuOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [sendModalOpen, setSendModalOpen] = useState(false);
  const [sendSimulatedDone, setSendSimulatedDone] = useState(false);

  // Rich text editor state
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('https://');
  const [linkText, setLinkText] = useState('');
  const [editingAnchorEl, setEditingAnchorEl] = useState<HTMLAnchorElement | null>(null);

  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string>('');
  const [imageAlt, setImageAlt] = useState<string>('');
  const [imageWidth, setImageWidth] = useState<'240px' | '420px' | '100%'>('420px');

  const [textColorMenuOpen, setTextColorMenuOpen] = useState(false);
  const [bgColorMenuOpen, setBgColorMenuOpen] = useState(false);
  const [currentTextColor, setCurrentTextColor] = useState('#DC2626');
  const [currentBgColor, setCurrentBgColor] = useState('#FEF08A');
  const [selectedFontFamily, setSelectedFontFamily] = useState(FONT_FAMILIES[0].value);
  const [selectedFontSize, setSelectedFontSize] = useState('3');
  const [activeFormats, setActiveFormats] = useState({
    bold: false,
    italic: false,
    underline: false,
    unorderedList: false,
    orderedList: false,
    justifyLeft: false,
    justifyCenter: false,
    justifyRight: false,
  });

  const savedSelectionRef = useRef<Range | null>(null);

  // Sync editor DOM when composeState.bodyHtml changes externally (e.g. loading draft/template or reset)
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== composeState.bodyHtml) {
      editorRef.current.innerHTML = composeState.bodyHtml;
    }
  }, [composeState.bodyHtml]);

  const selectedLists = useMemo(
    () =>
      getSelectedListsFromTokens(
        composeState.to,
        composeState.cc,
        composeState.bcc,
        allLists
      ),
    [composeState.to, composeState.cc, composeState.bcc, allLists]
  );

  // Keep per-list attachment selector synced with currently selected lists
  useEffect(() => {
    if (selectedLists.length === 0) {
      setSelectedPerListId('');
    } else if (!selectedLists.some((l) => l.id === selectedPerListId)) {
      setSelectedPerListId(selectedLists[0].id);
    }
  }, [selectedLists, selectedPerListId]);

  const duplicates = useMemo(
    () =>
      detectDuplicates(
        composeState.to,
        composeState.cc,
        composeState.bcc,
        allLists
      ),
    [composeState.to, composeState.cc, composeState.bcc, allLists]
  );

  const commonAttachments = composeState.attachments.filter(
    (a) => a.scope === 'common'
  );
  const perListAttachments = composeState.attachments.filter(
    (a) => a.scope === 'per_list'
  );

  const invalidEmailTokens = useMemo(() => {
    return [...composeState.to, ...composeState.cc, ...composeState.bcc].filter(
      (t) => t.type === 'email' && t.isValid === false
    );
  }, [composeState.to, composeState.cc, composeState.bcc]);

  const totalRecipientCount = useMemo(() => {
    const allTokens = [...composeState.to, ...composeState.cc, ...composeState.bcc];
    const resolved = allTokens.flatMap((t) => resolveTokenEmails(t, allLists));
    if (composeState.duplicateMode === 'deduplicate') {
      return new Set(resolved).size;
    }
    return resolved.length;
  }, [composeState.to, composeState.cc, composeState.bcc, composeState.duplicateMode, allLists]);

  const syncEditorBody = useCallback(() => {
    if (editorRef.current) {
      onChangeCompose({
        ...composeState,
        bodyHtml: editorRef.current.innerHTML,
      });
    }
  }, [composeState, onChangeCompose]);

  const refreshActiveFormats = useCallback(() => {
    try {
      setActiveFormats({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        unorderedList: document.queryCommandState('insertUnorderedList'),
        orderedList: document.queryCommandState('insertOrderedList'),
        justifyLeft: document.queryCommandState('justifyLeft'),
        justifyCenter: document.queryCommandState('justifyCenter'),
        justifyRight: document.queryCommandState('justifyRight'),
      });
    } catch {
      // Ignore queryCommandState errors in detached DOM
    }
  }, []);

  const saveSelection = useCallback(() => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || !editorRef.current) return;
    const range = selection.getRangeAt(0);
    if (editorRef.current.contains(range.commonAncestorContainer)) {
      savedSelectionRef.current = range.cloneRange();
      refreshActiveFormats();
    }
  }, [refreshActiveFormats]);

  const restoreSelection = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const range = savedSelectionRef.current;
    if (range && editor.contains(range.commonAncestorContainer)) {
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }, []);

  useEffect(() => {
    const handleSelectionChange = () => {
      saveSelection();
    };
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, [saveSelection]);

  const execEditorCommand = (
    command: string,
    value?: string,
    useCss = true
  ) => {
    restoreSelection();
    try {
      document.execCommand('styleWithCSS', false, useCss ? 'true' : 'false');
    } catch {
      // Ignore if browser rejects styleWithCSS
    }
    document.execCommand(command, false, value);
    saveSelection();
    syncEditorBody();
  };

  const handleApplyFontFamily = (fontValue: string) => {
    setSelectedFontFamily(fontValue);
    execEditorCommand('fontName', fontValue, true);
  };

  const handleApplyFontSize = (sizeValue: string) => {
    setSelectedFontSize(sizeValue);
    // fontSize command works reliably with values 1-7 when styleWithCSS is false, mapped in .rich-editor-content
    execEditorCommand('fontSize', sizeValue, false);
  };

  const handleApplyTextColor = (color: string) => {
    setCurrentTextColor(color);
    execEditorCommand('foreColor', color, true);
    setTextColorMenuOpen(false);
  };

  const handleApplyBgColor = (color: string) => {
    if (color !== 'transparent') {
      setCurrentBgColor(color);
    }
    restoreSelection();
    try {
      document.execCommand('styleWithCSS', false, 'true');
    } catch {
      // Ignore
    }
    const applied = document.execCommand('hiliteColor', false, color);
    if (!applied) {
      document.execCommand('backColor', false, color);
    }
    saveSelection();
    syncEditorBody();
    setBgColorMenuOpen(false);
  };

  const findClosestAnchor = (node: Node | null): HTMLAnchorElement | null => {
    let curr: Node | null = node;
    while (curr && curr !== editorRef.current) {
      if (curr.nodeType === Node.ELEMENT_NODE && (curr as HTMLElement).tagName === 'A') {
        return curr as HTMLAnchorElement;
      }
      curr = curr.parentNode;
    }
    return null;
  };

  const handleInsertOrEditLink = () => {
    saveSelection();
    const range = savedSelectionRef.current;
    const existingAnchor = range ? findClosestAnchor(range.commonAncestorContainer) : null;

    if (existingAnchor) {
      setEditingAnchorEl(existingAnchor);
      setLinkUrl(existingAnchor.getAttribute('href') || 'https://');
      setLinkText(existingAnchor.textContent || '');
    } else {
      setEditingAnchorEl(null);
      setLinkUrl('https://');
      setLinkText(range ? range.toString() : '');
    }
    setLinkModalOpen(true);
  };

  const confirmInsertLink = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedUrl = linkUrl.trim();
    if (!cleanedUrl || cleanedUrl === 'https://') {
      setLinkModalOpen(false);
      return;
    }

    if (editingAnchorEl && editorRef.current?.contains(editingAnchorEl)) {
      editingAnchorEl.setAttribute('href', cleanedUrl);
      editingAnchorEl.setAttribute('target', '_blank');
      editingAnchorEl.setAttribute('rel', 'noopener noreferrer');
      if (linkText.trim()) {
        editingAnchorEl.textContent = linkText.trim();
      }
      syncEditorBody();
      setLinkModalOpen(false);
      return;
    }

    restoreSelection();
    const selection = window.getSelection();
    const selectedStr = selection?.toString() || '';
    const display = linkText.trim() || selectedStr || cleanedUrl;

    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      const anchor = document.createElement('a');
      anchor.href = cleanedUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.textContent = display;
      range.insertNode(anchor);
      range.setStartAfter(anchor);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
      savedSelectionRef.current = range.cloneRange();
    } else if (editorRef.current) {
      const anchor = document.createElement('a');
      anchor.href = cleanedUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.textContent = display;
      editorRef.current.appendChild(anchor);
    }
    syncEditorBody();
    setLinkModalOpen(false);
  };

  const handleUnlink = () => {
    if (editingAnchorEl && editorRef.current?.contains(editingAnchorEl)) {
      const textNode = document.createTextNode(editingAnchorEl.textContent || '');
      editingAnchorEl.parentNode?.replaceChild(textNode, editingAnchorEl);
      syncEditorBody();
    } else {
      execEditorCommand('unlink');
    }
    setLinkModalOpen(false);
  };

  const handleOpenImageModal = () => {
    saveSelection();
    setImagePreviewUrl('');
    setImageAlt('');
    setImageWidth('420px');
    setImageModalOpen(true);
  };

  const handleSelectInlineImageFile = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onShowToast('กรุณาเลือกไฟล์รูปภาพ (JPG, PNG, GIF, WebP)');
      return;
    }
    const blobUrl = URL.createObjectURL(file);
    setImagePreviewUrl(blobUrl);
    if (!imageAlt.trim()) {
      setImageAlt(file.name.replace(/\.[^.]+$/, ''));
    }
  };

  const confirmInsertImage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePreviewUrl) return;
    restoreSelection();
    const img = document.createElement('img');
    img.src = imagePreviewUrl;
    img.alt = imageAlt.trim() || 'รูปภาพประกอบอีเมล';
    img.style.width = imageWidth;
    img.style.maxWidth = '100%';
    img.style.height = 'auto';
    img.style.borderRadius = '8px';
    img.style.margin = '8px 0';

    const selection = window.getSelection();
    if (
      selection &&
      selection.rangeCount > 0 &&
      editorRef.current?.contains(selection.getRangeAt(0).commonAncestorContainer)
    ) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      range.insertNode(img);
      range.setStartAfter(img);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
      savedSelectionRef.current = range.cloneRange();
    } else if (editorRef.current) {
      editorRef.current.appendChild(img);
    }

    syncEditorBody();
    setImageModalOpen(false);
    onShowToast('แทรกรูปภาพตัวอย่างชั่วคราวแล้ว (ไม่มีการอัปโหลดขึ้นเซิร์ฟเวอร์)');
  };

  const handleAddFiles = (
    files: FileList | null,
    scope: 'common' | 'per_list',
    listId?: string
  ) => {
    if (!files || files.length === 0) return;
    const newItems: AttachmentMeta[] = Array.from(files).map((file) => ({
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      sizeBytes: file.size,
      mimeType: file.type || 'application/octet-stream',
      scope,
      listId,
    }));
    onChangeCompose({
      ...composeState,
      attachments: [...composeState.attachments, ...newItems],
    });
    onShowToast(`เพิ่มไฟล์แนบจำลอง ${newItems.length} รายการ (ยังไม่เก็บลงเซิร์ฟเวอร์)`);
  };

  const removeAttachment = (id: string) => {
    onChangeCompose({
      ...composeState,
      attachments: composeState.attachments.filter((a) => a.id !== id),
    });
  };

  const applyTemplate = (tpl: EmailTemplate) => {
    onChangeCompose({
      ...composeState,
      subject: composeState.subject.trim() ? composeState.subject : tpl.subject,
      bodyHtml: tpl.bodyHtml,
    });
    setTemplateMenuOpen(false);
    onShowToast(`นำเข้าเทมเพลต "${tpl.name}" แล้ว`);
  };

  const listsWithSuffix = selectedLists.filter((l) => Boolean(l.subjectSuffix));

  const openSendDialog = () => {
    setSendSimulatedDone(false);
    setSendModalOpen(true);
  };

  return (
    <div className="flex flex-col">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">เขียนอีเมล</h1>
          <p className="mt-0.5 text-xs text-slate-500">
            ส่งอีเมลถึงกลุ่มเป้าหมายสำนักวิชาการ · โหมดจำลองการส่ง (Mock Send)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setTemplateMenuOpen((prev) => !prev)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <LayoutTemplate className="h-3.5 w-3.5 text-slate-500" />
              <span>ใช้เทมเพลต</span>
            </button>
            {templateMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setTemplateMenuOpen(false)}
                  aria-hidden="true"
                />
                <div className="absolute right-0 z-30 mt-1.5 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                  <div className="border-b border-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
                    เลือกเทมเพลตตัวอย่าง
                  </div>
                  {templates.length === 0 ? (
                    <div className="px-4 py-4 text-xs text-slate-500">
                      ยังไม่มีเทมเพลตที่บันทึกไว้
                    </div>
                  ) : (
                    <div className="max-h-60 divide-y divide-slate-100 overflow-y-auto">
                      {templates.map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => applyTemplate(tpl)}
                          className="block w-full px-3 py-2.5 text-left transition-colors hover:bg-slate-50"
                        >
                          <div className="truncate text-xs font-semibold text-slate-900">
                            {tpl.name}
                          </div>
                          <div className="mt-0.5 truncate text-[11px] text-slate-500">
                            {tpl.subject}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onResetCompose}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>ล้างฟอร์ม</span>
          </button>
        </div>
      </div>

      {/* Compose Form Body */}
      <div className="px-6 py-4">
        {/* From */}
        <div className="flex flex-col gap-1 border-b border-slate-200 py-2.5 sm:flex-row sm:items-center sm:gap-3">
          <span className="w-16 shrink-0 text-sm font-medium text-slate-600">
            จาก (From)
          </span>
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-800">
            <span className="font-medium text-slate-900">{currentUser.email}</span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="text-xs text-slate-500">
              {currentUser.displayName} ({currentUser.department})
            </span>
          </div>
        </div>

        {/* To / CC / BCC */}
        <RecipientInput
          id="compose-to"
          label="ถึง (To)"
          tokens={composeState.to}
          onChange={(to) => onChangeCompose({ ...composeState, to })}
          allLists={allLists}
          placeholder="เลือก List หรือพิมพ์อีเมลผู้รับหลัก แล้วกด Enter"
        />

        <RecipientInput
          id="compose-cc"
          label="สำเนา (CC)"
          tokens={composeState.cc}
          onChange={(cc) => onChangeCompose({ ...composeState, cc })}
          allLists={allLists}
          placeholder="เพิ่มผู้รับสำเนา (ถ้ามี)"
        />

        <RecipientInput
          id="compose-bcc"
          label="ซ่อนสำเนา (BCC)"
          tokens={composeState.bcc}
          onChange={(bcc) => onChangeCompose({ ...composeState, bcc })}
          allLists={allLists}
          placeholder="เพิ่มผู้รับซ่อนสำเนา (ถ้ามี)"
        />

        {/* Validation Warning for Invalid Email Syntax */}
        {invalidEmailTokens.length > 0 && (
          <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/70 px-4 py-3 text-xs text-red-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div>
              <span className="font-semibold">พบรูปแบบอีเมลไม่ถูกต้อง: </span>
              <span>
                {invalidEmailTokens.map((t) => t.label).join(', ')} — กรุณาตรวจสอบก่อนส่งจริง
              </span>
            </div>
          </div>
        )}

        {/* Duplicate Warning & User Decision */}
        {duplicates.length > 0 && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-amber-900">
                  พบอีเมลซ้ำกันข้าม List หรือข้ามช่องผู้รับ ({duplicates.length} รายชื่อ)
                </p>
                <ul className="mt-1 space-y-0.5 text-xs text-amber-800">
                  {duplicates.map((dup) => (
                    <li key={dup.email}>
                      <span className="font-mono font-medium">{dup.email}</span>
                      {' — '}
                      {dup.occurrences
                        .map((o) => `${o.field.toUpperCase()} (${o.sourceLabel})`)
                        .join(', ')}
                    </li>
                  ))}
                </ul>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeCompose({ ...composeState, duplicateMode: 'deduplicate' })
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      composeState.duplicateMode === 'deduplicate'
                        ? 'border-amber-700 bg-amber-700 text-white'
                        : 'border-amber-300 bg-white text-amber-900 hover:bg-amber-100/60'
                    }`}
                  >
                    ส่งเพียง 1 ฉบับต่อผู้รับ (แนะนำ)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeCompose({ ...composeState, duplicateMode: 'keep_per_list' })
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      composeState.duplicateMode === 'keep_per_list'
                        ? 'border-amber-700 bg-amber-700 text-white'
                        : 'border-amber-300 bg-white text-amber-900 hover:bg-amber-100/60'
                    }`}
                  >
                    คงการส่งแยกตาม List (อาจได้รับหลายฉบับ)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Subject + Per-list Suffix Preview */}
        <div className="border-b border-slate-200 py-3">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
            <label
              htmlFor="compose-subject"
              className="w-16 shrink-0 text-sm font-medium text-slate-600"
            >
              หัวข้อ
            </label>
            <input
              id="compose-subject"
              type="text"
              value={composeState.subject}
              onChange={(e) =>
                onChangeCompose({ ...composeState, subject: e.target.value })
              }
              placeholder="ระบุหัวข้ออีเมลส่วนกลาง..."
              className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          {listsWithSuffix.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 sm:pl-19">
              <span className="font-medium text-slate-600">
                หัวข้อเมื่อส่งแยกตาม List:
              </span>
              {listsWithSuffix.map((l, idx) => (
                <React.Fragment key={l.id}>
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>
                    <strong className="font-medium text-slate-800">{l.name}</strong>:{' '}
                    {composeState.subject || '(หัวข้ออีเมล)'} [{l.subjectSuffix}]
                  </span>
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        {/* Rich Text Formatting Toolbar & Editor */}
        <div className="mt-4 overflow-visible rounded-xl border border-slate-200">
          <div
            role="toolbar"
            aria-label="เครื่องมือจัดรูปแบบข้อความ"
            className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50/70 px-2.5 py-2"
          >
            {/* Font Family */}
            <select
              aria-label="เลือกแบบอักษร"
              title="แบบอักษร"
              value={selectedFontFamily}
              onChange={(e) => handleApplyFontFamily(e.target.value)}
              className="h-8 max-w-[148px] rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 focus:border-[#0B57D0] focus:outline-none"
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>

            {/* Font Size */}
            <select
              aria-label="เลือกขนาดตัวอักษร"
              title="ขนาดตัวอักษร"
              value={selectedFontSize}
              onChange={(e) => handleApplyFontSize(e.target.value)}
              className="h-8 max-w-[116px] rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 focus:border-[#0B57D0] focus:outline-none"
            >
              {FONT_SIZES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>

            <span className="mx-0.5 h-4 w-px bg-slate-300" aria-hidden="true" />

            {/* Bold / Italic / Underline */}
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => execEditorCommand('bold')}
              title="ตัวหนา"
              aria-label="ตัวหนา"
              aria-pressed={activeFormats.bold}
              className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                activeFormats.bold
                  ? 'bg-[#D3E3FD] text-[#0B57D0]'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <Bold className="h-4 w-4" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => execEditorCommand('italic')}
              title="ตัวเอียง"
              aria-label="ตัวเอียง"
              aria-pressed={activeFormats.italic}
              className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                activeFormats.italic
                  ? 'bg-[#D3E3FD] text-[#0B57D0]'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <Italic className="h-4 w-4" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => execEditorCommand('underline')}
              title="ขีดเส้นใต้"
              aria-label="ขีดเส้นใต้"
              aria-pressed={activeFormats.underline}
              className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                activeFormats.underline
                  ? 'bg-[#D3E3FD] text-[#0B57D0]'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <Underline className="h-4 w-4" />
            </button>

            {/* Text Color Picker */}
            <div className="relative">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  saveSelection();
                  setBgColorMenuOpen(false);
                  setTextColorMenuOpen((prev) => !prev);
                }}
                title="สีตัวอักษร"
                aria-label="สีตัวอักษร"
                aria-expanded={textColorMenuOpen}
                className="flex h-8 flex-col items-center justify-center rounded-md px-1.5 text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900"
              >
                <Palette className="h-3.5 w-3.5" />
                <span
                  className="mt-0.5 h-1 w-4 rounded-xs"
                  style={{ backgroundColor: currentTextColor }}
                />
              </button>
              {textColorMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setTextColorMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute left-0 z-30 mt-1.5 w-52 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                    <p className="mb-2 text-[11px] font-semibold text-slate-600">
                      สีตัวอักษร
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {TEXT_COLOR_PRESETS.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleApplyTextColor(c.value)}
                          title={c.label}
                          aria-label={`สีตัวอักษร ${c.label}`}
                          className="h-6 w-6 rounded-md border border-slate-200 transition-transform hover:scale-110"
                          style={{ backgroundColor: c.value }}
                        />
                      ))}
                    </div>
                    <label className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[11px] text-slate-600">
                      <span>เลือกสีเพิ่มเติม</span>
                      <input
                        type="color"
                        value={currentTextColor}
                        onChange={(e) => handleApplyTextColor(e.target.value)}
                        aria-label="เลือกสีตัวอักษรเพิ่มเติม"
                        className="h-6 w-10 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
                      />
                    </label>
                  </div>
                </>
              )}
            </div>

            {/* Text Background Color Picker */}
            <div className="relative">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  saveSelection();
                  setTextColorMenuOpen(false);
                  setBgColorMenuOpen((prev) => !prev);
                }}
                title="สีพื้นหลังข้อความ"
                aria-label="สีพื้นหลังข้อความ"
                aria-expanded={bgColorMenuOpen}
                className="flex h-8 flex-col items-center justify-center rounded-md px-1.5 text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900"
              >
                <Highlighter className="h-3.5 w-3.5" />
                <span
                  className="mt-0.5 h-1 w-4 rounded-xs border border-slate-300"
                  style={{ backgroundColor: currentBgColor }}
                />
              </button>
              {bgColorMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setBgColorMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute left-0 z-30 mt-1.5 w-52 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                    <p className="mb-2 text-[11px] font-semibold text-slate-600">
                      สีพื้นหลังข้อความ
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {BG_COLOR_PRESETS.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleApplyBgColor(c.value)}
                          title={c.label}
                          aria-label={`สีพื้นหลัง ${c.label}`}
                          className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-300 text-[10px] text-slate-500 transition-transform hover:scale-110"
                          style={{
                            backgroundColor:
                              c.value === 'transparent' ? '#ffffff' : c.value,
                          }}
                        >
                          {c.value === 'transparent' ? '×' : ''}
                        </button>
                      ))}
                    </div>
                    <label className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[11px] text-slate-600">
                      <span>เลือกสีเพิ่มเติม</span>
                      <input
                        type="color"
                        value={currentBgColor}
                        onChange={(e) => handleApplyBgColor(e.target.value)}
                        aria-label="เลือกสีพื้นหลังเพิ่มเติม"
                        className="h-6 w-10 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
                      />
                    </label>
                  </div>
                </>
              )}
            </div>

            <span className="mx-0.5 h-4 w-px bg-slate-300" aria-hidden="true" />

            {/* Text Alignment */}
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => execEditorCommand('justifyLeft')}
              title="จัดชิดซ้าย"
              aria-label="จัดชิดซ้าย"
              aria-pressed={activeFormats.justifyLeft}
              className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                activeFormats.justifyLeft
                  ? 'bg-[#D3E3FD] text-[#0B57D0]'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <AlignLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => execEditorCommand('justifyCenter')}
              title="จัดกึ่งกลาง"
              aria-label="จัดกึ่งกลาง"
              aria-pressed={activeFormats.justifyCenter}
              className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                activeFormats.justifyCenter
                  ? 'bg-[#D3E3FD] text-[#0B57D0]'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <AlignCenter className="h-4 w-4" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => execEditorCommand('justifyRight')}
              title="จัดชิดขวา"
              aria-label="จัดชิดขวา"
              aria-pressed={activeFormats.justifyRight}
              className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                activeFormats.justifyRight
                  ? 'bg-[#D3E3FD] text-[#0B57D0]'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <AlignRight className="h-4 w-4" />
            </button>

            <span className="mx-0.5 h-4 w-px bg-slate-300" aria-hidden="true" />

            {/* Bulleted & Numbered Lists + Indentation */}
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => execEditorCommand('insertUnorderedList')}
              title="รายการหัวข้อย่อย"
              aria-label="รายการหัวข้อย่อย"
              aria-pressed={activeFormats.unorderedList}
              className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                activeFormats.unorderedList
                  ? 'bg-[#D3E3FD] text-[#0B57D0]'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => execEditorCommand('insertOrderedList')}
              title="รายการแบบตัวเลข"
              aria-label="รายการแบบตัวเลข"
              aria-pressed={activeFormats.orderedList}
              className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                activeFormats.orderedList
                  ? 'bg-[#D3E3FD] text-[#0B57D0]'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <ListOrdered className="h-4 w-4" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => execEditorCommand('indent')}
              title="เพิ่มการเยื้อง"
              aria-label="เพิ่มการเยื้อง"
              className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900"
            >
              <IndentIncrease className="h-4 w-4" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => execEditorCommand('outdent')}
              title="ลดการเยื้อง"
              aria-label="ลดการเยื้อง"
              className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900"
            >
              <IndentDecrease className="h-4 w-4" />
            </button>

            <span className="mx-0.5 h-4 w-px bg-slate-300" aria-hidden="true" />

            {/* Hyperlink, Inline Image, Clear Formatting */}
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleInsertOrEditLink}
              title="แทรกหรือแก้ไขลิงก์"
              aria-label="แทรกหรือแก้ไขลิงก์"
              className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900"
            >
              <Link2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleOpenImageModal}
              title="แทรกรูปภาพในเนื้อหา (ตัวอย่างชั่วคราว)"
              aria-label="แทรกรูปภาพในเนื้อหา"
              className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900"
            >
              <ImagePlus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => execEditorCommand('removeFormat')}
              title="ล้างรูปแบบข้อความ"
              aria-label="ล้างรูปแบบข้อความ"
              className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900"
            >
              <RemoveFormatting className="h-4 w-4" />
            </button>
          </div>

          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            data-placeholder="พิมพ์เนื้อหาอีเมลที่นี่..."
            onMouseUp={saveSelection}
            onKeyUp={saveSelection}
            onBlur={saveSelection}
            onInput={(e) =>
              onChangeCompose({
                ...composeState,
                bodyHtml: (e.target as HTMLDivElement).innerHTML,
              })
            }
            className="rich-editor-content min-h-[260px] rounded-b-xl bg-white px-4 py-3 text-sm text-slate-800"
          />
        </div>

        {/* Attachments Section: Common + Per-List */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Common Attachments */}
          <div className="rounded-xl border border-slate-200 p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  ไฟล์แนบส่วนกลาง (Common Attachment)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  แนบไฟล์ชุดเดียวกันให้ผู้รับทุกกลุ่มที่เลือก
                </p>
              </div>
              <input
                ref={commonFileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => {
                  handleAddFiles(e.target.files, 'common');
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => commonFileInputRef.current?.click()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Paperclip className="h-3.5 w-3.5 text-slate-500" />
                <span>เพิ่มไฟล์กลาง</span>
              </button>
            </div>

            {commonAttachments.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">ยังไม่มีไฟล์แนบส่วนกลาง</p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
                {commonAttachments.map((file) => (
                  <li
                    key={file.id}
                    className="flex items-center justify-between gap-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-800">{file.name}</p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        {formatFileSize(file.sizeBytes)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAttachment(file.id)}
                      aria-label={`ลบไฟล์ ${file.name}`}
                      className="rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Per-List Attachments */}
          <div className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  ไฟล์แนบเฉพาะกลุ่ม (Per-list Attachment)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  เลือกแนบไฟล์แยกเฉพาะแต่ละ List เป้าหมาย
                </p>
              </div>
              <input
                ref={perListFileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (selectedPerListId) {
                    handleAddFiles(e.target.files, 'per_list', selectedPerListId);
                  }
                  e.target.value = '';
                }}
              />
            </div>

            {selectedLists.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">
                กรุณาเลือก List ผู้รับในช่อง To, CC หรือ BCC ก่อนแนบไฟล์เฉพาะกลุ่ม
              </p>
            ) : (
              <>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <select
                    aria-label="เลือก List สำหรับแนบไฟล์เฉพาะกลุ่ม"
                    value={selectedPerListId}
                    onChange={(e) => setSelectedPerListId(e.target.value)}
                    className="h-9 min-w-[160px] flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-900 focus:border-[#0B57D0] focus:bg-white focus:outline-none"
                  >
                    {selectedLists.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name} {l.subjectSuffix ? `[${l.subjectSuffix}]` : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => perListFileInputRef.current?.click()}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    <FilePlus2 className="h-3.5 w-3.5 text-slate-500" />
                    <span>แนบเฉพาะ List นี้</span>
                  </button>
                </div>

                {perListAttachments.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-400">ยังไม่มีไฟล์แนบเฉพาะกลุ่ม</p>
                ) : (
                  <ul className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
                    {perListAttachments.map((file) => {
                      const targetList = allLists.find((l) => l.id === file.listId);
                      return (
                        <li
                          key={file.id}
                          className="flex items-center justify-between gap-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-800">
                              {file.name}
                            </p>
                            <p className="text-[11px] text-slate-500 tabular-nums">
                              เฉพาะกลุ่ม: {targetList?.name || '-'} ·{' '}
                              {formatFileSize(file.sizeBytes)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeAttachment(file.id)}
                            aria-label={`ลบไฟล์ ${file.name}`}
                            className="rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/60 px-6 py-4">
        <div className="text-xs text-slate-600 tabular-nums">
          <span>สรุปผู้รับโดยประมาณ: </span>
          <strong className="font-semibold text-slate-900">
            {totalRecipientCount} รายการ
          </strong>
          <span className="mx-2 text-slate-300" aria-hidden="true">
            ·
          </span>
          <span>ไฟล์แนบ {composeState.attachments.length} ไฟล์</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onSaveDraft}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Save className="h-4 w-4 text-slate-500" />
            <span>บันทึกฉบับร่าง</span>
          </button>

          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Eye className="h-4 w-4 text-slate-500" />
            <span>ดูตัวอย่าง</span>
          </button>

          <button
            type="button"
            onClick={openSendDialog}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0B57D0] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0947ad] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B57D0] whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" />
            <span>ส่งอีเมล</span>
          </button>
        </div>
      </div>

      {/* Email Preview Modal */}
      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="ตัวอย่างอีเมลก่อนส่ง (Preview)"
        subtitle="ตรวจสอบผู้รับ หัวข้อแยกตาม List และไฟล์แนบก่อนยืนยัน"
        maxWidthClass="max-w-3xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="h-9 rounded-lg border border-slate-300 bg-white px-4 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              ปิดหน้าต่าง
            </button>
            <button
              type="button"
              onClick={() => {
                setPreviewOpen(false);
                openSendDialog();
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0B57D0] px-4 text-xs font-semibold text-white hover:bg-[#0947ad]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>ดำเนินการส่ง (จำลอง)</span>
            </button>
          </>
        }
      >
        <div className="space-y-4 text-sm">
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
            <div>
              <span className="font-semibold text-slate-600">จาก: </span>
              <span className="text-slate-900">{currentUser.email}</span>
            </div>
            <div>
              <span className="font-semibold text-slate-600">To: </span>
              <span className="text-slate-900">
                {composeState.to.length > 0
                  ? composeState.to.map((t) => t.label).join(', ')
                  : '—'}
              </span>
            </div>
            <div>
              <span className="font-semibold text-slate-600">CC: </span>
              <span className="text-slate-900">
                {composeState.cc.length > 0
                  ? composeState.cc.map((t) => t.label).join(', ')
                  : '—'}
              </span>
            </div>
            <div>
              <span className="font-semibold text-slate-600">BCC: </span>
              <span className="text-slate-900">
                {composeState.bcc.length > 0
                  ? composeState.bcc.map((t) => t.label).join(', ')
                  : '—'}
              </span>
            </div>
            <div>
              <span className="font-semibold text-slate-600">หัวข้อหลัก: </span>
              <span className="font-semibold text-slate-900">
                {composeState.subject || '(ยังไม่ระบุหัวข้อ)'}
              </span>
            </div>
          </div>

          {selectedLists.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-slate-700">
                รายละเอียดการส่งแยกตาม List ที่เลือก
              </h3>
              <div className="mt-2 divide-y divide-slate-200 rounded-xl border border-slate-200">
                {selectedLists.map((list) => {
                  const isGroup =
                    list.recipientDisplayMode === RecipientDisplayMode.GOOGLE_GROUP;
                  const suffix = list.subjectSuffix ? ` [${list.subjectSuffix}]` : '';
                  const listFiles = [
                    ...commonAttachments,
                    ...perListAttachments.filter((a) => a.listId === list.id),
                  ];
                  return (
                    <div key={list.id} className="p-3 text-xs">
                      <div className="font-semibold text-slate-900">
                        {list.name} · หัวข้อ: {(composeState.subject || '(ไม่ระบุ)') + suffix}
                      </div>
                      <div className="mt-1 text-slate-600">
                        รูปแบบ:{' '}
                        {isGroup
                          ? `ส่งผ่าน Google Group (${list.googleGroupEmail})`
                          : `ขยายรายชื่อ (${list.members.map((m) => m.email).join(', ')})`}
                      </div>
                      <div className="mt-1 text-slate-500">
                        ไฟล์แนบ:{' '}
                        {listFiles.length > 0
                          ? listFiles.map((f) => f.name).join(', ')
                          : 'ไม่มี'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <h3 className="mb-2 text-xs font-semibold text-slate-700">เนื้อหาอีเมล</h3>
            <div
              className="rich-editor-content min-h-[120px] rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-800"
              dangerouslySetInnerHTML={{
                __html:
                  stripHtml(composeState.bodyHtml) !== '' ||
                  composeState.bodyHtml.includes('<img')
                    ? composeState.bodyHtml
                    : '<p class="text-slate-400">(ยังไม่มีเนื้อหาอีเมล)</p>',
              }}
            />
          </div>
        </div>
      </Modal>

      {/* Mock Send Modal */}
      <Modal
        open={sendModalOpen}
        onClose={() => setSendModalOpen(false)}
        title="ยืนยันการส่งอีเมล (โหมดจำลอง)"
        subtitle="ระบบยังไม่ได้เชื่อมต่อ Gmail API หรือระบบส่งอีเมลจริง"
        maxWidthClass="max-w-lg"
        footer={
          sendSimulatedDone ? (
            <button
              type="button"
              onClick={() => setSendModalOpen(false)}
              className="h-9 rounded-lg bg-[#0B57D0] px-4 text-xs font-semibold text-white hover:bg-[#0947ad]"
            >
              ตกลง
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setSendModalOpen(false)}
                className="h-9 rounded-lg border border-slate-300 bg-white px-4 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => setSendSimulatedDone(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0B57D0] px-4 text-xs font-semibold text-white hover:bg-[#0947ad]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>ทดสอบการกดส่ง (จำลอง)</span>
              </button>
            </>
          )
        }
      >
        {sendSimulatedDone ? (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-semibold">จำลองขั้นตอนการส่งสำเร็จ (UI Prototype)</p>
              <p className="mt-1 leading-relaxed text-emerald-800">
                ระบบส่งอีเมลจริงผ่านบัญชี Google ของผู้ใช้ยังไม่ได้เชื่อมต่อในขั้นตอนนี้ (Mock Mode)
                จะดำเนินการเชื่อมต่อใน Module ถัดไป
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3 text-xs text-slate-700">
            <p className="leading-relaxed">
              หน้าจอนี้เป็นการสาธิตขั้นตอนก่อนส่งจริงตาม Blueprint โดยสรุปข้อมูลที่กรอกไว้ดังนี้:
            </p>
            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 tabular-nums">
              <div>
                <span className="text-slate-500">หัวข้อ: </span>
                <span className="font-semibold text-slate-900">
                  {composeState.subject || '(ยังไม่ระบุ)'}
                </span>
              </div>
              <div>
                <span className="text-slate-500">จำนวนผู้รับโดยประมาณ: </span>
                <span className="font-semibold text-slate-900">
                  {totalRecipientCount} รายการ
                </span>
              </div>
              <div>
                <span className="text-slate-500">การจัดการอีเมลซ้ำ: </span>
                <span className="font-semibold text-slate-900">
                  {composeState.duplicateMode === 'deduplicate'
                    ? 'ตัดรายการซ้ำ (ส่ง 1 ฉบับต่อผู้รับ)'
                    : 'ส่งแยกตาม List'}
                </span>
              </div>
              <div>
                <span className="text-slate-500">ไฟล์แนบ: </span>
                <span className="font-semibold text-slate-900">
                  {composeState.attachments.length} ไฟล์
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Insert / Edit Link Modal */}
      <Modal
        open={linkModalOpen}
        onClose={() => setLinkModalOpen(false)}
        title={editingAnchorEl ? 'แก้ไขลิงก์ (URL)' : 'แทรกลิงก์ (URL)'}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={confirmInsertLink} className="space-y-4 text-xs">
          <div>
            <label
              htmlFor="compose-link-text"
              className="mb-1 block font-semibold text-slate-700"
            >
              ข้อความที่แสดง
            </label>
            <input
              id="compose-link-text"
              type="text"
              value={linkText}
              onChange={(e) => setLinkText(e.target.value)}
              placeholder="เช่น เอกสารประกอบการประชุม"
              className="h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="compose-link-url"
              className="mb-1 block font-semibold text-slate-700"
            >
              ที่อยู่เว็บไซต์ (URL) <span className="text-red-600">*</span>
            </label>
            <input
              id="compose-link-url"
              type="url"
              required
              autoFocus
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://www.bu.ac.th"
              className="h-9 w-full rounded-lg border border-slate-300 px-3 font-mono text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <div>
              {editingAnchorEl && (
                <button
                  type="button"
                  onClick={handleUnlink}
                  className="h-9 rounded-lg border border-red-200 bg-red-50 px-3 font-medium text-red-700 hover:bg-red-100"
                >
                  ลบลิงก์ออก
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLinkModalOpen(false)}
                className="h-9 rounded-lg border border-slate-300 bg-white px-4 font-medium text-slate-700 hover:bg-slate-50"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="h-9 rounded-lg bg-[#0B57D0] px-4 font-semibold text-white hover:bg-[#0947ad]"
              >
                {editingAnchorEl ? 'บันทึกลิงก์' : 'แทรกลิงก์'}
              </button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Insert Inline Image (Temporary Local Preview) Modal */}
      <Modal
        open={imageModalOpen}
        onClose={() => setImageModalOpen(false)}
        title="แทรกรูปภาพในเนื้อหาอีเมล"
        subtitle="แสดงตัวอย่างชั่วคราวจากไฟล์ในเครื่องเท่านั้น (ไม่มีการอัปโหลดขึ้นเซิร์ฟเวอร์)"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={confirmInsertImage} className="space-y-4 text-xs">
          <div>
            <label className="mb-1.5 block font-semibold text-slate-700">
              เลือกรูปภาพจากเครื่อง <span className="text-red-600">*</span>
            </label>
            <input
              ref={inlineImageInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleSelectInlineImageFile(e.target.files);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => inlineImageInputRef.current?.click()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 font-medium text-slate-700 hover:bg-slate-50"
            >
              <ImagePlus className="h-4 w-4 text-slate-500" />
              <span>{imagePreviewUrl ? 'เปลี่ยนรูปภาพ' : 'เลือกไฟล์รูปภาพ'}</span>
            </button>
          </div>

          {imagePreviewUrl && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="mb-2 text-[11px] font-medium text-slate-500">
                ตัวอย่างรูปภาพชั่วคราว:
              </p>
              <img
                src={imagePreviewUrl}
                alt={imageAlt || 'ตัวอย่างรูปภาพ'}
                className="max-h-48 rounded-lg border border-slate-200 object-contain"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="compose-img-alt"
              className="mb-1 block font-semibold text-slate-700"
            >
              คำอธิบายรูปภาพ (Alt text)
            </label>
            <input
              id="compose-img-alt"
              type="text"
              value={imageAlt}
              onChange={(e) => setImageAlt(e.target.value)}
              placeholder="เช่น แผนผังห้องประชุม"
              className="h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="compose-img-width"
              className="mb-1 block font-semibold text-slate-700"
            >
              ขนาดการแสดงผล
            </label>
            <select
              id="compose-img-width"
              value={imageWidth}
              onChange={(e) =>
                setImageWidth(e.target.value as '240px' | '420px' | '100%')
              }
              className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#0B57D0] focus:outline-none"
            >
              <option value="240px">เล็ก (240px)</option>
              <option value="420px">กลาง (420px)</option>
              <option value="100%">เต็มความกว้าง (100%)</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setImageModalOpen(false)}
              className="h-9 rounded-lg border border-slate-300 bg-white px-4 font-medium text-slate-700 hover:bg-slate-50"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={!imagePreviewUrl}
              className="h-9 rounded-lg bg-[#0B57D0] px-4 font-semibold text-white hover:bg-[#0947ad] disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              แทรกรูปภาพ
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
