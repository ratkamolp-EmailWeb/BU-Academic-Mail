import React, { useMemo, useRef, useState } from 'react';
import { ChevronDown, Users, X, AlertCircle } from 'lucide-react';
import {
  ListScope,
  MailingList,
  RecipientDisplayMode,
  RecipientToken,
} from '../types/mail';
import { isValidEmail } from '../utils/mailHelpers';

interface RecipientInputProps {
  id: string;
  label: string;
  tokens: RecipientToken[];
  onChange: (tokens: RecipientToken[]) => void;
  allLists: MailingList[];
  placeholder?: string;
}

export function RecipientInput({
  id,
  label,
  tokens,
  onChange,
  allLists,
  placeholder = 'พิมพ์อีเมลแล้วกด Enter หรือเลือกจาก List',
}: RecipientInputProps) {
  const [inputValue, setInputValue] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [listFilter, setListFilter] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedListIds = useMemo(
    () => new Set(tokens.filter((t) => t.type === 'list' && t.listId).map((t) => t.listId)),
    [tokens]
  );

  const availableLists = useMemo(() => {
    const q = listFilter.trim().toLowerCase();
    return allLists.filter((list) => {
      if (!list.active) return false;
      if (!q) return true;
      return (
        list.name.toLowerCase().includes(q) ||
        list.description.toLowerCase().includes(q) ||
        (list.subjectSuffix || '').toLowerCase().includes(q)
      );
    });
  }, [allLists, listFilter]);

  const sharedLists = availableLists.filter((l) => l.scope === ListScope.SHARED);
  const personalLists = availableLists.filter((l) => l.scope === ListScope.PERSONAL);

  const addEmailToken = (raw: string) => {
    const cleaned = raw.trim().replace(/,$/, '');
    if (!cleaned) return;
    const alreadyExists = tokens.some(
      (t) => t.type === 'email' && t.email?.toLowerCase() === cleaned.toLowerCase()
    );
    if (alreadyExists) {
      setInputValue('');
      return;
    }
    const newToken: RecipientToken = {
      id: `tok-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'email',
      email: cleaned,
      label: cleaned,
      isValid: isValidEmail(cleaned),
    };
    onChange([...tokens, newToken]);
    setInputValue('');
  };

  const toggleListToken = (list: MailingList) => {
    if (selectedListIds.has(list.id)) {
      onChange(tokens.filter((t) => !(t.type === 'list' && t.listId === list.id)));
      return;
    }
    const newToken: RecipientToken = {
      id: `tok-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'list',
      listId: list.id,
      label: list.name,
      isValid: true,
    };
    onChange([...tokens, newToken]);
  };

  const removeToken = (tokenId: string) => {
    onChange(tokens.filter((t) => t.id !== tokenId));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addEmailToken(inputValue);
    } else if (e.key === 'Backspace' && !inputValue && tokens.length > 0) {
      onChange(tokens.slice(0, -1));
    }
  };

  return (
    <div className="relative flex flex-col gap-1.5 border-b border-slate-200 py-2.5 sm:flex-row sm:items-start sm:gap-3">
      <label
        htmlFor={id}
        className="w-16 shrink-0 pt-1.5 text-sm font-medium text-slate-600"
      >
        {label}
      </label>

      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
        {tokens.map((token) => {
          if (token.type === 'list') {
            const listObj = allLists.find((l) => l.id === token.listId);
            const isGroup =
              listObj?.recipientDisplayMode === RecipientDisplayMode.GOOGLE_GROUP;
            return (
              <span
                key={token.id}
                className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-[#C2E7FF] bg-[#EDF5FF] px-2.5 py-1 text-xs font-medium text-[#001D35]"
                title={
                  listObj
                    ? isGroup
                      ? `Google Group: ${listObj.googleGroupEmail}`
                      : `ขยายสมาชิก ${listObj.members.length} รายการ`
                    : token.label
                }
              >
                <Users className="h-3.5 w-3.5 shrink-0 text-[#0B57D0]" />
                <span className="truncate">{token.label}</span>
                {listObj && (
                  <span className="shrink-0 text-[11px] font-normal text-slate-600 tabular-nums">
                    {isGroup ? 'Group' : `${listObj.members.length} คน`}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removeToken(token.id)}
                  aria-label={`นำ ${token.label} ออก`}
                  className="ml-0.5 rounded p-0.5 text-slate-500 transition-colors hover:bg-[#C2E7FF] hover:text-slate-900"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            );
          }

          const valid = token.isValid !== false;
          return (
            <span
              key={token.id}
              className={`inline-flex max-w-full items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${
                valid
                  ? 'border-slate-200 bg-slate-50 text-slate-800'
                  : 'border-red-300 bg-red-50 text-red-700'
              }`}
              title={valid ? token.label : 'รูปแบบอีเมลไม่ถูกต้อง'}
            >
              {!valid && <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-600" />}
              <span className="truncate">{token.label}</span>
              <button
                type="button"
                onClick={() => removeToken(token.id)}
                aria-label={`นำ ${token.label} ออก`}
                className="ml-0.5 rounded p-0.5 text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          );
        })}

        <input
          ref={inputRef}
          id={id}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            if (inputValue.trim()) addEmailToken(inputValue);
          }}
          placeholder={tokens.length === 0 ? placeholder : 'เพิ่มอีเมล...'}
          className="min-w-[180px] flex-1 bg-transparent py-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
      </div>

      <div className="relative shrink-0 self-start">
        <button
          type="button"
          onClick={() => setPickerOpen((prev) => !prev)}
          aria-expanded={pickerOpen}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#0B57D0] whitespace-nowrap shrink-0"
        >
          <Users className="h-3.5 w-3.5 text-slate-500" />
          <span>เลือก List</span>
          <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
        </button>

        {pickerOpen && (
          <>
            <div
              className="fixed inset-0 z-20"
              onClick={() => setPickerOpen(false)}
              aria-hidden="true"
            />
            <div className="absolute right-0 z-30 mt-1.5 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
              <div className="border-b border-slate-200 p-2.5">
                <input
                  type="text"
                  value={listFilter}
                  onChange={(e) => setListFilter(e.target.value)}
                  placeholder="ค้นหาชื่อ List หรือรหัส Suffix..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0B57D0] focus:bg-white focus:outline-none"
                  autoFocus
                />
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                {sharedLists.length > 0 && (
                  <div className="py-1.5">
                    <div className="px-3 py-1 text-[11px] font-semibold text-slate-500">
                      List กลาง (สำนักวิชาการ)
                    </div>
                    {sharedLists.map((list) => {
                      const isSelected = selectedListIds.has(list.id);
                      const isGroup =
                        list.recipientDisplayMode === RecipientDisplayMode.GOOGLE_GROUP;
                      return (
                        <button
                          key={list.id}
                          type="button"
                          onClick={() => toggleListToken(list)}
                          className={`flex w-full items-start justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-slate-50 ${
                            isSelected ? 'bg-[#EDF5FF]/70' : ''
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                              <span className="truncate">{list.name}</span>
                              {list.subjectSuffix && (
                                <span className="text-[11px] font-normal text-slate-500">
                                  · [{list.subjectSuffix}]
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-[11px] text-slate-500">
                              {isGroup
                                ? `Google Group · ${list.googleGroupEmail}`
                                : `ขยายสมาชิก · ${list.members.length} รายชื่อ`}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 text-xs font-medium ${
                              isSelected ? 'text-[#0B57D0]' : 'text-slate-400'
                            }`}
                          >
                            {isSelected ? 'เลือกแล้ว' : 'เพิ่ม'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {personalLists.length > 0 && (
                  <div className="py-1.5">
                    <div className="px-3 py-1 text-[11px] font-semibold text-slate-500">
                      List ส่วนตัวของคุณ
                    </div>
                    {personalLists.map((list) => {
                      const isSelected = selectedListIds.has(list.id);
                      return (
                        <button
                          key={list.id}
                          type="button"
                          onClick={() => toggleListToken(list)}
                          className={`flex w-full items-start justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-slate-50 ${
                            isSelected ? 'bg-[#EDF5FF]/70' : ''
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                              <span className="truncate">{list.name}</span>
                              {list.subjectSuffix && (
                                <span className="text-[11px] font-normal text-slate-500">
                                  · [{list.subjectSuffix}]
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-[11px] text-slate-500 tabular-nums">
                              ขยายสมาชิก · {list.members.length} รายชื่อ
                            </p>
                          </div>
                          <span
                            className={`shrink-0 text-xs font-medium ${
                              isSelected ? 'text-[#0B57D0]' : 'text-slate-400'
                            }`}
                          >
                            {isSelected ? 'เลือกแล้ว' : 'เพิ่ม'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {sharedLists.length === 0 && personalLists.length === 0 && (
                  <div className="px-4 py-6 text-center text-xs text-slate-500">
                    ไม่พบ List ที่ตรงกับคำค้นหา
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
