export const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";
export const MAX_MB = 8;

export function checkImageFile(file: File): string {
  if (!ACCEPT.split(",").includes(file.type)) return `"${file.name}" ไม่ใช่ไฟล์รูป (รองรับ JPG, PNG, WebP, GIF)`;
  if (file.size > MAX_MB * 1024 * 1024) return `"${file.name}" ใหญ่เกิน ${MAX_MB} MB`;
  return "";
}

const SEND_LIMIT = 4 * 1024 * 1024;
const SHRINK_SIDE = 3000;

async function shrinkIfLarge(file: File): Promise<File> {
  if (file.size <= SEND_LIMIT || file.type === "image/gif" || typeof createImageBitmap !== "function") return file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, SHRINK_SIDE / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    for (const q of [0.9, 0.8, 0.7, 0.6]) {
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", q));
      if (blob && blob.size <= SEND_LIMIT) {
        return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
      }
    }
  } catch {
  }
  return file;
}

export async function uploadImage(file: File, folder: string): Promise<string> {
  const err = checkImageFile(file);
  if (err) throw new Error(err);

  const fd = new FormData();
  fd.append("file", await shrinkIfLarge(file));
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
  }
  if (res.status === 401) throw new Error("หมดเวลาการเข้าสู่ระบบ กรุณาเข้าสู่ระบบใหม่");
  if (res.status === 413) throw new Error(`"${file.name}" ใหญ่เกินกว่าที่เซิร์ฟเวอร์รับได้ (ประมาณ 4 MB) กรุณาย่อรูปก่อน`);
  if (!res.ok || !json.url) throw new Error(json.error || `อัปโหลด "${file.name}" ไม่สำเร็จ`);
  return json.url;
}

export function imagesFrom(list: FileList | DataTransferItemList | null | undefined): File[] {
  if (!list) return [];
  const out: File[] = [];
  for (const item of Array.from(list as ArrayLike<File | DataTransferItem>)) {
    const f = item instanceof File ? item : item.kind === "file" ? item.getAsFile() : null;
    if (f && f.type.startsWith("image/")) out.push(f);
  }
  return out;
}
