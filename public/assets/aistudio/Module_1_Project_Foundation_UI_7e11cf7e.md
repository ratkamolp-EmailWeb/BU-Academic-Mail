# Module 1 --- Project Foundation & UI

**ใช้ใน Google AI Studio → Build → New App**

## OBJECTIVE

Build the initial React application foundation and responsive Thai user
interface for an internal academic email distribution web app.

## PROJECT CONTEXT

This application is for academic staff. It will eventually support: -
Admin-managed shared mailing lists. - Staff-owned personal mailing
lists. - Gmail-like email composition. - To, CC, and BCC recipient
selection. - Rich text email editing. - Email drafts and templates. -
Email sending history and search.

For this module, build the application shell and UI only. Use clearly
identified mock data.

## SCOPE

### 1. Technology

-   Use React.
-   Use TypeScript if supported by the project setup.
-   Use a clean, maintainable component structure.
-   Use responsive CSS and a Thai-compatible font.
-   Keep the project compatible with GitHub and Netlify deployment.
-   Do not add paid services or services requiring billing.

### 2. Main Application Layout

Create a clean, minimalist interface inspired by modern Gmail.

Include: - A left sidebar navigation. - A top header with application
title and mock user profile. - A main content area. - Responsive
navigation for mobile devices. - Clear Thai labels and readable
typography.

### 3. Navigation Pages

Create these page routes or equivalent navigation views:

1.  Compose --- เขียนอีเมล
2.  Lists --- จัดการรายชื่อ
3.  Drafts --- ฉบับร่าง
4.  Templates --- เทมเพลต
5.  History --- ประวัติการส่ง
6.  Admin Users --- จัดการผู้ใช้งาน
7.  Admin Lists --- จัดการ List กลาง

Admin pages should be clearly marked as restricted mock views. Do not
implement actual authorization in this module.

### 4. Compose Page

Create the initial Gmail-like compose interface containing: - From -
To - CC - BCC - Subject - Email body editor area - Common attachment
area - Per-list attachment area - Save Draft button - Preview button -
Send button

Recipient fields should visually support recipient chips and selected
list names. Use mock data only.

Do not implement actual email sending.

### 5. Lists Page

Display two clearly separated sections: - Shared Lists --- Lists managed
by Admin and available to all staff. - Personal Lists --- Lists managed
by the current staff user.

Show mock examples such as BU-list, AC, BA, and personal lists.

Include basic visual controls for creating, editing, and viewing lists.
These controls may be non-persistent UI demonstrations only.

### 6. Drafts and Templates Pages

Create simple list views with: - Name or subject - Last updated date -
Basic action controls - Empty state when there is no data

### 7. History Page

Create a history search interface with: - Subject keyword - Start date -
End date - Partial email body keyword - Recipient List - Recipient
email - Sending status

Display a mock history table or responsive list. Clearly identify all
records as sample data.

### 8. Admin Pages

Create simple layouts for: - Managing allowed users and roles. -
Managing shared mailing lists.

Do not implement actual admin permissions or database operations.

## DESIGN REQUIREMENTS

-   Thai language UI.
-   Minimalist, familiar, Gmail-inspired design.
-   Mobile-first responsive layout.
-   Avoid excessive cards, nested panels, and unnecessary decoration.
-   Use consistent spacing, typography, buttons, and form fields.
-   Provide visible hover, focus, active, disabled, and empty states
    where appropriate.
-   Keep accessibility and keyboard navigation in mind.

## DATA AND SECURITY

-   Use mock data only.
-   Do not connect Firebase Authentication.
-   Do not connect Firestore.
-   Do not connect Gmail API.
-   Do not connect Google Apps Script.
-   Do not create or modify Firestore Security Rules.
-   Do not include API keys, credentials, or secrets.
-   Do not implement actual sending, importing, uploading, or persistent
    saving.

## PRESERVE

-   Keep the project structure simple and easy to extend.
-   Separate reusable components from page components.
-   Avoid unnecessary dependencies.
-   Do not introduce a backend.
-   Do not add features outside this module.

## OUT OF SCOPE

-   Real authentication and authorization.
-   Firestore database.
-   Gmail integration.
-   Google Groups integration.
-   Actual email sending.
-   Actual file upload and storage.
-   Persistent drafts and templates.
-   Real history search.

## DEFINITION OF DONE

-   The React application starts successfully.
-   All navigation items open the correct UI views.
-   The compose screen displays all required recipient and email fields.
-   Shared and personal lists are visually separated.
-   The history page displays all planned search filters.
-   Admin pages have clear UI layouts.
-   The application works on desktop and mobile screen sizes.
-   No real backend or email integration is introduced.

------------------------------------------------------------------------

## วิธีทดสอบ Module 1

หลัง Google AI Studio สร้างโปรเจกต์แล้ว ให้ตรวจตามนี้:

1.  เปิด Preview แล้วดูว่าหน้าแรกแสดงผลได้
2.  ทดลองคลิกเมนู เขียนอีเมล, รายชื่อ, ฉบับร่าง และประวัติการส่ง
3.  ตรวจว่าหน้าเขียนอีเมลมี To, CC, BCC และ Subject ครบ
4.  ตรวจว่าหน้า List แยก List กลางกับ List ส่วนตัว
5.  เปิดบนหน้าจอมือถือหรือปรับขนาดหน้าจอให้แคบลง
6.  หากพบปัญหา ให้ส่งภาพหน้าจอหรือข้อความ Error มาเพื่อตรวจสอบ

**หมายเหตุ:** Module 1 ใช้ข้อมูลตัวอย่างเท่านั้น ยังไม่มีการเชื่อมต่อ Firebase, Gmail
หรือระบบส่งอีเมล และยังไม่ถือว่าผ่านการทดสอบจนกว่าผู้ใช้จะทดลองจริง
