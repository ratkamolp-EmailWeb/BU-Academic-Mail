import React, { useState } from 'react';
import {
  FileText,
  History,
  LayoutTemplate,
  LogOut,
  Mail,
  Menu,
  PenSquare,
  Shield,
  Users,
  X,
  ChevronDown,
  FolderCog,
  UserCog,
} from 'lucide-react';
import { AppUser, RouteKey, UserRole } from '../types/mail';

interface LayoutShellProps {
  activeRoute: RouteKey;
  onNavigate: (route: RouteKey) => void;
  currentUser: AppUser;
  onSignOut: () => void;
  draftCount: number;
  children: React.ReactNode;
  toastMessage: string | null;
  onDismissToast: () => void;
}

interface NavItem {
  key: RouteKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function LayoutShell({
  activeRoute,
  onNavigate,
  currentUser,
  onSignOut,
  draftCount,
  children,
  toastMessage,
  onDismissToast,
}: LayoutShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const staffNavItems: NavItem[] = [
    { key: 'compose', label: 'เขียนอีเมล', icon: PenSquare },
    { key: 'lists', label: 'จัดการรายชื่อ', icon: Users },
    { key: 'drafts', label: 'ฉบับร่าง', icon: FileText, badge: draftCount },
    { key: 'templates', label: 'เทมเพลต', icon: LayoutTemplate },
    { key: 'history', label: 'ประวัติการส่ง', icon: History },
  ];

  const adminNavItems: NavItem[] = [
    { key: 'admin-users', label: 'จัดการผู้ใช้งาน', icon: UserCog },
    { key: 'admin-lists', label: 'จัดการ List กลาง', icon: FolderCog },
  ];

  const handleNavClick = (key: RouteKey) => {
    onNavigate(key);
    setMobileMenuOpen(false);
  };

  const userInitial =
    (currentUser.displayName || currentUser.email || 'U').slice(0, 1).toUpperCase();

  const renderAvatar = (sizeClass: string, textClass: string) => {
    if (currentUser.photoURL) {
      return (
        <img
          src={currentUser.photoURL}
          alt={currentUser.displayName}
          referrerPolicy="no-referrer"
          className={`${sizeClass} shrink-0 rounded-full border border-slate-200 object-cover`}
        />
      );
    }
    return (
      <span
        className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-full ${textClass} font-semibold text-white ${
          currentUser.role === UserRole.ADMIN ? 'bg-slate-900' : 'bg-[#0B57D0]'
        }`}
      >
        {userInitial}
      </span>
    );
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between px-3 py-4">
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => handleNavClick('compose')}
          className="flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl bg-[#C2E7FF] px-5 text-sm font-semibold text-[#001D35] shadow-xs transition-colors hover:bg-[#b2ddf9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B57D0] whitespace-nowrap shrink-0"
        >
          <PenSquare className="h-4 w-4 shrink-0" />
          <span>เขียนอีเมลใหม่</span>
        </button>

        <nav aria-label="เมนูหลัก" className="space-y-1">
          {staffNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeRoute === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNavClick(item.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex h-10 w-full items-center justify-between gap-3 rounded-full px-3.5 text-sm transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#D3E3FD] font-semibold text-[#001D35]'
                    : 'font-medium text-slate-700 hover:bg-slate-200/60 hover:text-slate-900'
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#0B57D0]' : 'text-slate-500'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {currentUser.role === UserRole.ADMIN && (
          <div className="border-t border-slate-200/80 pt-4">
            <div className="mb-2 flex items-center gap-1.5 px-3.5 text-xs font-semibold text-slate-500">
              <Shield className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>ผู้ดูแลระบบ (Admin)</span>
            </div>
            <nav aria-label="เมนูผู้ดูแลระบบ" className="space-y-1">
              {adminNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeRoute === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleNavClick(item.key)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex h-10 w-full items-center gap-3 rounded-full px-3.5 text-sm transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#D3E3FD] font-semibold text-[#001D35]'
                        : 'font-medium text-slate-700 hover:bg-slate-200/60 hover:text-slate-900'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#0B57D0]' : 'text-slate-500'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </div>

      <div className="border-t border-slate-200/80 px-3 pt-3 text-xs text-slate-500">
        <p className="font-medium text-slate-700">ยืนยันสิทธิ์จริง (Module 2)</p>
        <p className="mt-0.5 leading-relaxed">
          เชื่อมต่อ Google Auth และ Allowlist จริงแล้ว · รายชื่อ/ฉบับร่าง/ประวัติยังเป็นตัวอย่างชั่วคราว
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F8FC] text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200/80 bg-[#F6F8FC]/95 px-4 backdrop-blur-xs lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="เปิดเมนูนำทาง"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-200/70 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('compose')}
            className="flex min-w-0 items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#0B57D0]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B57D0] text-white">
              <Mail className="h-4 w-4" />
            </span>
            <span className="truncate text-base font-semibold tracking-tight text-slate-900 whitespace-nowrap">
              ระบบส่งอีเมลกลุ่มเป้าหมาย · สำนักวิชาการ
            </span>
          </button>
        </div>

        {/* Authenticated User Profile + Sign Out */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setProfileMenuOpen((prev) => !prev)}
            aria-expanded={profileMenuOpen}
            className="flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-left transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-[#0B57D0]"
          >
            {renderAvatar('h-7 w-7', 'text-xs')}
            <span className="hidden min-w-0 sm:block">
              <span className="block max-w-[190px] truncate text-xs font-semibold text-slate-900">
                {currentUser.displayName} ·{' '}
                {currentUser.role === UserRole.ADMIN ? 'Admin' : 'Staff'}
              </span>
              <span className="block max-w-[190px] truncate text-[11px] text-slate-500">
                {currentUser.email}
              </span>
            </span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          </button>

          {profileMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setProfileMenuOpen(false)}
                aria-hidden="true"
              />
              <div className="absolute right-0 z-30 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                  {renderAvatar('h-10 w-10', 'text-sm')}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {currentUser.displayName}
                    </p>
                    <p className="truncate font-mono text-xs text-slate-500">
                      {currentUser.email}
                    </p>
                  </div>
                </div>
                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">หน่วยงาน</span>
                    <span className="font-medium text-slate-900">
                      {currentUser.department}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">บทบาทตาม Allowlist</span>
                    <span className="font-semibold text-slate-900">
                      {currentUser.role === UserRole.ADMIN
                        ? 'ผู้ดูแลระบบ (Admin)'
                        : 'บุคลากร (Staff)'}
                    </span>
                  </div>
                </div>

                <div className="mt-3 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onSignOut();
                    }}
                    className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-red-50 hover:border-red-200 hover:text-red-700"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>ออกจากระบบ</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[#F6F8FC] shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
              <span className="text-sm font-semibold text-slate-900">เมนูระบบส่งอีเมล</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="ปิดเมนู"
                className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-200/70"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{renderSidebarContent()}</div>
          </aside>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-4 px-3 py-4 sm:px-4 lg:px-6">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-18">{renderSidebarContent()}</div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="min-h-[calc(100vh-6rem)] rounded-2xl border border-slate-200/80 bg-white shadow-xs">
            {children}
          </div>
        </main>
      </div>

      {/* Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 flex max-w-sm items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-lg"
        >
          <span className="flex-1">{toastMessage}</span>
          <button
            type="button"
            onClick={onDismissToast}
            aria-label="ปิดการแจ้งเตือน"
            className="rounded p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
