/**
 * ย้ายลำดับเมนูด้านบน (ตาราง MenuItem) ในฐานข้อมูลที่ DATABASE_URL ชี้อยู่
 *
 *   npx tsx scripts/move-menu.ts                      → แสดงลำดับปัจจุบัน
 *   npx tsx scripts/move-menu.ts "<ชื่อเมนู>" <ลำดับ>   → ย้ายเมนูไปลำดับที่ (เริ่มที่ 1)
 *
 * นับเฉพาะเมนูระดับบนสุด แล้วเรียง sortOrder ใหม่เป็น 0,1,2,... ทั้งชุด
 */
import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();

async function main() {
  const [label, posRaw] = process.argv.slice(2);
  const items = await p.menuItem.findMany({
    where: { parentId: null },
    orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
  });
  const show = (list: typeof items) =>
    list.forEach((m, i) => console.log(`${i + 1}. ${m.label}${m.isActive ? "" : " (ปิดอยู่)"}`));

  if (!label) {
    show(items);
    return;
  }
  const from = items.findIndex((m) => m.label === label);
  const to = Number(posRaw) - 1;
  if (from < 0) throw new Error(`ไม่พบเมนู "${label}"`);
  if (!Number.isInteger(to) || to < 0 || to >= items.length) throw new Error(`ลำดับต้องอยู่ระหว่าง 1-${items.length}`);

  const list = [...items];
  const [moved] = list.splice(from, 1);
  list.splice(to, 0, moved);
  await p.$transaction(list.map((m, i) => p.menuItem.update({ where: { id: m.id }, data: { sortOrder: i } })));
  console.log("ลำดับใหม่:");
  show(list);
}

main()
  .catch((e) => {
    console.error(e.message ?? e);
    process.exitCode = 1;
  })
  .finally(() => p.$disconnect());
