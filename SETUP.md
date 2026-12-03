# คู่มือติดตั้ง — เว็บสำนักปลัด อบจ.นครราชสีมา (จำลอง)

เครื่องยังไม่มีอะไรเลย ทำตามลำดับนี้ครับ

## ขั้นที่ 1 — ติดตั้งโปรแกรมพื้นฐาน
1. **Node.js** (เวอร์ชัน 18 ขึ้นไป) → https://nodejs.org (เลือก LTS)
2. **PostgreSQL** → https://www.postgresql.org/download/windows/
   - ตอนติดตั้งจำ **รหัสผ่านของผู้ใช้ `postgres`** ไว้
   - เปิดโปรแกรม pgAdmin แล้วสร้างฐานข้อมูลชื่อ `koratpao_sp`

> ถ้ามี Docker จะง่ายกว่า: `docker run --name pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=koratpao_sp -p 5432:5432 -d postgres:16`

## ขั้นที่ 2 — สร้างโปรเจกต์ Next.js
เปิด PowerShell ที่โฟลเดอร์นี้ แล้วรัน:

```powershell
npx create-next-app@latest . --typescript --tailwind --app --eslint --src-dir --import-alias "@/*"
```

(ตอบ No เมื่อถามเรื่อง Turbopack ก็ได้ ส่วน schema.prisma ที่ผมทำไว้จะยังอยู่)

## ขั้นที่ 3 — ติดตั้ง Prisma และไลบรารีที่ใช้
```powershell
npm install prisma @prisma/client
npm install next-auth@beta bcryptjs sharp
npm install -D @types/bcryptjs tsx
```

## ขั้นที่ 4 — ตั้งค่า .env แล้ว migrate
```powershell
Copy-Item .env.example .env
```
แก้ `DATABASE_URL` ใน `.env` ให้ตรงกับรหัสผ่าน PostgreSQL ของคุณ แล้วรัน:

```powershell
npx prisma migrate dev --name init
```
Prisma จะอ่าน `prisma/schema.prisma` สร้างตารางทั้งหมดใน PostgreSQL ให้อัตโนมัติ

## ขั้นที่ 5 — ใส่ข้อมูลตัวอย่าง (seed)
เพิ่มส่วนนี้ลงใน `package.json`:
```json
"prisma": {
  "seed": "tsx prisma/seed.ts"
}
```
แล้วรัน:
```powershell
npx prisma db seed
```
จะได้ ข่าว กิจกรรม ระบบออนไลน์ หน่วยงาน เมนู และผู้ดูแลระบบตัวอย่าง
**ผู้ดูแลทดสอบ:** `admin@sp.koratpao.local` / `admin1234`

## ขั้นที่ 6 — รันเว็บ
```powershell
npm run dev
```
เปิด http://localhost:8080

> ถ้ายังไม่ได้ migrate/seed หน้าแรกจะยังเปิดได้ โดยแสดงแถบเตือนสีเหลือง + ข้อมูลตัวอย่าง (fallback)

## ขั้นที่ 7 — เปิดดูฐานข้อมูล (ไม่บังคับ)
```powershell
npx prisma studio
```

---
## ระบบหลังบ้าน (Admin) + ล็อกอิน
เปิดเว็บแล้วเข้า **http://localhost:8080/login**
- อีเมล: `admin@sp.koratpao.local`
- รหัสผ่าน: `admin1234`

ล็อกอินแล้วจะเข้า `/admin` ได้ (เส้นทาง `/admin/*` ถูกป้องกันด้วย middleware — ไม่ล็อกอินจะเด้งไป `/login`)
- **แดชบอร์ด** — นับจำนวนข่าว/กิจกรรม/ระบบ/หน่วยงาน
- **ข่าวประชาสัมพันธ์** — เพิ่ม/แก้/ลบ + อัปโหลดรูป (ย่ออัตโนมัติเป็น WebP ด้วย sharp)
- **ทำเนียบบุคลากร** (`/admin/personnel`) — เพิ่ม/แก้/ลบ, ระบุฝ่าย + ติ๊ก "หัวหน้าสำนักปลัด" (แสดงบนสุด), อัปโหลดรูปบุคลากร
- **เอกสารดาวน์โหลด** (`/admin/documents`) — เพิ่ม/แก้/ลบ, กำหนดหมวด/ประเภทไฟล์/ขนาด/วันที่, กรอก URL ไฟล์ (หน้า public มีตัวกรองหมวดแบบกดได้)
- **E-Service** (`/admin/eservice`) — เพิ่ม/แก้/ลบ บริการออนไลน์ (ไอคอน/ชื่อ/คำอธิบาย/URL)
- กิจกรรม/ระบบ/ตั้งค่า — ใช้รูปแบบเดียวกับข่าว

> **หมายเหตุ:** schema.prisma มีโมเดลใหม่ `Personnel`, `Document`, `EService` — ถ้าเคย migrate ไปแล้ว ให้รัน `npx prisma migrate dev` อีกครั้งเพื่อสร้างตารางใหม่ แล้ว `npx prisma db seed` เพื่อเติมข้อมูลตัวอย่าง (เมนูนำทางถูกปรับให้ชี้ไปหน้า /personnel /activities /documents /eservice แล้ว)

> รูปที่อัปโหลดถูกเก็บที่ `public/uploads/<หมวด>/` ย่อเหลือกว้างสูงสุด 1600px คุณภาพ 80%

## โครงสร้างไฟล์ที่สร้างให้แล้ว
```
koratpao-sp-web/
├─ prisma/
│  ├─ schema.prisma      โครงฐานข้อมูล PostgreSQL
│  └─ seed.ts            ข้อมูลตัวอย่าง
├─ src/
│  ├─ auth.ts            Auth.js (Credentials + bcrypt + Prisma)
│  ├─ auth.config.ts     config ปลอดภัยต่อ Edge (ใช้ใน middleware)
│  ├─ middleware.ts      ป้องกันเส้นทาง /admin
│  ├─ lib/prisma.ts      ตัวเชื่อม Prisma
│  ├─ types/next-auth.d.ts  เพิ่ม field role ให้ session
│  ├─ app/
│  │  ├─ layout.tsx      layout + metadata/SEO
│  │  ├─ globals.css     ธีม blue-modern
│  │  ├─ page.tsx        หน้าแรก (ดึงข้อมูลจาก DB)
│  │  ├─ login/          หน้าเข้าสู่ระบบ
│  │  ├─ admin/          แผงหลังบ้าน (layout + dashboard + news CRUD)
│  │  └─ api/
│  │     ├─ auth/[...nextauth]/   endpoint ของ Auth.js
│  │     └─ upload/      อัปโหลดรูป + ย่อด้วย sharp
│  └─ components/        Navbar, Hero, Section, Cards, Contact, Footer, admin/
├─ .env.example
└─ SETUP.md
```

## สำคัญ: ต้องตั้ง AUTH_SECRET
ก่อนรัน ต้องมีค่า `AUTH_SECRET` ใน `.env` (ดูขั้นที่ 4) ไม่งั้นล็อกอินจะ error
สร้างค่าสุ่มใน PowerShell ได้ด้วย:
```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Max 256 }))
```

เสร็จขั้นนี้แล้วบอกผม จะทำต่อ: หน้า CRUD ที่เหลือ (กิจกรรม/ระบบ/ตั้งค่า), หรือ deploy ด้วย Docker
