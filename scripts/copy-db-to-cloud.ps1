# คัดลอกฐานข้อมูลทั้งหมดในเครื่อง (รวมบัญชี admin/member) ขึ้นฐานข้อมูลออนไลน์ (เช่น Neon)
#
# วิธีใช้ (PowerShell ที่โฟลเดอร์โปรเจกต์):
#   powershell -ExecutionPolicy Bypass -File scripts\copy-db-to-cloud.ps1 "postgresql://...neon.tech/neondb?sslmode=require"
#
# ⚠ ข้อมูลในฐานข้อมูลปลายทางจะถูกแทนที่ทั้งหมด · ไม่มีไฟล์ dump เหลือในเครื่อง (ส่งผ่าน pipe ตรง)

param([Parameter(Mandatory = $true)][string]$CloudUrl)

$ErrorActionPreference = "Stop"
$bin = Get-ChildItem "C:\Program Files\PostgreSQL" -Directory | Sort-Object { [int]$_.Name } -Descending | Select-Object -First 1
$pgDump = Join-Path $bin.FullName "bin\pg_dump.exe"
$psql = Join-Path $bin.FullName "bin\psql.exe"

# อ่าน DATABASE_URL ของเครื่องนี้จาก .env
$line = (Get-Content .env | Select-String '^DATABASE_URL=').Line
$local = ($line -replace '^DATABASE_URL="?', '' -replace '"$', '') -replace '\?.*$', ''

$tmp = Join-Path $env:TEMP "koratpao_copy_$([guid]::NewGuid()).sql"
try {
  Write-Host "1/2 กำลังดึงข้อมูลจากเครื่องนี้..."
  & $pgDump --dbname=$local --no-owner --no-privileges --clean --if-exists --encoding=UTF8 -f $tmp
  if ($LASTEXITCODE -ne 0) { throw "pg_dump ไม่สำเร็จ" }

  Write-Host "2/2 กำลังส่งขึ้นฐานข้อมูลออนไลน์..."
  & $psql --dbname=$CloudUrl -v ON_ERROR_STOP=0 -q -f $tmp | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "psql ไม่สำเร็จ" }

  Write-Host "เสร็จแล้ว ✔ ตรวจจำนวนข้อมูลบนฐานข้อมูลออนไลน์:"
  # เขียนคำสั่งลงไฟล์ (PowerShell 5.1 ตัดเครื่องหมาย " ออกเมื่อส่งเป็นอาร์กิวเมนต์)
  Set-Content -Path $tmp -Encoding ASCII -Value 'SELECT (SELECT count(*) FROM "News") AS news, (SELECT count(*) FROM "Activity") AS activities, (SELECT count(*) FROM "Personnel") AS personnel, (SELECT count(*) FROM "StructureMember") AS structure, (SELECT count(*) FROM "User") AS users;'
  & $psql --dbname=$CloudUrl -f $tmp
}
finally {
  # ไฟล์ชั่วคราวมีอีเมล/hash รหัสผ่าน → ลบทิ้งเสมอ
  if (Test-Path $tmp) { Remove-Item $tmp -Force }
}
