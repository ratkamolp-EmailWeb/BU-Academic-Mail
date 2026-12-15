# คู่มือการเตรียมและนำระบบขึ้นใช้งานบน GitHub และ Netlify (Deployment Guide)

เอกสารนี้จัดทำขึ้นสำหรับแอปพลิเคชัน **ระบบส่งอีเมลกลุ่มเป้าหมาย · สำนักวิชาการ (BU Academic Mail)** โดยออกแบบให้ทำงานบน **Firebase Spark Plan (Free)** และ Deploy แบบ Static SPA บน **Netlify** ผ่าน **GitHub** (ไม่มี Backend Server บน Netlify และไม่ใช้ Firebase Blaze Plan)

---

## 1. การส่งออกและเชื่อมต่อโปรเจกต์เข้ากับ GitHub

1. ตรวจสอบไฟล์ `.gitignore` ที่รากโปรเจกต์ว่ามีรายการยกเว้นครบถ้วน:
   - `node_modules/`, `dist/`, `.env`, `.env.*` (ยกเว้น `!.env.example`), `.netlify/`, `*.log`, `.DS_Store`
2. **ห้าม** Push ไฟล์ `.env` หรือไฟล์ที่มี Secret/Credential ใดๆ ขึ้น GitHub (ใช้เฉพาะ `.env.example` ที่เป็นค่า Placeholder)
3. สร้าง Repository ใหม่บน GitHub (แนะนำให้ตั้งเป็น **Private Repository**)
4. รันคำสั่งในเครื่องของคุณเพื่อเชื่อมต่อและ Push โค้ด:
   ```bash
   git init
   git add .
   git status   # ตรวจสอบให้แน่ใจว่าไม่มีไฟล์ .env ติดมาด้วย
   git commit -m "Prepare BU Academic Mail for GitHub and Netlify deployment"
   git branch -M main
   git remote add origin https://github.com/<ORG_OR_USER>/<REPO_NAME>.git
   git push -u origin main
   ```

---

## 2. การ Import GitHub Repository เข้าสู่ Netlify

1. เข้าสู่ระบบ [Netlify](https://app.netlify.com/)
2. เลือก **Add new site** > **Import an existing project**
3. เลือก **Deploy with GitHub** และอนุญาตสิทธิ์เข้าถึง Repository ของโปรเจกต์นี้
4. เลือก Repository ที่ต้องการ และเลือก Branch สำหรับ Production (เช่น `main`)

---

## 3. การตั้งค่า Build Command

ในหน้าตั้งค่า Site Build ของ Netlify (หรือระบบจะอ่านจากไฟล์ `netlify.toml` อัตโนมัติ):
- **Build command:** `npm run build`
- ตรวจสอบว่าระบบไม่ได้สั่งรัน `npm run dev` หรือ `server.ts`

---

## 4. การตั้งค่า Publish Directory

- **Publish directory:** `dist`
- ไฟล์ `netlify.toml` ที่รากโปรเจกต์มีการตั้งค่า Redirect สำหรับ Single Page Application (SPA) ไว้แล้ว:
  ```toml
  [build]
    command = "npm run build"
    publish = "dist"

  [[redirects]]
    from = "/*"
    to = "/index.html"
    status = 200
  ```
  ช่วยให้การรีเฟรชหน้าเว็บหรือการเปิดลิงก์ตรงไม่เกิดปัญหา `404 Not Found` และทำงานร่วมกับ Hash routing (`#/compose`, `#/lists`, `#/admin-users` ฯลฯ) ได้อย่างถูกต้อง

---

## 5. การเพิ่ม Environment Variables ของ Firebase ใน Netlify

ไปที่ **Site configuration > Environment variables > Add a variable** แล้วเพิ่มตัวแปรให้ครบทั้ง 6 ตัว (ใช้ค่าจากโปรเจกต์ Firebase `bu-academic-mail`):

| ชื่อตัวแปร (Key) | คำอธิบาย |
| :--- | :--- |
| `VITE_FIREBASE_API_KEY` | Web API Key ของโปรเจกต์ `bu-academic-mail` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `bu-academic-mail.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | `bu-academic-mail` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `bu-academic-mail.firebasestorage.app` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Messaging Sender ID ของโปรเจกต์ |
| `VITE_FIREBASE_APP_ID` | Web App ID ของโปรเจกต์ |

> **ข้อควรระวังด้านความปลอดภัย (BU Private AI API และ Secrets):**
> - **ห้าม** เพิ่ม `BU_API_KEY` หรือ Secret อื่นใดลงใน Environment Variables ที่ขึ้นต้นด้วย `VITE_` ของ Netlify เพราะตัวแปร `VITE_*` จะถูกฝังลงในโค้ดฝั่งเบราว์เซอร์
> - การเชื่อมต่อ BU Private AI API (`https://model.bu.ac.th/v1`, โมเดล `bu-nai/gemma-4-31b-it`) ในอนาคตจะต้องเรียกผ่าน Backend Proxy ที่ปลอดภัย (เก็บ `BU_API_KEY` ใน Google Apps Script Script Properties) เท่านั้น
> - ไม่ต้องเพิ่ม `GEMINI_API_KEY` ใน Netlify เพราะแอปนี้ไม่ใช้ Google Gemini API

---

## 6. การ Deploy แอปพลิเคชัน

1. กด **Deploy site** ใน Netlify
2. รอขั้นตอน `npm run build` สร้างโฟลเดอร์ `dist` และเผยแพร่ขึ้น CDN จนสถานะขึ้น **Published**
3. จดจำ URL ของเว็บไซต์ที่ได้ (เช่น `https://<site-name>.netlify.app` หรือ Custom Domain ของมหาวิทยาลัย)

---

## 7. การเพิ่มโดเมนของ Netlify ลงใน Firebase Authorized Domains

ขั้นตอนนี้**จำเป็นต้องทำก่อนทดสอบเข้าสู่ระบบ** มิฉะนั้น Google Sign-In จะแจ้งข้อผิดพลาด `auth/unauthorized-domain`:

1. เปิด [Firebase Console](https://console.firebase.google.com/) และเลือกโปรเจกต์ **`bu-academic-mail`**
2. ไปที่ **Authentication > Settings > Authorized domains**
3. กด **Add domain** แล้วใส่เฉพาะชื่อโดเมนจริงของ Netlify Site (เช่น `<site-name>.netlify.app` โดยไม่ต้องใส่ `https://` หรือพาธต่อท้าย และไม่ควรใส่โดเมนกว้างที่ไม่จำเป็น)
4. หากมีการผูก Custom Domain เพิ่มเติมในภายหลัง ให้เพิ่ม Custom Domain นั้นเข้าในรายการนี้ด้วย

---

## 8. การทดสอบ Google Sign-In และสิทธิ์การเข้าถึง (Post-Deploy Test)

> **ข้อกำหนดเบื้องต้นใน Firestore (Manual Steps):**
> 1. ตรวจสอบและกด **Publish** ไฟล์ `firestore.rules` ใน **Firebase Console > Firestore Database > Rules** (ใช้ตารางทดสอบใน `SECURITY_RULES_REVIEW.md` ผ่าน Rules Playground ก่อน Publish)
> 2. สร้างเอกสาร Admin เริ่มต้นใน **Firestore Database > Data** ที่คอลเล็กชัน `allowlist` โดยตั้ง Document ID เป็นอีเมล Admin (เช่น `ratkamol.p@bu.ac.th`) พร้อมฟิลด์:
>    - `email` (string): `ratkamol.p@bu.ac.th`
>    - `role` (string): `admin`
>    - `active` (boolean): `true`
>    - `createdAt` (timestamp): เวลาปัจจุบัน
>    - `updatedAt` (timestamp): เวลาปัจจุบัน

**รายการตรวจสอบหลัง Deploy:**
1. เปิด URL ของ Netlify ในเบราว์เซอร์
2. กดปุ่ม **เข้าสู่ระบบด้วย Google (@bu.ac.th)** ด้วยบัญชี Admin เริ่มต้น -> ต้องเข้าสู่หน้าหลักและเห็นเมนูผู้ดูแลระบบได้
3. ทดลองเข้าสู่ระบบด้วยบัญชีนอกโดเมน `@bu.ac.th` หรือบัญชีที่ไม่อยู่ใน Allowlist -> ต้องถูกกันไว้ที่หน้าปฏิเสธการเข้าถึง
4. รีเฟรชหน้าเว็บในเส้นทางต่างๆ เช่น `#/lists`, `#/drafts`, `#/admin-users` -> ต้องไม่พบหน้า 404
5. ตรวจสอบคุณสมบัติ Module 1 เช่น Rich Text Editor และ List ส่วนตัวว่ายังทำงานได้ตามปกติ

---

## 9. การ Redeploy เมื่อมีการอัปเดตโค้ดบน GitHub

1. **แบบอัตโนมัติ (Continuous Deployment):** เมื่อ Push commit ใหม่ไปยัง Branch `main` บน GitHub ระบบ Netlify จะดึงโค้ดและ Build ใหม่ให้อัตโนมัติ
2. **แบบสั่งเอง (Manual Redeploy):** ไปที่ Netlify > **Deploys** > **Trigger deploy**
   - เลือก **Deploy site** เพื่อ Build ซ้ำตามปกติ
   - หากมีการแก้ไข Environment Variables ให้เลือก **Clear cache and deploy site** เพื่อให้ค่าตัวแปรใหม่ถูกนำไป Build

---

## 10. การ Rollback เมื่อการ Deploy ใหม่เกิดปัญหา

1. เปิดหน้า **Deploys** ใน Netlify Dashboard
2. เลือก Deployment ก่อนหน้าที่มีสถานะ **Published** และทำงานได้ปกติ
3. กดปุ่ม **Publish deploy** เพื่อย้อนกลับไปยังเวอร์ชันนั้นทันที (ไม่กระทบข้อมูลใน Firestore)
4. ตรวจสอบสาเหตุใน Build log หรือแก้ไขโค้ดบน GitHub ก่อนสั่ง Deploy ใหม่อีกครั้ง

---

## สรุปขั้นตอนที่ยังต้องดำเนินการด้วยตนเอง

1. ส่งออก/Push โค้ดขึ้น GitHub Repository (ตรวจไม่ให้มี `.env`)
2. ตั้งค่า Netlify Site และกรอก `VITE_FIREBASE_*` ทั้ง 6 ตัวใน Netlify Environment Variables
3. เพิ่มโดเมน Netlify ลงใน **Firebase Console > Authentication > Settings > Authorized domains**
4. ตรวจสอบและ Publish `firestore.rules` ใน **Firebase Console > Firestore Database > Rules**
5. สร้างเอกสารผู้ดูแลระบบเริ่มต้นใน `allowlist/{email}` บน Firestore Console (หากยังไม่ได้สร้าง)
