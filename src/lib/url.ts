/**
 * ตรวจ URL ที่ผู้ใช้กรอก — กันลิงก์อันตราย เช่น javascript: / data: / vbscript:
 * อนุญาตเฉพาะ
 *   - http:// หรือ https://
 *   - path ภายในเว็บที่ขึ้นต้นด้วย "/" (แต่ไม่ใช่ "//" ซึ่งคือโดเมนอื่น)
 *   - anchor "#..." (เมื่อ allowHash = true)
 */
export function isSafeUrl(raw: string, opts: { httpsOnly?: boolean; allowHash?: boolean } = {}): boolean {
  const url = raw.trim();
  if (!url) return false;

  if (!opts.httpsOnly) {
    if (url.startsWith("/") && !url.startsWith("//") && !url.startsWith("/\\")) return true;
    if (opts.allowHash && url.startsWith("#")) return true;
  }

  try {
    const u = new URL(url);
    return opts.httpsOnly ? u.protocol === "https:" : u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * อ่านค่า URL จาก FormData แล้วตรวจความปลอดภัย (ใช้ใน Server Action)
 * - ค่าว่าง + required → throw
 * - ค่าว่าง + ไม่ required → null
 * - รูปแบบไม่ปลอดภัย → throw พร้อมชื่อช่อง
 */
export function readUrl(
  formData: FormData,
  field: string,
  label: string,
  opts: { required?: boolean; httpsOnly?: boolean } = {},
): string | null {
  const value = String(formData.get(field) || "").trim();
  if (!value) {
    if (opts.required) throw new Error(`กรุณากรอก${label}`);
    return null;
  }
  if (!isSafeUrl(value, { httpsOnly: opts.httpsOnly })) {
    throw new Error(
      opts.httpsOnly
        ? `${label} ต้องขึ้นต้นด้วย https://`
        : `${label} ต้องขึ้นต้นด้วย http://, https:// หรือ /`,
    );
  }
  return value;
}

/**
 * ถ้าผู้ใช้วางโค้ด <iframe ...> ทั้งก้อน (เช่นจาก Google Maps "ฝังแผนที่")
 * ดึงเฉพาะค่า src ออกมาให้ — ถ้าไม่ใช่ iframe คืนค่าเดิม
 */
export function extractIframeSrc(raw: string): string {
  const value = raw.trim();
  if (!/<iframe/i.test(value)) return value;
  const m = value.match(/\ssrc\s*=\s*(["'])(.*?)\1/i) ?? value.match(/\ssrc\s*=\s*([^\s>]+)/i);
  const src = m ? (m[2] ?? m[1]) : "";
  if (!src) return value; // หา src ไม่เจอ → คืนค่าเดิม ให้ขั้นตรวจ URL แจ้ง error
  // HTML entity ที่พบบ่อยใน URL ที่คัดลอกมา
  return src.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
}

/** ใช้ตอนแสดงผล: ถ้า URL ไม่ปลอดภัย (เช่นข้อมูลเก่าใน DB) คืน undefined → ลิงก์จะไม่ทำงาน */
export function safeHref(raw?: string | null, opts?: { httpsOnly?: boolean; allowHash?: boolean }): string | undefined {
  return raw && isSafeUrl(raw, opts) ? raw : undefined;
}
