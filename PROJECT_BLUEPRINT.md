# PROJECT_BLUEPRINT.md

## ระบบส่งอีเมลกลุ่มเป้าหมาย สำนักวิชาการ

-   สถานะเอกสาร: Blueprint V1.1 --- อัปเดตข้อกำหนดสถาปัตยกรรม BU Private AI API สำหรับฟีเจอร์ AI ในอนาคต
-   วันที่จัดทำ: 15 ธันวาคม 2026
-   แพลตฟอร์มสร้างแอป: Google AI Studio Build Mode
-   ภาษา UI: ภาษาไทย
-   แนวทาง: MVP, พัฒนาเป็น Module, ทดสอบทีละส่วน

------------------------------------------------------------------------

## 1. เป้าหมายและขอบเขต MVP

สร้าง WebApp
สำหรับบุคลากรสำนักวิชาการเพื่อเขียนและส่งอีเมลไปยังกลุ่มเป้าหมายหลายกลุ่มในครั้งเดียว
โดยเลือกผู้รับจาก List กลางหรือ List ส่วนตัว สามารถแก้ไข To/CC/BCC, เขียนเนื้อหาแบบ
rich text, กำหนด Subject ตาม List, แนบไฟล์, บันทึก Draft/Template
และค้นหาประวัติการส่งของตนเองได้

หลักการออกแบบ: - UI เรียบง่าย คล้าย Gmail ปัจจุบัน ใช้ภาษาไทย
และรองรับมือถือเป็นหลัก - ลดจำนวนเมนูและขั้นตอน ไม่ใช้หน้าจอซับซ้อนเกินจำเป็น -
ไม่สร้างฟังก์ชันที่ไม่ได้อยู่ในขอบเขตโดยไม่ได้รับอนุมัติ - ทำงานทีละ Module และทดสอบก่อนเริ่ม
Module ถัดไป - ไม่ถือว่าฟังก์ชันใดใช้งานได้จนกว่าผู้ใช้จะทดสอบจริง

### MVP (Must Have)

1.  Google Sign-In และตรวจสอบ Allowlist สำหรับบัญชี `@bu.ac.th`
2.  บทบาท Admin และ Staff
3.  List กลางที่ Admin จัดการและ Staff ทุกคนเลือกใช้ได้
4.  List ส่วนตัวที่ Staff แต่ละคนจัดการได้เอง
5.  จัดการสมาชิก List และนำเข้ารายชื่อ CSV/Excel
6.  เขียนอีเมลและเลือกผู้รับ To/CC/BCC จาก List หรือพิมพ์อีเมลเอง
7.  กำหนดรูปแบบผู้รับของแต่ละ List: แสดงสมาชิกทุกอีเมล หรือใช้ Google Group
    จริงเพื่อแสดงเป็นชิปชื่อกลุ่ม
8.  Subject ส่วนกลางพร้อม suffix เฉพาะแต่ละ List
9.  แนบไฟล์แบบ Common Attachment หรือ Per-list Attachment
10. ตรวจอีเมลซ้ำและให้ผู้ใช้ตัดสินใจ
11. ส่งจากบัญชี Google ของผู้ใช้ที่ Login
    (เป็นข้อกำหนดสำคัญที่ต้องพิสูจน์ทางเทคนิคก่อนเปิดใช้จริง)
12. บันทึกประวัติการส่งแยกตามผู้ใช้
13. Draft และ Template ที่คงอยู่หลัง Logout
14. ค้นหาประวัติด้วย Subject, วันที่, ข้อความบางส่วนในเนื้อหา, List, ผู้รับ และสถานะ

### Should Have

-   Preview อีเมลก่อนส่ง
-   ค้นหาและกรอง List/Contacts
-   แสดงผลส่งสำเร็จ/ล้มเหลวแยกตามกลุ่มและผู้รับ
-   หน้าสรุปจำนวนผู้รับและไฟล์แนบก่อนยืนยันส่ง

### Could Have

-   สรุปสถิติการส่งอย่างง่าย
-   การค้นหาประวัติที่สะดวกขึ้นด้วยดัชนีคำค้นภายในระบบ

### Later (Future AI & Analytics)

-   AI ช่วยร่างอีเมล (**ต้องใช้ BU Private AI API เท่านั้น** ตามข้อกำหนดหัวข้อ 7.4)
-   รายงานขั้นสูงและ analytics
-   ระบบติดตามการเปิดอ่าน/คลิกลิงก์ (ไม่รวมใน MVP)

------------------------------------------------------------------------

## 2. ผู้ใช้และสิทธิ์

### Admin

-   จัดการ Allowlist และบทบาทผู้ใช้
-   สร้าง แก้ไข และลบ List กลาง
-   จัดการสมาชิกของ List กลาง
-   ตั้งค่าของ List กลาง รวมถึงรูปแบบการแสดงผู้รับและข้อมูล Google Group ที่เกี่ยวข้อง
-   ไม่จำเป็นต้องเห็นเนื้อหาอีเมลส่วนตัวหรือ Draft ของ Staff

### Staff

-   เข้าใช้ได้เมื่อบัญชีผ่าน Allowlist
-   เลือกใช้ List กลางที่ Admin เตรียมไว้ได้ แต่แก้ไขหรือลบ List กลางไม่ได้
-   สร้าง แก้ไข และลบ List ส่วนตัวของตนเอง
-   จัดการสมาชิกใน List ส่วนตัว
-   เลือก List กลางและ List ส่วนตัวร่วมกันในการส่ง
-   สร้าง Draft/Template และดูประวัติของตนเองเท่านั้น

### ขอบเขตข้อมูล

-   ข้อมูลส่วนตัว เช่น List ส่วนตัว, Draft, Template และประวัติการส่ง ต้องผูกกับ
    `ownerUid`
-   ข้อมูล List กลางต้องแยกจากข้อมูลส่วนตัวและมีสิทธิ์แก้ไขเฉพาะ Admin
-   Admin จัดการ Allowlist/roles ได้
    แต่ไม่ควรได้รับสิทธิ์อ่านเนื้อหาอีเมลส่วนตัวโดยอัตโนมัติ

------------------------------------------------------------------------

## 3. Security Level

**Level 2 --- Team/Internal**

-   จำกัดผู้ใช้ด้วย Allowlist
-   ใช้บทบาท Admin/Staff
-   ตรวจสิทธิ์ทั้งฝั่ง UI และ Firestore Security Rules
-   Firestore Rules เป็นตัวบังคับสิทธิ์จริง ไม่พึ่งการซ่อนปุ่มใน UI
-   ห้ามใส่ Secret/API keys/credentials ใน Frontend, Firestore, GitHub หรือ client-side environment variables (`VITE_*`)
-   Firebase Web Config ไม่ถือเป็น Secret แต่ต้องใช้ Rules ที่ถูกต้อง
-   สำหรับการเชื่อมต่อ BU Private AI API ในอนาคต ต้องเก็บ API Key ใน Google Apps Script Script Properties (`BU_API_KEY`) และส่งคำขอผ่าน Backend ที่ตรวจยืนยันตัวตน Firebase และสิทธิ์ Allowlist ก่อนเสมอ

**หมายเหตุสถานะ `firestore.rules`:**
-   ใน Module 2 ได้สร้าง Candidate `firestore.rules` สำหรับ `allowlist/{email}` เท่านั้น โดยคงกฎปฏิเสธคอลเล็กชันอื่นทั้งหมดไว้จนกว่าจะถึง Module 3–6 และต้องให้ผู้ใช้ตรวจสอบ/Publish เองผ่าน Firebase Console (ไม่มีการปรับแก้ Rules สำหรับฟีเจอร์ AI ในขั้นตอนนี้)

------------------------------------------------------------------------

## 4. Workflow หลัก

1.  ผู้ใช้ Login ด้วย Google
2.  ระบบตรวจอีเมลและ Allowlist พร้อมบทบาท
3.  ผู้ใช้เปิดหน้าเขียนอีเมล
4.  กรอก From (บัญชีที่ Login), To, CC, BCC
5.  เลือก List กลาง/ส่วนตัว หรือพิมพ์อีเมลโดยตรง
6.  ระบบนำรูปแบบการแสดงผู้รับและ Subject suffix ของแต่ละ List มาใช้
7.  เขียนเนื้อหา เลือก Template หรือบันทึก Draft
8.  เพิ่ม Common Attachment หรือกำหนด Per-list Attachment
9.  ระบบตรวจรูปแบบอีเมล รายการซ้ำ และข้อจำกัดไฟล์
10. แสดงหน้าตรวจสอบก่อนส่ง
11. ผู้ใช้ยืนยันส่ง
12. ระบบแสดงผลการส่งและบันทึกประวัติ

สถานะการส่งที่ควรรองรับ: - Draft - Preparing - Sending - Sent - Partial
failure - Failed

สถานะ "Sent" หมายถึงบริการส่งอีเมลตอบรับคำขอส่งสำเร็จ ไม่ได้ยืนยันว่าอีเมลถึง Inbox
หรือผู้รับเปิดอ่านแล้ว

------------------------------------------------------------------------

## 5. กฎธุรกิจสำคัญ

### 5.1 List และรูปแบบผู้รับ

แต่ละ List มี `recipientDisplayMode`: - `expand_members`:
ขยายเป็นอีเมลสมาชิกทุกคน - `google_group`: ใช้ที่อยู่อีเมล Google Group
จริงและแสดงเป็นชิปชื่อกลุ่มใน UI

ข้อจำกัด: การแสดงชิปชื่อ List ในหน้าเว็บเป็นเพียงการแสดงผล
หากต้องการให้การส่งจริงส่งถึงสมาชิกผ่านชื่อกลุ่ม ต้องมี Google Group
จริงที่รับอีเมลและกระจายต่อให้สมาชิก
รวมถึงต้องตรวจสอบสิทธิ์การส่ง/การรับจากผู้ส่งภายนอกหรือภายในตามนโยบาย Workspace
ห้ามถือว่า List ใน Firestore เป็น Google Group

### 5.2 To / CC / BCC

-   ทุกช่องรองรับการเลือก List และพิมพ์อีเมลเพิ่ม
-   List ที่เลือกในแต่ละช่องต้องคงตำแหน่ง To/CC/BCC ตามที่ผู้ใช้เลือก
-   ผู้รับแบบ expand_members ใน To จะแสดงสมาชิกทุกคนเป็นผู้รับ To ตามที่ผู้ใช้ต้องการ
-   CC แสดงผู้รับ CC ตามปกติ
-   BCC ซ่อนผู้รับ BCC จากผู้รับรายอื่นตามพฤติกรรมอีเมลมาตรฐาน
-   ป้องกันการส่งซ้ำข้ามช่องและข้าม List ด้วยการแจ้งเตือนและให้ผู้ใช้เลือก
    ไม่ตัดสินใจแทนเอง

### 5.3 Duplicate handling

เมื่อพบอีเมลเดียวกันในหลาย List หรือหลายช่อง: -
แจ้งรายการซ้ำและแสดงแหล่งที่มาที่เกี่ยวข้อง - ให้ผู้ใช้เลือกว่าจะส่งครั้งเดียว
หรือคงการส่งแยกตาม List ตามความจำเป็น - ต้องชัดเจนว่าการส่งแยกตาม List
อาจทำให้ผู้รับได้รับหลายฉบับ

### 5.4 Subject

-   ผู้ใช้กำหนด Subject ส่วนกลาง
-   แต่ละ List สามารถกำหนด suffix เช่น `AC`, `BA`
-   เมื่อส่งแยกตาม List ให้สร้าง Subject ของแต่ละฉบับตามกฎ suffix
-   หากส่งถึงหลาย List ที่ต้องใช้ Subject ต่างกัน ให้ระบบแยกงานส่งตาม List เพื่อรักษา
    Subject ที่ถูกต้อง

### 5.5 Attachments

-   Common: ไฟล์เดียวกันแนบให้ทุก List ที่เลือก
-   Per-list: ไฟล์แนบต่างกันตาม List
-   ไฟล์แนบเป็นข้อมูลชั่วคราวสำหรับการส่ง ไม่เก็บ Base64 ใน Firestore
-   เก็บ metadata ที่จำเป็น เช่น ชื่อไฟล์ MIME type ขนาด และ List ที่เกี่ยวข้อง
-   ต้องกำหนดและทดสอบขนาดไฟล์รวม/จำนวนไฟล์ตามข้อจำกัดของช่องทางส่งจริงก่อนเปิดใช้

### 5.6 Draft และ Template

-   ผูกกับ `ownerUid`
-   คงอยู่หลัง Logout
-   ผู้ใช้แก้ไข/ลบของตนเองได้
-   ไม่แชร์ข้ามผู้ใช้ใน MVP

### 5.7 Search ประวัติ

-   ค้นหาด้วย Subject, วันที่เริ่มต้น/สิ้นสุด, คำบางส่วนใน Body, List, recipient
    email และ status
-   ข้อมูลประวัติแยกตาม `ownerUid`
-   Firestore ไม่ใช่ Full-text Search Engine;
    ต้องออกแบบวิธีค้นหาที่เหมาะกับปริมาณข้อมูลและ Spark plan
    โดยเริ่มจากการดึงเฉพาะประวัติของผู้ใช้ตามช่วงวันที่/ตัวกรอง
    แล้วกรองคำบางส่วนในแอปอย่างจำกัด หรือใช้ดัชนีคำค้นที่ออกแบบไว้
-   ห้ามอ่านประวัติทั้งระบบหรือทุกผู้ใช้เพื่อค้นหา
-   ต้องกำหนดเพดานช่วงวันที่/จำนวนรายการต่อหน้าและทดสอบค่าใช้จ่ายการอ่าน

------------------------------------------------------------------------

## 6. Data Model เบื้องต้น (Firestore)

Collections ที่เสนอ:

### `users/{uid}`

-   `email`
-   `displayName`
-   `role` (`admin` \| `staff`)
-   `active`
-   `createdAt`
-   `updatedAt`

### `allowlist/{email}` (ใช้งานใน Module 2)

-   `email`
-   `role` (`admin` \| `staff`)
-   `active` (`boolean`)
-   `createdAt` (`timestamp`)
-   `updatedAt` (`timestamp`)

*(หมายเหตุ: ใน Module 2 ยังไม่เปิดสิทธิ์เข้าถึง `users`, `lists`, `drafts`, `templates`, `sendHistory` และ `systemSettings` ใน `firestore.rules`)*

### `lists/{listId}`

-   `name`
-   `scope` (`shared` \| `personal`)
-   `ownerUid` (จำเป็นสำหรับ personal)
-   `description`
-   `recipientDisplayMode` (`expand_members` \| `google_group`)
-   `googleGroupEmail` (ใช้เมื่อเป็น Google Group จริง)
-   `subjectSuffix`
-   `active`
-   `createdAt`
-   `updatedAt`
-   `createdBy`

### `lists/{listId}/contacts/{contactId}` หรือ collection แบบ top-level ตาม query/rules ที่ตรวจสอบแล้ว

-   `email`
-   `displayName`
-   `createdAt`
-   `updatedAt`
-   `createdBy`

### `drafts/{draftId}`

-   `ownerUid`
-   `subject`
-   `bodyHtml` หรือรูปแบบเนื้อหาที่ Editor เลือกใช้
-   `to`
-   `cc`
-   `bcc`
-   `selectedListIds`
-   `attachmentMetadata`
-   `updatedAt`
-   `createdAt`

### `templates/{templateId}`

-   `ownerUid`
-   `name`
-   `subject`
-   `bodyHtml`
-   `createdAt`
-   `updatedAt`

### `sendHistory/{historyId}`

-   `ownerUid`
-   `subject`
-   `bodyTextSearch` (ข้อความที่ใช้ค้นหา; จำกัดขนาดและหลีกเลี่ยงเก็บข้อมูลเกินจำเป็น)
-   `bodyHtml` (เก็บเฉพาะเมื่อจำเป็นและผู้ใช้ยอมรับ)
-   `to`
-   `cc`
-   `bcc`
-   `listIds`
-   `recipientCount`
-   `attachmentMetadata`
-   `status`
-   `sentAt`
-   `errorSummary`
-   `providerMessageId` (ถ้ามี)

### `systemSettings/{settingId}`

-   เก็บเฉพาะการตั้งค่าระบบที่จำเป็นและไม่ใช่ Secret

หมายเหตุ: โครงสร้างนี้เป็นแบบร่าง ต้องตรวจความเข้ากันได้กับ Firestore Rules
ก่อนนำไป implement ในแต่ละ Module และต้องออกแบบ index สำหรับ query จริง

------------------------------------------------------------------------

## 7. Authentication, Email Sending และ BU Private AI API Integration

### 7.1 Authentication

-   Firebase Authentication ด้วย Google Sign-In
-   ตรวจ `@bu.ac.th` (`emailVerified === true`) และ Allowlist
-   กำหนดบทบาทจากข้อมูลที่เชื่อถือได้ ไม่รับ role จาก client โดยตรง
-   ปฏิเสธผู้ใช้ที่ไม่อยู่ใน Allowlist หรือถูกปิดใช้งาน

### 7.2 การส่ง Gmail ในนามผู้ใช้

เป็นข้อกำหนดสำคัญ: อีเมลต้องส่งจากบัญชี Google ของผู้ใช้ที่ Login ไม่ใช่บัญชีกลาง

ยังไม่ถือว่าสถาปัตยกรรมการส่งได้รับการยืนยัน: - ต้องทำ technical spike ตรวจ OAuth
consent, Gmail send scope, Google Workspace policy, token handling,
การเพิกถอนสิทธิ์ และโควตา - Apps Script Web App แบบ Execute as owner
จะส่งภายใต้บัญชีเจ้าของสคริปต์ จึงไม่ตรงข้อกำหนดนี้ - แนวทาง Execute as user หรือ
per-user OAuth/Gmail API ต้องพิสูจน์การทำงานจริงและความเข้ากันได้กับ Firebase ID
token/การตรวจสิทธิ์ก่อนเลือก - ห้ามวาง Gmail access token, refresh token, API
secret หรือ credential ใน Firestore หรือ Frontend ที่อ่านได้ - หากต้องใช้ Apps
Script เป็น backend ต้อง validate input, ตรวจตัวตน/สิทธิ์, จำกัดปริมาณ และเก็บ
Secret ใน Script Properties ตามความเหมาะสม - ตรวจ Gmail/Apps Script
quotas และนโยบาย Google Workspace ก่อนเปิดใช้งาน -
หากทำตามข้อกำหนดไม่ได้ภายใต้แนวทางฟรี ต้องหยุดและเสนอทางเลือกให้ผู้ใช้ตัดสินใจ
ห้ามเปลี่ยนไปใช้บัญชีกลางเอง

### 7.3 Google Groups

-   List ที่ใช้ `google_group` ต้องระบุอีเมล Google Group จริง
-   ต้องทดสอบว่าผู้ใช้แต่ละคนมีสิทธิ์ส่งไปยัง Group นั้น
-   ชิปชื่อ List ใน UI ต้องสอดคล้องกับที่อยู่อีเมลกลุ่มจริง

### 7.4 BU Private AI API (ข้อกำหนดสถาปัตยกรรมสำหรับฟีเจอร์ AI ในอนาคต)

ฟีเจอร์ AI ทั้งหมดที่จะพัฒนาในอนาคตภายในแอปพลิเคชันนี้ (เช่น ระบบช่วยร่างหรือสรุปข้อความอีเมล) **ต้องใช้ BU API (ระบบ AI แบบปิดของมหาวิทยาลัยกรุงเทพ) เท่านั้น** ห้ามใช้ Google Gemini API, Public OpenAI API หรือผู้ให้บริการ AI ภายนอกอื่นใด

#### ข้อมูลจำเพาะการเชื่อมต่อ (API Configuration)
-   **ผู้ให้บริการ:** มหาวิทยาลัยกรุงเทพ (Bangkok University — BU API)
-   **ประเภทระบบ:** Private / Closed-system API (OpenAI Chat Completions compatible)
-   **Base URL:** `https://model.bu.ac.th/v1`
-   **Endpoint:** `https://model.bu.ac.th/v1/chat/completions`
-   **HTTP Method:** `POST`
-   **การยืนยันตัวตน:** `Authorization: Bearer <BU_API_KEY>`
-   **Model ที่กำหนด:** `bu-nai/gemma-4-31b-it`
-   **รูปแบบ Request / Response:** OpenAI-compatible Chat Completions JSON (`messages`, `choices[0].message.content`)

#### ข้อกำหนดด้านความปลอดภัยและสถาปัตยกรรมสำหรับ BU API
1.  **การจัดเก็บ Secret อย่างปลอดภัย:** ห้าม Hardcode ค่า API Key จริงในโค้ด Frontend, ห้ามส่ง API Key ให้เบราว์เซอร์, ห้ามเก็บใน Firestore, GitHub หรือตัวแปร `VITE_*` โดยเด็ดขาด ให้จัดเก็บคีย์ภายใต้ชื่อ **`BU_API_KEY`** ใน **Google Apps Script Script Properties** (และกำหนดชื่อตัวแปร `BU_API_KEY` แบบ server-side ใน `.env.example` สำหรับกรอกผ่านแผง **Secrets** ของ AI Studio UI โดยไม่ใส่ prefix `VITE_`)
2.  **ส่งคำขอผ่าน Backend ที่ปลอดภัยเท่านั้น:** คำขอ AI ทั้งหมดจาก Frontend ต้องส่งผ่าน Backend Proxy (เช่น Google Apps Script Backend ที่ไม่เพิ่มค่าใช้จ่ายหรือ Firebase Blaze Plan) ห้ามเรียก `https://model.bu.ac.th/v1` จากฝั่งเบราว์เซอร์โดยตรงพร้อม Key
3.  **ตรวจยืนยันตัวตนและสิทธิ์ก่อนประมวลผล:** Backend ต้องตรวจสอบ Firebase Authentication ID Token (`emailVerified` และโดเมน `@bu.ac.th`) ร่วมกับสิทธิ์ใน Firestore `allowlist` (`active == true`) ก่อนประมวลผลคำขอ AI ทุกครั้ง
4.  **การควบคุมคำขอและเสถียรภาพ:** ต้องมีการตรวจสอบความถูกต้องของ Input (Request Validation), จำกัดอัตราการใช้งาน (Rate Limiting), กำหนด Timeout (Timeout Handling) และการจัดการข้อผิดพลาด (Error Handling) อย่างรัดกุม
5.  **ข้อความแจ้งเตือนและนโยบายไม่ Fallback:** ข้อความแจ้งเตือนข้อผิดพลาดที่แสดงต่อผู้ใช้ต้องเป็น**ภาษาไทย**ที่ชัดเจน และ**ห้ามเปลี่ยนไปใช้ผู้ให้บริการ AI ภายนอกโดยอัตโนมัติ (No External AI Fallback)** หาก BU API ไม่พร้อมใช้งาน

------------------------------------------------------------------------

## 8. Files และ Cost Constraints

-   ใช้ Firebase Spark plan เป็นค่าเริ่มต้น
-   ห้ามใช้ Cloud Functions, Cloud Run, Cloud Storage หรือบริการที่ต้องเปิด
    Billing เว้นแต่ผู้ใช้อนุมัติ (รวมถึงฟีเจอร์ BU API ในอนาคต ต้องไม่บังคับใช้โครงสร้างพื้นฐานแบบมีค่าใช้จ่ายหรือ Blaze Plan)
-   Frontend: React
-   Hosting: Netlify ผ่าน GitHub ตามความต้องการผู้ใช้
-   Database/Auth: Firestore และ Firebase Authentication
-   ไม่ใช้ Base64 เก็บไฟล์แนบใน Firestore
-   รายชื่อ CSV/Excel: parse และนำเข้ารายชื่อใน Firestore
-   ไฟล์แนบอีเมล: ประมวลผลชั่วคราวและไม่เก็บถาวรโดยไม่จำเป็น
-   ตรวจข้อจำกัดขนาดไฟล์และ payload ก่อนกำหนด UI
-   Firestore location ต้องยืนยันก่อนสร้างฐานข้อมูลจริง เพราะเปลี่ยนภายหลังไม่ได้

------------------------------------------------------------------------

## 9. UI / Routes

โครงสร้างหน้าหลักที่เสนอ: 1. `/login` --- เข้าสู่ระบบ 2. `/compose` --- เขียนอีเมล
3. `/lists` --- จัดการ List และ Contacts 4. `/drafts` --- Draft 5.
`/templates` --- Template 6. `/history` --- ประวัติและค้นหา 7.
`/admin/users` --- จัดการ Allowlist/บทบาท (Admin เท่านั้น) 8. `/admin/lists`
--- จัดการ List กลาง (Admin เท่านั้น)

Navigation ต้องเรียบง่ายและปรับตามสิทธิ์ผู้ใช้

------------------------------------------------------------------------

## 10. Deployment

-   Source control: GitHub
-   Hosting: Netlify
-   Firebase: Authentication + Firestore บน Spark plan
-   ตั้งค่า environment variables สำหรับ config ที่ไม่ใช่ Secret ฝั่ง client
-   ห้าม commit secrets หรือ credentials ลง GitHub
-   เก็บ Secret เช่น `BU_API_KEY` ใน Google Apps Script Script Properties เท่านั้น
-   ทดสอบ redirect URLs, authorized domains, environment variables และ
    production rules ก่อนเปิดใช้
-   ห้ามเปลี่ยน Hosting เป็น Firebase Hosting โดยไม่ขออนุมัติ เพราะผู้ใช้ระบุ
    Netlify

------------------------------------------------------------------------

## 11. Decisions Log

| หัวข้อ | ข้อสรุป |
| :--- | :--- |
| กลุ่มผู้ใช้ | บุคลากรสำนักวิชาการ |
| Login | Google Sign-In, `@bu.ac.th` และ Allowlist |
| Security | Level 2 |
| Roles | Admin / Staff |
| Lists | List กลางของ Admin + List ส่วนตัวของ Staff |
| Staff ใช้ List กลาง | ได้ แต่แก้ไขไม่ได้ |
| ผู้รับ | To/CC/BCC เลือก List หรือพิมพ์อีเมลเอง |
| Display mode | ต่อ List เลือกขยายสมาชิก หรือใช้ Google Group จริง |
| Duplicate | แจ้งเตือนและให้ผู้ใช้เลือก |
| Sending | ส่งจากบัญชี Google ของผู้ใช้ที่ Login; ยังต้องพิสูจน์ทางเทคนิค |
| Subject | ส่วนกลาง + suffix ต่อ List |
| Attachments | Common และ Per-list; ไม่เก็บไฟล์แนบถาวร |
| Draft/Template | เก็บแยกตามผู้ใช้ คงอยู่หลัง Logout |
| History | แยกตามผู้ใช้ พร้อมค้นหาหลายเงื่อนไข |
| AI Provider (อนาคต) | ใช้ BU Private AI API (`https://model.bu.ac.th/v1`, Model `bu-nai/gemma-4-31b-it`) เท่านั้น ห้ามใช้ Gemini/OpenAI ภายนอก และห้าม Fallback อัตโนมัติ |
| AI Secret & Backend | เก็บ `BU_API_KEY` ใน Apps Script Script Properties ผ่าน Backend Proxy ที่ตรวจ Firebase Auth + Allowlist |
| Frontend | React |
| Hosting | Netlify + GitHub |
| Backend data | Firebase Auth + Firestore |
| Billing | ไม่ผูกบัตรเครดิต; Spark plan เป็นค่าเริ่มต้น |
| firestore.rules | Module 2 ใช้เฉพาะ `allowlist/{email}` แบบ Candidate รอผู้ใช้ตรวจ/Publish; คอลเล็กชันอื่นปฏิเสธทั้งหมด |
| Date display | ยังรอผู้ใช้ยืนยัน พ.ศ. หรือ ค.ศ. |

------------------------------------------------------------------------

## 12. Milestone Plan

### Module 1 --- Project Foundation & UI

-   สร้าง React app foundation
-   วางโครงสร้างหน้าและ navigation
-   ออกแบบ UI ภาษาไทย responsive คล้าย Gmail
-   ใช้ mock data เท่านั้น
-   ยังไม่เชื่อม Firebase, Auth, Firestore, Gmail หรือ Apps Script

### Module 2 --- Authentication & Access Control

-   Google Sign-In
-   Allowlist และ role Admin/Staff
-   ป้องกัน route ตามสิทธิ์
-   สร้าง Candidate Firestore Rules เฉพาะ `allowlist/{email}` สำหรับให้ผู้ใช้ตรวจและ Publish

### Module 3 --- Lists & Contacts

-   List กลางและ List ส่วนตัว
-   จัดการ Contacts
-   นำเข้า CSV/Excel
-   ตั้งค่า recipient display mode และ subject suffix
-   ทดสอบ Google Group จริงเมื่อมีข้อมูลและสิทธิ์

### Module 4 --- Compose & Editor

-   To/CC/BCC
-   เลือก List และพิมพ์อีเมล
-   Rich text editor
-   Subject ต่อ List
-   Duplicate warning
-   Attachment UI และ preview

### Module 5 --- Gmail Sending Integration

-   Technical spike เพื่อยืนยัน per-user sending
-   ตรวจ OAuth/Workspace policy/quota
-   ส่งจริงและจัดการ partial failures
-   ไม่เปิดใช้ production จนกว่าจะผ่านการทดสอบ

### Module 6 --- Draft, Templates & History

-   Draft และ Template
-   Send history
-   Search/filter history
-   ออกแบบ query/index ให้ประหยัด Firestore reads

### Module 7 --- Final QA & Deployment

-   ทดสอบ role/security
-   ตรวจ Rules ที่ผู้ใช้อนุมัติให้ใช้
-   ตรวจ responsive, validation, errors, quotas, privacy และ regression
-   Deploy Netlify ผ่าน GitHub

### Future Module (หลัง MVP / เมื่อได้รับอนุมัติ) --- BU Private AI Integration

-   เชื่อมต่อ Backend Proxy บน Google Apps Script (เก็บ `BU_API_KEY` ใน Script Properties)
-   ตรวจ Firebase Auth + Allowlist + Rate Limiting + Timeout ก่อนเรียก `https://model.bu.ac.th/v1/chat/completions` (`bu-nai/gemma-4-31b-it`)
-   แสดง Error ภาษาไทยและไม่ Fallback ไปยัง AI ภายนอก

------------------------------------------------------------------------

## 13. ข้อจำกัดและประเด็นค้าง

1.  ต้องตรวจสอบวิธีส่ง Gmail จากบัญชีผู้ใช้จริงก่อน Module 5
2.  ต้องตรวจสอบ Google Workspace policy และสิทธิ์ Google Groups
3.  ต้องให้ผู้ใช้ตรวจและ Publish `firestore.rules` และปรับ Rules เพิ่มเมื่อเริ่ม Module 3–6
4.  ต้องยืนยัน Firestore location ก่อนสร้าง database
5.  ต้องกำหนดข้อจำกัดไฟล์แนบจากผลทดสอบจริง
6.  ต้องยืนยันรูปแบบวันที่ พ.ศ./ค.ศ.
7.  การค้นหาเนื้อหาบางส่วนต้องควบคุมขอบเขต query เพื่อไม่ให้เกิด Firestore reads สูง
8.  ฟีเจอร์ AI ในอนาคตต้องผ่านการทดสอบเชื่อมต่อ BU API (`https://model.bu.ac.th/v1`) จาก Google Apps Script `UrlFetchApp` (เครือข่าย/timeout/rate limit) ก่อนเปิดใช้งาน

------------------------------------------------------------------------

## 14. Definition of Done สำหรับทั้งระบบ

-   ผู้ใช้ที่ไม่อยู่ใน Allowlist เข้าใช้งานไม่ได้
-   Admin และ Staff เห็น/จัดการข้อมูลได้ตามบทบาท
-   Staff ใช้ List กลางและ List ส่วนตัวได้
-   การแสดงผู้รับตรงกับการตั้งค่าของ List
-   To/CC/BCC ทำงานตามที่เลือก
-   Subject ถูกต้องแยกตาม List
-   Duplicate warning แสดงก่อนส่ง
-   ไฟล์แนบ Common/Per-list ถูกต้อง
-   ส่งจากบัญชีผู้ใช้จริงตามข้อกำหนดและผ่านการทดสอบ
-   Draft/Template คงอยู่หลัง Logout
-   History ค้นหาตามเงื่อนไขที่กำหนดได้
-   ไม่มี Secret (รวมถึง `BU_API_KEY`) ใน Frontend, Firestore หรือ GitHub
-   ฟีเจอร์ AI ในอนาคตใช้เฉพาะ BU Private AI API (`bu-nai/gemma-4-31b-it`) ผ่าน Backend ที่ตรวจ Auth/Allowlist แล้วเท่านั้น
-   ใช้งานบนมือถือได้
-   ผ่าน Final QA และผู้ใช้ทดสอบยืนยัน
