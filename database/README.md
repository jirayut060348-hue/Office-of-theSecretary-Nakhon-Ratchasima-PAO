# ไฟล์สำรองฐานข้อมูล

`koratpao_sp.sql` คือข้อมูลทั้งหมดในฐานข้อมูล PostgreSQL `koratpao_sp`
(ข่าว กิจกรรม บุคลากร เอกสาร E-Service สมาชิก ตั้งค่าเว็บ และประวัติ migration)

> ⚠ มีอีเมลและรหัสผ่าน (แบบ hash) ของสมาชิก — เก็บ repo นี้เป็น **Private** เท่านั้น

## กู้คืนข้อมูลบนเครื่องใหม่

1. ติดตั้ง PostgreSQL แล้วสร้างฐานข้อมูลชื่อ `koratpao_sp` (เช่นผ่าน pgAdmin)
2. เปิด PowerShell ที่โฟลเดอร์โปรเจกต์ แล้วรัน (เปลี่ยนเลขเวอร์ชัน 17 ให้ตรงกับที่ติดตั้ง):

```powershell
& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -d koratpao_sp -f database\koratpao_sp.sql
```

3. `npm install` แล้ว `npm run dev` → เปิด http://localhost:8080

ไม่ต้องรัน `prisma migrate` หรือ `seed` เพราะไฟล์นี้มีตารางและข้อมูลครบแล้ว
(ถ้ารันซ้ำ ไฟล์จะลบตารางเดิมแล้วสร้างใหม่ — ข้อมูลในเครื่องปลายทางจะถูกแทนที่)

## สำรองข้อมูลรอบใหม่ (ก่อน commit ครั้งถัดไป)

```powershell
& "C:\Program Files\PostgreSQL\17\bin\pg_dump.exe" -U postgres -d koratpao_sp --no-owner --no-privileges --clean --if-exists --encoding=UTF8 -f database\koratpao_sp.sql
```
