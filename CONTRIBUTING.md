# คู่มือสำหรับผู้ร่วมพัฒนา

เว็บไซต์สำนักปลัด อบจ.นครราชสีมา — Next.js 15 + Prisma + PostgreSQL

## 1. โปรแกรมที่ต้องติดตั้ง

- [Node.js](https://nodejs.org) 20 ขึ้นไป (LTS)
- [GitHub Desktop](https://desktop.github.com) หรือ Git
- [PostgreSQL 17](https://www.postgresql.org/download/windows/) — ตอนติดตั้งจะให้ตั้งรหัสผ่านของผู้ใช้ `postgres` จำไว้
- VS Code (แนะนำ)

## 2. ดึงโปรเจกต์ลงเครื่อง

1. กดยอมรับคำเชิญจาก GitHub ในอีเมล (repo นี้เป็น Private ต้องรับคำเชิญก่อนถึงจะเห็น)
2. GitHub Desktop → File → Clone repository → เลือก `Office-of-theSecretary-Nakhon-Ratchasima-PAO`
3. เปิด PowerShell ที่โฟลเดอร์โปรเจกต์ แล้วรัน `npm install`

## 3. ตั้งค่าฐานข้อมูลในเครื่อง

ไฟล์ `.env` มีอยู่ใน repo แล้ว เปิดดูบรรทัด `DATABASE_URL` แล้วแก้รหัสผ่านให้ตรงกับ `postgres` ในเครื่องตัวเอง:

```
DATABASE_URL="postgresql://postgres:<รหัสผ่านของคุณ>@localhost:5432/koratpao_sp?schema=public"
```

**สำคัญ:** สั่งให้ git ไม่สนใจการแก้ `.env` ในเครื่องเรา (ไม่งั้นรหัสผ่านของเราจะขึ้น GitHub ทับของเพื่อน):

```powershell
git update-index --skip-worktree .env
```

(ถ้าใช้ GitHub Desktop อย่างเดียว ให้ระวังอย่าติ๊ก `.env` ตอน commit)

สร้างฐานข้อมูลและใส่เนื้อหาเว็บ (ข่าว กิจกรรม บุคลากร ฯลฯ):

```powershell
& "C:\Program Files\PostgreSQL\17\bin\createdb.exe" -U postgres koratpao_sp
& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -d koratpao_sp -f database\koratpao_sp_content.sql
```

สร้างบัญชีสำหรับล็อกอินหลังบ้านในเครื่องตัวเอง (ไฟล์เนื้อหาไม่มีบัญชีผู้ใช้ติดมา):

```powershell
npm run create-user -- admin <รหัสผ่านที่ต้องการ> admin
```

> ⚠ **ห้ามรัน `npx prisma db seed`** หลังใส่เนื้อหาแล้ว — seed จะลบข่าว/กิจกรรม/เอกสารทั้งหมดแล้วใส่ข้อมูลตัวอย่างแทน

## 4. เปิดเว็บในเครื่อง

```powershell
npm run dev
```

เปิด http://localhost:8080 · หลังบ้านที่ http://localhost:8080/admin

## 5. ทำงานร่วมกัน

- **ก่อนเริ่มแก้ทุกครั้ง** กด Fetch / Pull ใน GitHub Desktop ให้ได้โค้ดล่าสุด
- แก้เสร็จ → ตรวจว่าไม่มี error: `npx tsc --noEmit`
- commit ทีละเรื่อง เขียนข้อความให้รู้ว่าแก้อะไร แล้ว Push
- ถ้าแก้ไฟล์เดียวกันพร้อมกันอาจเกิด conflict — คุยกันก่อนว่าใครแก้ส่วนไหน
- ถ้าแก้โครงสร้างฐานข้อมูล (`prisma/schema.prisma`) ต้องสร้าง migration (`npx prisma migrate dev --name <ชื่อ>`) และบอกเจ้าของโปรเจกต์ เพราะต้องอัปเดตฐานข้อมูลออนไลน์ด้วย

## 6. เว็บออนไลน์

- Push เข้า `main` แล้ว Vercel จะ deploy ให้อัตโนมัติ (ประมาณ 1–2 นาที)
- ค่าลับของเว็บออนไลน์ (ฐานข้อมูล Neon, Blob, AUTH_SECRET) อยู่ใน Vercel เท่านั้น ไม่ได้อยู่ใน `.env` ของ repo — **ห้ามใส่ค่าเหล่านี้ลงไฟล์ในโปรเจกต์**
- ข้อมูลในเครื่องกับข้อมูลบนเว็บออนไลน์แยกกัน แก้ข่าวในเครื่องจะไม่ไปโผล่บนเว็บจริง

## โครงสร้างโปรเจกต์คร่าว ๆ

| โฟลเดอร์ | มีอะไร |
|---|---|
| `src/app/` | หน้าเว็บ (หน้าประชาชน และ `admin/` หลังบ้าน) + `actions.ts` สำหรับบันทึกข้อมูล |
| `src/components/` | ส่วนประกอบหน้าเว็บ (`admin/` = ฟอร์มหลังบ้าน) |
| `src/app/api/` | API อัปโหลดรูป/ไฟล์ |
| `prisma/` | โครงสร้างฐานข้อมูลและ migration |
| `database/` | ไฟล์เนื้อหาเว็บ + คู่มือสำรอง/กู้คืนข้อมูล |
| `scripts/` | สคริปต์ช่วย เช่น `create-user.ts` |
