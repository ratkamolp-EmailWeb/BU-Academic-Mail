import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, ShieldAlert, Wrench } from 'lucide-react';
import {
  INITIAL_DRAFTS,
  INITIAL_PERSONAL_LISTS,
  INITIAL_SEND_HISTORY,
  INITIAL_SHARED_LISTS,
  INITIAL_TEMPLATES,
} from './data/mockData';
import {
  ComposeState,
  EmailDraft,
  EmailTemplate,
  MailingList,
  RouteKey,
  UserRole,
} from './types/mail';
import { useAuthAuthorization } from './hooks/useAuthAuthorization';
import { LayoutShell } from './components/LayoutShell';
import { LoginPage } from './pages/LoginPage';
import { AccessDeniedPage } from './pages/AccessDeniedPage';
import { ComposePage } from './pages/ComposePage';
import { ListsPage } from './pages/ListsPage';
import { DraftsPage } from './pages/DraftsPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { HistoryPage } from './pages/HistoryPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { AdminListsPage } from './pages/AdminListsPage';

const EMPTY_COMPOSE_STATE: ComposeState = {
  subject: '',
  bodyHtml: '',
  to: [],
  cc: [],
  bcc: [],
  attachments: [],
  duplicateMode: 'deduplicate',
};

const VALID_ROUTES: RouteKey[] = [
  'compose',
  'lists',
  'drafts',
  'templates',
  'history',
  'admin-users',
  'admin-lists',
];

function getInitialRouteFromHash(): RouteKey {
  const hash = window.location.hash.replace(/^#\/?/, '') as RouteKey;
  return VALID_ROUTES.includes(hash) ? hash : 'compose';
}

export default function App() {
  const { authState, signInWithGoogle, signOutUser, retryAuthorization } =
    useAuthAuthorization();

  const [activeRoute, setActiveRoute] = useState<RouteKey>(getInitialRouteFromHash);
  const [sharedLists, setSharedLists] = useState<MailingList[]>(INITIAL_SHARED_LISTS);
  const [personalLists, setPersonalLists] = useState<MailingList[]>(
    INITIAL_PERSONAL_LISTS
  );
  const [drafts, setDrafts] = useState<EmailDraft[]>(INITIAL_DRAFTS);
  const [templates, setTemplates] = useState<EmailTemplate[]>(INITIAL_TEMPLATES);
  const [historyRecords] = useState(INITIAL_SEND_HISTORY);

  const [composeState, setComposeState] = useState<ComposeState>(EMPTY_COMPOSE_STATE);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const onHashChange = () => {
      setActiveRoute(getInitialRouteFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const authorizedUid =
    authState.status === 'authorized' ? authState.user.uid : null;

  // Reset session-scoped mock workspace state whenever the user signs out or switches accounts
  useEffect(() => {
    setComposeState(EMPTY_COMPOSE_STATE);
    setToastMessage(null);
    setSharedLists(INITIAL_SHARED_LISTS);
    setPersonalLists(INITIAL_PERSONAL_LISTS);
    setDrafts(INITIAL_DRAFTS);
    setTemplates(INITIAL_TEMPLATES);
  }, [authorizedUid]);

  const navigate = useCallback((route: RouteKey) => {
    setActiveRoute(route);
    window.location.hash = `#/${route}`;
  }, []);

  const currentUser = authState.status === 'authorized' ? authState.user : null;

  // Strict ownerUid isolation: both Admin and Staff see only their own personal workspace data
  const userPersonalLists = useMemo(
    () =>
      currentUser
        ? personalLists.filter((l) => l.ownerUid === currentUser.uid)
        : [],
    [personalLists, currentUser]
  );

  const userDrafts = useMemo(
    () => (currentUser ? drafts.filter((d) => d.ownerUid === currentUser.uid) : []),
    [drafts, currentUser]
  );

  const userTemplates = useMemo(
    () =>
      currentUser ? templates.filter((t) => t.ownerUid === currentUser.uid) : [],
    [templates, currentUser]
  );

  const userHistoryRecords = useMemo(
    () =>
      currentUser
        ? historyRecords.filter((h) => h.ownerUid === currentUser.uid)
        : [],
    [historyRecords, currentUser]
  );

  const availableListsForUser = useMemo(
    () => [...sharedLists, ...userPersonalLists],
    [sharedLists, userPersonalLists]
  );

  // Redirect away from admin-only routes if live allowlist role drops to Staff
  useEffect(() => {
    if (
      currentUser &&
      currentUser.role !== UserRole.ADMIN &&
      (activeRoute === 'admin-users' || activeRoute === 'admin-lists')
    ) {
      navigate('compose');
    }
  }, [currentUser, activeRoute, navigate]);

  if (authState.status === 'config_error') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F8FC] px-4 py-10 text-slate-900">
        <div className="w-full max-w-lg rounded-2xl border border-red-200 bg-white p-8 shadow-xs">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Wrench className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-base font-semibold text-slate-900">
                การตั้งค่า Firebase ยังไม่สมบูรณ์
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {authState.message}
              </p>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                กรุณาตรวจสอบตัวแปรสภาพแวดล้อม <span className="font-mono">VITE_FIREBASE_*</span>{' '}
                ให้ตรงกับโปรเจกต์ Firebase ของระบบ
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (authState.status === 'loading') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F8FC] px-4 text-slate-700">
        <Loader2 className="h-8 w-8 animate-spin text-[#0B57D0]" />
        <p className="mt-3 text-sm font-medium text-slate-800">
          กำลังตรวจสอบตัวตนและสิทธิ์การเข้าใช้งาน...
        </p>
        <p className="mt-1 text-xs text-slate-500">
          กรุณารอสักครู่ ระบบกำลังตรวจสอบบัญชี @bu.ac.th ใน Allowlist
        </p>
      </div>
    );
  }

  if (authState.status === 'unauthenticated') {
    return (
      <LoginPage
        onSignIn={signInWithGoogle}
        signingIn={authState.signingIn}
        authError={authState.authError}
      />
    );
  }

  if (authState.status === 'denied') {
    return (
      <AccessDeniedPage
        reason={authState.reason}
        email={authState.email}
        displayName={authState.displayName}
        photoURL={authState.photoURL}
        detail={authState.detail}
        onRetry={retryAuthorization}
        onSignOut={signOutUser}
      />
    );
  }

  const user = authState.user;
  const isAdmin = user.role === UserRole.ADMIN;

  const handleSaveDraft = () => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    if (composeState.draftId) {
      setDrafts((prev) =>
        prev.map((d) =>
          d.id === composeState.draftId && d.ownerUid === user.uid
            ? {
                ...d,
                subject: composeState.subject,
                bodyHtml: composeState.bodyHtml,
                to: composeState.to,
                cc: composeState.cc,
                bcc: composeState.bcc,
                attachments: composeState.attachments,
                updatedAt: now,
              }
            : d
        )
      );
      showToast('อัปเดตฉบับร่างในเซสชันแล้ว (ข้อมูลจำลอง)');
    } else {
      const newDraftId = `draft-${Date.now()}`;
      const created: EmailDraft = {
        id: newDraftId,
        ownerUid: user.uid,
        subject: composeState.subject || '(ฉบับร่างไม่มีหัวข้อ)',
        bodyHtml: composeState.bodyHtml,
        to: composeState.to,
        cc: composeState.cc,
        bcc: composeState.bcc,
        attachments: composeState.attachments,
        updatedAt: now,
      };
      setDrafts((prev) => [created, ...prev]);
      setComposeState((prev) => ({ ...prev, draftId: newDraftId }));
      showToast('บันทึกฉบับร่างในเซสชันแล้ว (ยังไม่บันทึกลงฐานข้อมูล)');
    }
  };

  const handleOpenDraft = (draft: EmailDraft) => {
    if (draft.ownerUid !== user.uid) return;
    setComposeState({
      draftId: draft.id,
      subject: draft.subject,
      bodyHtml: draft.bodyHtml,
      to: draft.to,
      cc: draft.cc,
      bcc: draft.bcc,
      attachments: draft.attachments,
      duplicateMode: 'deduplicate',
    });
    navigate('compose');
    showToast('เปิดฉบับร่างในหน้าเขียนอีเมลแล้ว');
  };

  const handleUseTemplate = (tpl: EmailTemplate) => {
    if (tpl.ownerUid !== user.uid) return;
    setComposeState({
      ...EMPTY_COMPOSE_STATE,
      subject: tpl.subject,
      bodyHtml: tpl.bodyHtml,
    });
    navigate('compose');
    showToast(`โหลดเทมเพลต "${tpl.name}" แล้ว`);
  };

  const handleUseListInCompose = (list: MailingList) => {
    setComposeState((prev) => {
      const alreadyAdded = prev.to.some(
        (t) => t.type === 'list' && t.listId === list.id
      );
      if (alreadyAdded) return prev;
      return {
        ...prev,
        to: [
          ...prev.to,
          {
            id: `tok-${Date.now()}`,
            type: 'list',
            listId: list.id,
            label: list.name,
            isValid: true,
          },
        ],
      };
    });
    navigate('compose');
    showToast(`เพิ่มกลุ่ม "${list.name}" ลงในช่องผู้รับ To แล้ว`);
  };

  const renderAdminRestrictedNotice = () => (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <h1 className="mt-4 text-base font-semibold text-slate-900">
        หน้านี้จำกัดสิทธิ์เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น
      </h1>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600">
        บัญชีปัจจุบันของคุณ ({user.email}) อยู่ในบทบาทบุคลากร (Staff) ตาม Allowlist จึงไม่สามารถเข้าถึงหน้าจัดการผู้ใช้งานหรือจัดการ List กลางได้
      </p>
      <button
        type="button"
        onClick={() => navigate('compose')}
        className="mt-5 h-9 rounded-lg bg-[#0B57D0] px-4 text-xs font-semibold text-white hover:bg-[#0947ad]"
      >
        กลับไปหน้าเขียนอีเมล
      </button>
    </div>
  );

  return (
    <LayoutShell
      activeRoute={activeRoute}
      onNavigate={navigate}
      currentUser={user}
      onSignOut={signOutUser}
      draftCount={userDrafts.length}
      toastMessage={toastMessage}
      onDismissToast={() => setToastMessage(null)}
    >
      {activeRoute === 'compose' && (
        <ComposePage
          currentUser={user}
          composeState={composeState}
          onChangeCompose={setComposeState}
          allLists={availableListsForUser}
          templates={userTemplates}
          onSaveDraft={handleSaveDraft}
          onResetCompose={() => {
            setComposeState(EMPTY_COMPOSE_STATE);
            showToast('ล้างข้อมูลหน้าเขียนอีเมลแล้ว');
          }}
          onShowToast={showToast}
        />
      )}

      {activeRoute === 'lists' && (
        <ListsPage
          currentUser={user}
          sharedLists={sharedLists}
          personalLists={userPersonalLists}
          onCreatePersonalList={(list) =>
            setPersonalLists((prev) => [{ ...list, ownerUid: user.uid }, ...prev])
          }
          onUpdatePersonalList={(updated) =>
            setPersonalLists((prev) =>
              prev.map((l) =>
                l.id === updated.id && l.ownerUid === user.uid ? updated : l
              )
            )
          }
          onDeletePersonalList={(id) =>
            setPersonalLists((prev) =>
              prev.filter((l) => !(l.id === id && l.ownerUid === user.uid))
            )
          }
          onUseListInCompose={handleUseListInCompose}
          onShowToast={showToast}
        />
      )}

      {activeRoute === 'drafts' && (
        <DraftsPage
          drafts={userDrafts}
          onOpenDraft={handleOpenDraft}
          onDeleteDraft={(id) => {
            setDrafts((prev) =>
              prev.filter((d) => !(d.id === id && d.ownerUid === user.uid))
            );
            showToast('ลบฉบับร่างตัวอย่างแล้ว');
          }}
          onGoToCompose={() => {
            setComposeState(EMPTY_COMPOSE_STATE);
            navigate('compose');
          }}
        />
      )}

      {activeRoute === 'templates' && (
        <TemplatesPage
          currentUser={user}
          templates={userTemplates}
          onUseTemplate={handleUseTemplate}
          onCreateTemplate={(tpl) => {
            setTemplates((prev) => [{ ...tpl, ownerUid: user.uid }, ...prev]);
            showToast(`สร้างเทมเพลต "${tpl.name}" แล้ว`);
          }}
          onUpdateTemplate={(updated) => {
            setTemplates((prev) =>
              prev.map((t) =>
                t.id === updated.id && t.ownerUid === user.uid ? updated : t
              )
            );
            showToast(`อัปเดตเทมเพลต "${updated.name}" แล้ว`);
          }}
          onDeleteTemplate={(id) => {
            setTemplates((prev) =>
              prev.filter((t) => !(t.id === id && t.ownerUid === user.uid))
            );
            showToast('ลบเทมเพลตตัวอย่างแล้ว');
          }}
        />
      )}

      {activeRoute === 'history' && (
        <HistoryPage
          historyRecords={userHistoryRecords}
          allLists={availableListsForUser}
        />
      )}

      {activeRoute === 'admin-users' &&
        (isAdmin ? (
          <AdminUsersPage currentUser={user} onShowToast={showToast} />
        ) : (
          renderAdminRestrictedNotice()
        ))}

      {activeRoute === 'admin-lists' &&
        (isAdmin ? (
          <AdminListsPage
            sharedLists={sharedLists}
            onCreateSharedList={(list) =>
              setSharedLists((prev) => [list, ...prev])
            }
            onUpdateSharedList={(updated) =>
              setSharedLists((prev) =>
                prev.map((l) => (l.id === updated.id ? updated : l))
              )
            }
            onDeleteSharedList={(id) =>
              setSharedLists((prev) => prev.filter((l) => l.id !== id))
            }
            onShowToast={showToast}
          />
        ) : (
          renderAdminRestrictedNotice()
        ))}
    </LayoutShell>
  );
}
