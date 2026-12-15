# Module 2 — Firebase Authentication & Access Control

## Before starting / ก่อนเริ่ม
สำรอง App ด้วย Remix ชื่อ `BU Academic Mail - Backup Module 1 Final` แล้วกลับเข้า App หลัก แนบไฟล์นี้ใน Gemini ของ App หลัก พร้อม Firebase config ที่คัดลอกจาก Firebase Console > Project settings > Your apps > SDK setup and configuration. ไม่ต้องส่ง service account key หรือ OAuth client secret

## Implementation prompt

Modify the existing project. Do not create a new project.

Implement Module 2 only for BU Academic Mail. Inspect the existing project, Blueprint and Module 1 implementation first. Preserve all working routes, Thai UI, responsive layouts, rich text editor, personal workspace for both roles, and existing list selection and compose behavior. Report any conflicts with the Blueprint before making incompatible changes.

### 1. Firebase setup
- Use the modular Firebase JavaScript SDK (`firebase` npm package), with a single initialized app, Auth and Firestore instances.
- Connect only to existing project `bu-academic-mail`, auth domain `bu-academic-mail.firebaseapp.com`, default Firestore database. Use the exact Firebase web configuration supplied by the user. If missing, request it; do not invent values or create another project.
- Use the existing build system's public configuration mechanism (VITE_ variables only if Vite is used). Provide an example configuration without secrets. Firebase web configuration is public client configuration, not an authorization mechanism. Never embed private keys, service account credentials, Gmail tokens or Gemini secrets.
- Spark plan only. No billing, Cloud Functions, Cloud Run, Cloud Storage or paid services. Do not deploy or publish automatically.

### 2. Authentication and authorization
- Implement Google sign-in and sign-out with Firebase Auth. Use GoogleAuthProvider and popup sign-in; handle blocked popups, cancellation, unauthorized-domain and network errors in Thai. If the preview iframe blocks sign-in, explain how to test in a supported top-level preview or approved deployment origin.
- Observe auth state, show loading until authorization is resolved, and prevent protected content from flashing. Display real account name, email and avatar; remove hardcoded identity and mock role switching from the authenticated app.
- Require a verified email ending exactly in `@bu.ac.th` and an active allowlist entry. A Google sign-in alone does not grant application access. Do not rely on the Google hosted-domain hint or client checks as security boundaries.
- Proposed allowlist schema: `allowlist/{email}` where document ID is the exact verified institutional email (use canonical lowercase institutional emails; reject mismatches rather than silently authorizing a different identity). Fields: `email` (string matching ID), `role` (`admin` or `staff`), `active` (boolean), `createdAt`, `updatedAt` (timestamps). Confirm this schema against the existing Blueprint before implementation; report differences and keep code and rules consistent.
- Subscribe to the current user's allowlist entry and revoke UI access immediately on deletion, disablement or permission failure. Clear account-specific state and listeners on sign-out or account switch. Fail closed if authorization cannot be established. No automatic self-registration or default admin role.
- Admin inherits all Staff capabilities, plus user/allowlist and shared-list administration. Neither role receives access to other users' personal data merely by being Admin. Guard direct routes as well as navigation. Future personal records must be scoped by Firebase UID, not display name.

### 3. Admin allowlist management
- Provide Thai UI for listing, adding, editing role and disabling institutional accounts. Validate email, role and active state. Prefer disabling over deleting. Confirm sensitive changes and prevent self-disable/self-demotion in both UI and rules. No public signup. Explain that initial admin provisioning and emergency recovery require an authorized Firebase Console administrator.
- Bootstrap manually in Firestore Console after confirming the schema: collection `allowlist`, document ID `ratkamol.p@bu.ac.th`, fields `email` (string, same email), `role` (string, `admin`), `active` (boolean, true), `createdAt` and `updatedAt` (timestamp). Do not create this entry from unauthenticated client code. The project owner must confirm this initial admin choice.

### 4. Firestore security rules — review before deployment
- Current deployed rules deny all client reads/writes. Keep them deployed until the user reviews and manually publishes the new rules. Do not overwrite any existing rules file without reporting the proposed change. Generate a complete candidate `firestore.rules` and explain the diff; do not deploy it automatically.
- Rules v2 must deny by default. For the proposed schema, require request.auth != null, email_verified == true, and exact institutional email suffix (escaped dot in regex). Use request.auth.token.email as the allowlist document ID. Require stored email to match the ID and active == true, with role in admin/staff. Use get/exists against the allowlist document for protected operations. Do not trust client-supplied roles.
- Allow verified institutional users to get only their own allowlist document even if inactive, so the UI can show access denied; never allow ordinary users to list allowlist entries. Active admins may get/list entries and create/update valid entries for other institutional users. Deny client deletion and self-role/self-active changes. Validate allowed keys, field types, immutable email and createdAt, timestamps and role values; use server timestamps on writes. Deny all unmatched paths. Avoid recursive wildcard grants and broad authenticated-user access.
- Do not grant access to future lists, drafts, templates, history or attachments yet. These remain clearly labeled mock features until their respective modules. Do not write real personal data into mock storage. If existing Blueprint requires other collections in this module, report the discrepancy before expanding access.
- Include emulator/rules tests (or a documented manual Rules Playground test matrix if emulator cannot run) for unauthenticated access, non-BU email, unverified email, missing/inactive allowlist, Staff own entry vs other entries and list, Staff privilege escalation, Admin valid/invalid writes, Admin self-demotion/disable, and denial of all other paths. Never claim tests passed unless actually executed.

### 5. Existing UI and scope
- Preserve the Module 1 editor and Admin personal workspace. Keep mock feature data separate from real auth and allowlist; clearly mark mock lists, drafts, templates and history. No real Gmail sending, Gmail OAuth scopes, attachment uploads or persistence of those features in Module 2.
- No redesign, no new app, no paid service, no changes to existing working functionality except authentication integration. Do not start Module 3.

### 6. Deliverables
- Working code changes, candidate firestore.rules, configuration instructions, list of changed files and limitations.
- Thai step-by-step instructions for manually provisioning the initial admin, reviewing/publishing rules, and adding the exact trusted preview hostname in Firebase Authentication > Settings > Authorized domains. Do not guess the hostname or authorize broad domains. Add Netlify hostname later when known. Authorized domains are not an email allowlist.
- Explain that until rules are published and admin entry exists, access is intentionally denied. Google sign-in may create an Auth user record even for someone denied application access; do not equate Auth user existence with authorization.
- Report any Workspace OAuth policy or preview restrictions; do not bypass them. Real Gmail sender authorization will be tested separately in Module 5.

## How to test / วิธีทดสอบ (หลัง Gemini แก้ไข)
1. ตรวจรายการไฟล์ที่แก้ไขและ candidate rules ก่อน Publish Rules ใน Firebase Console ด้วยตนเอง ตั้งค่า Authorized domains เฉพาะ hostname ที่ใช้จริง และสร้าง initial admin ใน Firestore Console ตาม schema ที่ยืนยันแล้ว
2. Login ด้วยบัญชี Admin ที่ได้รับอนุญาต ตรวจชื่อและอีเมลจริง เมนูส่วนตัวและเมนูบริหาร จากนั้น Logout ตรวจว่าหน้าป้องกันเข้าไม่ได้
3. เพิ่มบัญชี Staff ทดสอบที่ได้รับอนุญาตจริงผ่าน Admin แล้ว Login ด้วยบัญชีนั้น ตรวจว่าใช้พื้นที่ส่วนตัวได้ แต่เข้าเมนู Admin หรือแก้ role ไม่ได้
4. ทดสอบบัญชีที่ไม่มี allowlist, บัญชี inactive และบัญชีนอกโดเมน (หาก Workspace อนุญาตให้ทดสอบ) ต้องเข้าใช้งานไม่ได้ รวมถึงทดสอบเปิด URL หน้าป้องกันโดยตรง
5. ทดสอบปิดสิทธิ์ Staff ขณะเปิด App อยู่ ตรวจว่าถูกตัดสิทธิ์ และตรวจ Rules test matrix ว่าอ่าน/เขียนข้อมูลที่ไม่ได้รับอนุญาตไม่ได้
6. ทดสอบ Editor, สีข้อความ, List ส่วนตัวของ Admin/Staff และเมนูเดิมอีกครั้ง ตรวจว่าไม่มีการส่งเมลจริงหรือบันทึกข้อมูลจำลองลง Firestore แล้วสำรอง Module 2 เมื่อผ่านทั้งหมด

## Exit criteria
Module 2 is complete only after actual authentication, allowlist, role isolation, rules and regression tests pass. Do not proceed to Module 3 until user approval.
