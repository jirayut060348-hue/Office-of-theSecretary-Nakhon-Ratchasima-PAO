// ฟังก์ชันอัปโหลดรูปไป /api/upload (ใช้ร่วมกันทั้งตัวอัปโหลดรูปเดียวและหลายรูป)

export const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";
export const MAX_MB = 8;

/** ตรวจไฟล์ก่อนส่ง — คืนข้อความ error (ภาษาไทย) หรือ "" ถ้าผ่าน */
export function checkImageFile(file: File): string {
  if (!ACCEPT.split(",").includes(file.type)) return `"${file.name}" ไม่ใช่ไฟล์รูป (รองรับ JPG, PNG, WebP, GIF)`;
  if (file.size > MAX_MB * 1024 * 1024) return `"${file.name}" ใหญ่เกิน ${MAX_MB} MB`;
  return "";
}

/** อัปโหลด 1 ไฟล์ → คืน URL ของรูป (ย่อเป็น WebP แล้ว) หรือ throw ข้อความ error */
export async function uploadImage(file: File, folder: string): Promise<string> {
  const err = checkImageFile(file);
  if (err) throw new Error(err);

  const fd = new FormData();
  fd.append("file", file);
  fd.append("folder", folder);

  let res: Response;
  try {
    res = await fetch("/api/upload", { method: "POST", body: fd });
  } catch {
    throw new Error("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่");
  }
  let json: { url?: string; error?: string } = {};
  try {
    json = await res.json();
  } catch {
    /* เซิร์ฟเวอร์ตอบไม่ใช่ JSON */
  }
  if (res.status === 401) throw new Error("หมดเวลาการเข้าสู่ระบบ กรุณาเข้าสู่ระบบใหม่");
  if (!res.ok || !json.url) throw new Error(json.error || `อัปโหลด "${file.name}" ไม่สำเร็จ`);
  return json.url;
}

/** ดึงไฟล์รูปจากการลากวาง / คลิปบอร์ด */
export function imagesFrom(list: FileList | DataTransferItemList | null | undefined): File[] {
  if (!list) return [];
  const out: File[] = [];
  for (const item of Array.from(list as ArrayLike<File | DataTransferItem>)) {
    const f = item instanceof File ? item : item.kind === "file" ? item.getAsFile() : null;
    if (f && f.type.startsWith("image/")) out.push(f);
  }
  return out;
}
