import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ActionForm from "@/components/admin/ActionForm";
import ImageUpload from "@/components/admin/ImageUpload";
import { requireAdminPage } from "@/lib/authz";
import { DEFAULT_PRIVACY, DEFAULT_TERMS, parseStats } from "@/lib/siteSettings";
import { saveSettings } from "./actions";

export const dynamic = "force-dynamic";

const input =
  "w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#e06c12] focus:border-[#e06c12]";
const label = "block text-sm font-medium text-slate-600 mb-1";
const STAT_ROWS = 6;

async function getSetting() {
  try {
    return await prisma.siteSetting.findFirst();
  } catch {
    return null;
  }
}

/** กล่องหัวข้อของแต่ละกลุ่มการตั้งค่า */
function Group({ id, title, desc, children }: { id: string; title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="bg-white rounded-xl border border-[#ecdcc6] shadow-sm scroll-mt-20">
      <header className="px-6 py-4 border-b border-[#f6e8d4]">
        <h2 className="font-semibold text-slate-800">{title}</h2>
        {desc && <p className="text-xs text-slate-500 mt-0.5">{desc}</p>}
      </header>
      <div className="p-6 space-y-4">{children}</div>
    </section>
  );
}

export default async function SettingsPage() {
  await requireAdminPage();
  const s = await getSetting();
  const stats = parseStats(s?.stats);

  return (
    <div className="max-w-3xl">
      <h1 className="text-xl font-bold text-slate-800">ตั้งค่าเว็บไซต์</h1>
      <p className="text-sm text-slate-500 mt-1 mb-4">ข้อมูลในหน้านี้แสดงบนหน้าเว็บสาธารณะ — กดบันทึกครั้งเดียวที่ด้านล่าง</p>

      {/* ทางลัดไปแต่ละกลุ่ม */}
      <nav className="flex flex-wrap gap-2 mb-5 text-sm" aria-label="กลุ่มการตั้งค่า">
        {[
          ["#general", "ข้อมูลทั่วไป"],
          ["#stats", "ตัวเลขสถิติ"],
          ["#contact", "ติดต่อ & เวลาทำการ"],
          ["#footer", "ท้ายเว็บ"],
          ["#policy", "นโยบาย"],
        ].map(([href, text]) => (
          <a key={href} href={href} className="px-3 py-1 rounded-full bg-white border border-[#ecdcc6] text-slate-600 hover:border-[#e06c12] hover:text-[#b4560c]">
            {text}
          </a>
        ))}
      </nav>

      <ActionForm action={saveSettings} className="space-y-5">
        <Group id="general" title="ข้อมูลทั่วไป">
          <div>
            <label htmlFor="siteName" className={label}>ชื่อเว็บไซต์ (ไทย) *</label>
            <input id="siteName" name="siteName" required defaultValue={s?.siteName ?? ""} className={input} />
          </div>
          <div>
            <label htmlFor="siteNameEn" className={label}>ชื่อเว็บไซต์ (อังกฤษ)</label>
            <input id="siteNameEn" name="siteNameEn" defaultValue={s?.siteNameEn ?? ""} className={input} />
          </div>
          <div>
            <label htmlFor="description" className={label}>คำอธิบายเว็บ</label>
            <textarea id="description" name="description" rows={2} defaultValue={s?.description ?? ""} className={input} />
            <p className="text-xs text-slate-400 mt-1">แสดงใต้ชื่อเว็บในส่วนหัวของหน้าแรก</p>
          </div>
          <ImageUpload folder="settings" name="logoUrl" label="โลโก้เว็บ" defaultUrl={s?.logoUrl} />
          <input type="hidden" name="primaryColor" value={s?.primaryColor ?? "#e06c12"} />
        </Group>

        <Group id="stats" title="ตัวเลขสถิติหน้าแรก" desc="แสดงเป็นแถบตัวเลขใต้ส่วนหัวของหน้าแรก (สูงสุด 6 ช่อง) — เว้นว่างแถวที่ไม่ใช้ / ว่างทั้งหมด = ไม่แสดงแถบ">
          <div className="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-2 items-center">
            <span className="text-xs font-medium text-slate-500">ตัวเลข</span>
            <span className="text-xs font-medium text-slate-500">คำอธิบาย</span>
            {Array.from({ length: STAT_ROWS }, (_, i) => (
              <div key={i} className="contents">
                <input name={`stat_value_${i}`} defaultValue={stats[i]?.value ?? ""} maxLength={20} placeholder={i === 0 ? "เช่น 32" : ""} aria-label={`ตัวเลขช่องที่ ${i + 1}`} className={`${input} text-center font-semibold`} />
                <input name={`stat_label_${i}`} defaultValue={stats[i]?.label ?? ""} maxLength={60} placeholder={i === 0 ? "เช่น อำเภอ" : ""} aria-label={`คำอธิบายช่องที่ ${i + 1}`} className={input} />
              </div>
            ))}
          </div>
        </Group>

        <Group id="contact" title="ข้อมูลติดต่อ & เวลาทำการ">
          <div>
            <label htmlFor="address" className={label}>ที่อยู่</label>
            <textarea id="address" name="address" rows={2} defaultValue={s?.address ?? ""} className={input} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="phone" className={label}>โทรศัพท์</label>
              <input id="phone" name="phone" defaultValue={s?.phone ?? ""} className={input} />
            </div>
            <div>
              <label htmlFor="email" className={label}>อีเมล</label>
              <input id="email" name="email" type="email" defaultValue={s?.email ?? ""} className={input} />
            </div>
          </div>
          <div>
            <label htmlFor="officeHours" className={label}>เวลาทำการ</label>
            <input id="officeHours" name="officeHours" defaultValue={s?.officeHours ?? ""} placeholder="เช่น จันทร์ – ศุกร์ เวลา 08:30 – 16:30 น." className={input} />
          </div>
          <div>
            <label htmlFor="facebookUrl" className={label}>ลิงก์ Facebook</label>
            <input id="facebookUrl" name="facebookUrl" type="url" defaultValue={s?.facebookUrl ?? ""} className={input} />
          </div>
          <div>
            <label htmlFor="mapEmbedUrl" className={label}>Google Maps</label>
            <textarea id="mapEmbedUrl" name="mapEmbedUrl" rows={2} defaultValue={s?.mapEmbedUrl ?? ""} placeholder="https://www.google.com/maps/embed?... หรือวางโค้ด <iframe> ทั้งก้อน" className={`${input} font-mono text-xs`} />
            <p className="text-xs text-slate-400 mt-1">
              ใน Google Maps กด &quot;แชร์&quot; → &quot;ฝังแผนที่&quot; → &quot;คัดลอก HTML&quot; แล้ววางที่นี่ได้เลย ระบบจะดึงลิงก์ให้อัตโนมัติ
            </p>
          </div>
        </Group>

        <Group id="footer" title="ท้ายเว็บ (Footer)">
          <div>
            <label htmlFor="footerCredit" className={label}>เครดิตผู้พัฒนา</label>
            <input id="footerCredit" name="footerCredit" defaultValue={s?.footerCredit ?? ""} maxLength={200} placeholder="เช่น พัฒนาโดย ฝ่าย... องค์การบริหารส่วนจังหวัดนครราชสีมา" className={input} />
            <p className="text-xs text-slate-400 mt-1">แสดงบรรทัดล่างสุดของทุกหน้า คู่กับ © ปี + ชื่อเว็บ (เว้นว่าง = ไม่แสดง)</p>
          </div>
        </Group>

        <Group id="policy" title="นโยบาย" desc="ถ้าเว้นว่าง ระบบจะแสดงข้อความแม่แบบ (ควรให้ฝ่ายกฎหมายตรวจก่อนใช้งานจริง)">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="privacyPolicy" className="text-sm font-medium text-slate-600">นโยบายความเป็นส่วนตัว</label>
              <Link href="/privacy-policy" target="_blank" className="text-xs text-[#b4560c] hover:underline">ดูหน้าเว็บ ↗</Link>
            </div>
            <textarea id="privacyPolicy" name="privacyPolicy" rows={8} defaultValue={s?.privacyPolicy ?? ""} placeholder={DEFAULT_PRIVACY.slice(0, 160) + "..."} className={`${input} text-sm leading-relaxed`} />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="termsOfService" className="text-sm font-medium text-slate-600">เงื่อนไขการใช้งาน</label>
              <Link href="/terms-of-service" target="_blank" className="text-xs text-[#b4560c] hover:underline">ดูหน้าเว็บ ↗</Link>
            </div>
            <textarea id="termsOfService" name="termsOfService" rows={8} defaultValue={s?.termsOfService ?? ""} placeholder={DEFAULT_TERMS.slice(0, 160) + "..."} className={`${input} text-sm leading-relaxed`} />
          </div>
          <p className="text-xs text-slate-400">ขึ้นบรรทัดใหม่ได้ตามปกติ — หน้าเว็บจะแสดงตามที่พิมพ์</p>
        </Group>

        {/* ปุ่มบันทึกติดล่างจอ */}
        <div className="sticky bottom-0 -mx-1 px-1 py-3 bg-gradient-to-t from-[#fbf6f1] via-[#fbf6f1] to-transparent">
          <button className="px-6 py-2.5 rounded-lg sp-gradient text-white font-semibold shadow">บันทึกการตั้งค่า</button>
        </div>
      </ActionForm>
    </div>
  );
}
