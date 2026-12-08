# ไฟล์สำรองฐานข้อมูล

> ⚠ **ห้าม commit ไฟล์ dump (`*.sql`) เข้า repo**
> ไฟล์ dump มีอีเมลและรหัสผ่าน (แบบ hash) ของสมาชิก — `.gitignore` กัน `/database/*.sql` ไว้แล้ว
> เก็บไฟล์ไว้ในเครื่อง หรือส่งต่อทางช่องทางส่วนตัว (เช่น Google Drive ที่แชร์เฉพาะคน, USB) เท่านั้น

## สำรองข้อมูล (สร้างไฟล์ dump ในเครื่อง)

เปิด PowerShell ที่โฟลเดอร์โปรเจกต์ แล้วรัน (เปลี่ยนเลขเวอร์ชัน 17 ให้ตรงกับที่ติดตั้ง):

```powershell
& "C:\Program Files\PostgreSQL\17\bin\pg_dump.exe" -U postgres -d koratpao_sp --no-owner --no-privileges --clean --if-exists --encoding=UTF8 -f database\koratpao_sp.sql
```

ไฟล์ `database\koratpao_sp.sql` จะอยู่ในเครื่องเท่านั้น (git จะไม่นำขึ้น repo)

## กู้คืนข้อมูลบนเครื่องใหม่

1. ติดตั้ง PostgreSQL แล้วสร้างฐานข้อมูลชื่อ `koratpao_sp` (เช่นผ่าน pgAdmin)
2. คัดลอกไฟล์ `koratpao_sp.sql` มาวางในโฟลเดอร์ `database\` ของเครื่องใหม่ (ผ่านช่องทางส่วนตัว)
3. รัน:

```powershell
& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -d koratpao_sp -f database\koratpao_sp.sql
```

4. คัดลอก `.env.example` เป็น `.env` แล้วแก้ค่า จากนั้น `npm install` และ `npm run dev` → เปิด http://localhost:8080

ไม่ต้องรัน `prisma migrate` หรือ `seed` เพราะไฟล์ dump มีตารางและข้อมูลครบแล้ว
(ถ้ารันซ้ำ ไฟล์จะลบตารางเดิมแล้วสร้างใหม่ — ข้อมูลในเครื่องปลายทางจะถูกแทนที่)

## ถ้าไม่มีไฟล์ dump (เริ่มฐานข้อมูลใหม่)

```powershell
npx prisma migrate deploy
npx prisma db seed
```

seed จะสร้างบัญชีตัวอย่างและข้อมูลตัวอย่าง — บน production ต้องตั้ง `SEED_ADMIN_PASSWORD` / `SEED_MEMBER_PASSWORD` เองก่อน (ดู `.env.example`)
