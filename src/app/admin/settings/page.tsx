import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ActionForm from "@/components/admin/ActionForm";
import ImageUpload from "@/components/admin/ImageUpload";
import ThemePicker from "@/components/admin/ThemePicker";
import { requireAdminPage } from "@/lib/authz";
import { DEFAULT_PRIVACY, DEFAULT_TERMS, parseStats } from "@/lib/siteSettings";
import { saveSettings } from "./actions";

export const dynamic = "force-dynamic";

const input =
  "w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand";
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
    <section id={id} className="bg-white rounded-xl border border-line shadow-sm scroll-mt-20">
      <header className="px-6 py-4 border-b border-cream-deep">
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
          ["#appearance", "โลโก้ & รูปภาพ"],
          ["#theme", "ธีม"],
          ["#language", "ภาษา"],
          ["#stats", "ตัวเลขสถิติ"],
          ["#contact", "ติดต่อ & เวลาทำการ"],
          ["#footer", "ท้ายเว็บ"],
          ["#policy", "นโยบาย"],
        ].map(([href, text]) => (
          <a key={href} href={href} className="px-3 py-1 rounded-full bg-white border border-line text-slate-600 hover:border-brand hover:text-brand-deep">
            {text}
          </a>
        ))}
      </nav>

      <ActionForm action={saveSettings} className="space-y-5">
        <Group id="general" title="ข้อมูลทั่วไป" desc="ชื่อและคำอธิบายแสดงตามภาษาที่ผู้เข้าชมเลือก — ช่องภาษาอังกฤษเว้นว่าง = ใช้ภาษาไทยแทน">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="siteName" className={label}>ชื่อเว็บไซต์ (ไทย) *</label>
              <input id="siteName" name="siteName" required maxLength={200} defaultValue={s?.siteName ?? ""} className={input} />
            </div>
            <div>
              <label htmlFor="siteNameEn" className={label}>ชื่อเว็บไซต์ (อังกฤษ)</label>
              <input id="siteNameEn" name="siteNameEn" lang="en" maxLength={200} defaultValue={s?.siteNameEn ?? ""} className={input} />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="description" className={label}>คำอธิบายเว็บ (ไทย)</label>
              <textarea id="description" name="description" rows={3} maxLength={500} defaultValue={s?.description ?? ""} className={input} />
            </div>
            <div>
              <label htmlFor="descriptionEn" className={label}>คำอธิบายเว็บ (อังกฤษ)</label>
              <textarea id="descriptionEn" name="descriptionEn" lang="en" rows={3} maxLength={500} defaultValue={s?.descriptionEn ?? ""} className={input} />
            </div>
          </div>
          <p className="text-xs text-slate-400 -mt-2">ชื่อเว็บใช้เป็นชื่อแท็บเบราว์เซอร์ด้วย · คำอธิบายแสดงใต้ชื่อเว็บในส่วนหัวของหน้าแรก และใช้เป็นคำอธิบายเว็บบน Google</p>
        </Group>

        <Group id="appearance" title="โลโก้ & รูปภาพ" desc="อัปโหลดรูป หรือวาง URL ของรูปก็ได้ — เว้นว่าง = ใช้ค่าเริ่มต้น">
          <ImageUpload folder="settings" name="logoUrl" label="โลโก้เว็บ" defaultUrl={s?.logoUrl} allowUrl hint="แสดงที่แถบเมนู ส่วนหัวหน้าแรก ท้ายเว็บ และหลังบ้าน · แนะนำรูปสี่เหลี่ยมจัตุรัส พื้นโปร่งใส (ว่าง = /logo.png)" />
          <ImageUpload folder="settings" name="headerImageUrl" label="รูปพื้นหลังส่วนหัว (Header)" defaultUrl={s?.headerImageUrl} allowUrl previewClass="w-48 h-28" hint="แสดงเป็นพื้นหลังส่วนหัวหน้าแรก ซ้อนด้วยสีธีมโปร่งแสงให้ตัวอักษรอ่านง่าย · แนะนำรูปแนวนอนแนะนำ 1920 × 640 px กว้าง ขึ้นไป (ว่าง = พื้นสีธีม)" />
          <ImageUpload folder="settings" name="faviconUrl" label="Favicon (ไอคอนบนแท็บเบราว์เซอร์)" defaultUrl={s?.faviconUrl} allowUrl previewClass="w-20 h-20" hint="แนะนำรูปสี่เหลี่ยมจัตุรัส PNG 512×512px หรือไฟล์ .ico (ว่าง = ใช้โลโก้เว็บ)" />
        </Group>

        <Group id="theme" title="ธีมเว็บไซต์" desc="เปลี่ยนสีหลักของทั้งเว็บ (แถบเมนู ปุ่ม ลิงก์ การ์ด ท้ายเว็บ และหลังบ้าน) — มีผลทันทีหลังกดบันทึก">
          <ThemePicker theme={s?.theme} primaryColor={s?.primaryColor} />
        </Group>

        <Group id="language" title="ภาษาของเว็บไซต์" desc="ภาษาอังกฤษจะใช้ข้อมูลช่อง (อังกฤษ) ของข่าว กิจกรรม บุคลากร ฯลฯ — ช่องที่ไม่ได้กรอกจะแสดงเป็นภาษาไทย">
          <fieldset>
            <legend className={label}>ภาษาเริ่มต้น</legend>
            <div className="flex flex-wrap gap-3">
              {[
                ["th", "🇹🇭 ภาษาไทย"],
                ["en", "🇬🇧 English"],
              ].map(([value, text]) => (
                <label key={value} className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 cursor-pointer has-[:checked]:border-brand has-[:checked]:bg-cream">
                  <input type="radio" name="defaultLang" value={value} defaultChecked={(s?.defaultLang ?? "th") === value} className="accent-[var(--brand)]" />
                  <span className="text-sm font-medium text-slate-700">{text}</span>
                </label>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-1">ภาษาที่ผู้เข้าชมเห็นเมื่อเปิดเว็บครั้งแรก</p>
          </fieldset>
          <label className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" name="langSwitcher" defaultChecked={s?.langSwitcher ?? true} className="mt-1 w-4 h-4 accent-[var(--brand)]" />
            <span>
              <span className="block text-sm font-medium text-slate-700">แสดงปุ่มสลับภาษา TH / EN บนแถบเมนู</span>
              <span className="block text-xs text-slate-400">ผู้เข้าชมเลือกภาษาเองได้ และระบบจะจำไว้ · ปิด = ทั้งเว็บแสดงเฉพาะภาษาเริ่มต้น</span>
            </span>
          </label>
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
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="address" className={label}>ที่อยู่ (ไทย)</label>
              <textarea id="address" name="address" rows={2} defaultValue={s?.address ?? ""} className={input} />
            </div>
            <div>
              <label htmlFor="addressEn" className={label}>ที่อยู่ (อังกฤษ)</label>
              <textarea id="addressEn" name="addressEn" lang="en" rows={2} defaultValue={s?.addressEn ?? ""} className={input} />
            </div>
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
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="officeHours" className={label}>เวลาทำการ (ไทย)</label>
              <input id="officeHours" name="officeHours" defaultValue={s?.officeHours ?? ""} placeholder="เช่น จันทร์ – ศุกร์ เวลา 08:30 – 16:30 น." className={input} />
            </div>
            <div>
              <label htmlFor="officeHoursEn" className={label}>เวลาทำการ (อังกฤษ)</label>
              <input id="officeHoursEn" name="officeHoursEn" lang="en" defaultValue={s?.officeHoursEn ?? ""} placeholder="e.g. Mon – Fri, 08:30 – 16:30" className={input} />
            </div>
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
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="footerCredit" className={label}>เครดิตผู้พัฒนา (ไทย)</label>
              <input id="footerCredit" name="footerCredit" defaultValue={s?.footerCredit ?? ""} maxLength={200} placeholder="เช่น พัฒนาโดย ฝ่าย... องค์การบริหารส่วนจังหวัดนครราชสีมา" className={input} />
            </div>
            <div>
              <label htmlFor="footerCreditEn" className={label}>เครดิตผู้พัฒนา (อังกฤษ)</label>
              <input id="footerCreditEn" name="footerCreditEn" lang="en" defaultValue={s?.footerCreditEn ?? ""} maxLength={200} placeholder="e.g. Developed by ..." className={input} />
            </div>
          </div>
          <p className="text-xs text-slate-400 -mt-2">แสดงบรรทัดล่างสุดของทุกหน้า คู่กับ © ปี + ชื่อเว็บ (เว้นว่าง = ไม่แสดง)</p>
        </Group>

        <Group id="policy" title="นโยบาย" desc="ถ้าเว้นว่าง ระบบจะแสดงข้อความแม่แบบ (ควรให้ฝ่ายกฎหมายตรวจก่อนใช้งานจริง)">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="privacyPolicy" className="text-sm font-medium text-slate-600">นโยบายความเป็นส่วนตัว</label>
              <Link href="/privacy-policy" target="_blank" className="text-xs text-brand-deep hover:underline">ดูหน้าเว็บ ↗</Link>
            </div>
            <textarea id="privacyPolicy" name="privacyPolicy" rows={8} defaultValue={s?.privacyPolicy ?? ""} placeholder={DEFAULT_PRIVACY.slice(0, 160) + "..."} className={`${input} text-sm leading-relaxed`} />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="termsOfService" className="text-sm font-medium text-slate-600">เงื่อนไขการใช้งาน</label>
              <Link href="/terms-of-service" target="_blank" className="text-xs text-brand-deep hover:underline">ดูหน้าเว็บ ↗</Link>
            </div>
            <textarea id="termsOfService" name="termsOfService" rows={8} defaultValue={s?.termsOfService ?? ""} placeholder={DEFAULT_TERMS.slice(0, 160) + "..."} className={`${input} text-sm leading-relaxed`} />
          </div>
          <p className="text-xs text-slate-400">ขึ้นบรรทัดใหม่ได้ตามปกติ — หน้าเว็บจะแสดงตามที่พิมพ์</p>
        </Group>

        {/* ปุ่มบันทึกติดล่างจอ */}
        <div className="sticky bottom-0 -mx-1 px-1 py-3 bg-gradient-to-t from-page via-page to-transparent">
          <button className="px-6 py-2.5 rounded-lg sp-gradient text-white font-semibold shadow">บันทึกการตั้งค่า</button>
        </div>
      </ActionForm>
    </div>
  );
}
