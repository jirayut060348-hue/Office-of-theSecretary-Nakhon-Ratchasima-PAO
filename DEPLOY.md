# เอาเว็บขึ้นออนไลน์ฟรี (Vercel + Neon + Vercel Blob)

เปิดได้ตลอด 24 ชม. ไม่ต้องเปิดคอม · ไม่มีหน้าเตือนแบบ ngrok · ได้ลิงก์ `https://ชื่อที่ตั้ง.vercel.app`

| ส่วน | บริการ (ฟรี) | ใช้ทำอะไร |
|---|---|---|
| ตัวเว็บ | Vercel (Hobby) | รันเว็บ ดึงโค้ดจาก GitHub อัตโนมัติทุกครั้งที่ push |
| ฐานข้อมูล | Neon (Free) | PostgreSQL 0.5 GB |
| รูปที่อัปโหลดใหม่ | Vercel Blob | เก็บรูปที่อัปโหลดจากหลังบ้าน (รูปเดิมใน `public/uploads` ขึ้นไปกับโค้ดอยู่แล้ว) |

## ขั้นตอน (ทำครั้งเดียว ~15 นาที)

### 1. สมัคร Vercel ด้วยบัญชี GitHub
<https://vercel.com/signup> → **Continue with GitHub**

### 2. สร้างโปรเจกต์จาก repo
**Add New… → Project** → เลือก repo นี้ → **Import**
ยังไม่ต้องกด Deploy — ไปขั้นที่ 3 ก่อน (หรือกด Deploy ไปเลยก็ได้ รอบแรกจะ error เพราะยังไม่มีฐานข้อมูล ไม่เป็นไร)

### 3. เพิ่มฐานข้อมูล Neon + ที่เก็บรูป Blob
ในหน้าโปรเจกต์บน Vercel → แท็บ **Storage**
- **Create Database → Neon (Serverless Postgres)** → Region เลือก **Singapore** → Create → Connect กับโปรเจกต์
  (Vercel จะตั้งค่า `DATABASE_URL` ให้อัตโนมัติ)
- **Create → Blob** → Create → Connect กับโปรเจกต์
  (Vercel จะตั้งค่า `BLOB_READ_WRITE_TOKEN` ให้อัตโนมัติ)

### 4. ตั้งค่า Environment Variables
**Settings → Environment Variables** เพิ่ม:

| Key | Value |
|---|---|
| `AUTH_SECRET` | ค่าใหม่ที่สุ่มขึ้น **ห้ามใช้ค่าเดียวกับใน `.env`** (ค่านั้นอยู่บน GitHub แล้ว) — สร้างด้วย `npx auth secret` หรือให้ Claude สุ่มให้ |
| `AUTH_TRUST_HOST` | `true` |

### 5. คัดลอกข้อมูลจากเครื่องนี้ขึ้น Neon
ใน Vercel → **Storage → (ฐานข้อมูล Neon) → .env.local / Quickstart** → คัดลอกค่า `DATABASE_URL`
แล้วรันที่โฟลเดอร์โปรเจกต์ในเครื่องนี้:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\copy-db-to-cloud.ps1 "postgresql://...neon.tech/neondb?sslmode=require"
```

คัดลอกทุกอย่างรวมบัญชี admin/member → ล็อกอินด้วยชื่อผู้ใช้/รหัสผ่านเดิมได้

### 6. Deploy
**Deployments → (อันล่าสุด) → ⋯ → Redeploy** → รอ 1–2 นาที → เปิดลิงก์ `https://….vercel.app`

## หลังขึ้นออนไลน์
- **แก้โค้ด** → push ขึ้น GitHub → Vercel อัปเดตเว็บเองภายใน 1–2 นาที
- **แก้ข้อมูล** → แก้ที่หลังบ้านของเว็บออนไลน์โดยตรง (ฐานข้อมูลในเครื่องกับออนไลน์แยกกันหลังจากขั้นที่ 5)
  ถ้ารันสคริปต์ขั้นที่ 5 ซ้ำ ข้อมูลออนไลน์จะถูกแทนด้วยข้อมูลในเครื่อง
- **รหัสผ่าน**: เปลี่ยนรหัส admin/member ที่เป็นค่าเริ่มต้น (`admin1234` / `member1234`) ก่อนประกาศลิงก์

## ข้อจำกัดของแพ็กเกจฟรี
- อัปโหลดรูปได้ไม่เกิน ~4 MB ต่อครั้ง (รูปใหญ่กว่านี้ระบบย่อในเบราว์เซอร์ให้อัตโนมัติ ยกเว้น GIF)
- Neon ฟรีพักฐานข้อมูลเมื่อไม่มีคนใช้ ~5 นาที → คนแรกที่เข้าหลังจากนั้นรอเพิ่ม ~1 วินาที
- Vercel Hobby กำหนดให้ใช้แบบไม่แสวงกำไร · ถ้าเป็นเว็บทางการของหน่วยงานระยะยาว ควรใช้โดเมน `.go.th` และเซิร์ฟเวอร์ของหน่วยงาน
