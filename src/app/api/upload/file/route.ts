import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getCurrentUser } from "@/lib/authz";

export const runtime = "nodejs";

/**
 * อัปโหลดไฟล์เอกสาร (PDF / DOCX / XLSX) สำหรับหน้า "เอกสารดาวน์โหลด"
 * - ออนไลน์ (มี BLOB_READ_WRITE_TOKEN): เบราว์เซอร์ส่งไฟล์ตรงไป Vercel Blob — route นี้แค่ออกสิทธิ์อัปโหลด
 *   (ไม่ผ่านเซิร์ฟเวอร์ จึงไม่ติดขีดจำกัด 4.5 MB ของ Vercel)
 * - ในเครื่อง: รับไฟล์แบบ multipart แล้วเก็บใน public/uploads/documents
 */
const MAX_DOC_MB = 20; // ตรงกับ MAX_MB ใน FileUpload.tsx
const MAX_BYTES = MAX_DOC_MB * 1024 * 1024;

const TYPES: Record<string, { mime: string; magic: number[] }> = {
  ".pdf": { mime: "application/pdf", magic: [0x25, 0x50, 0x44, 0x46] }, // %PDF
  ".docx": { mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", magic: [0x50, 0x4b] }, // ZIP
  ".xlsx": { mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", magic: [0x50, 0x4b] },
};

export async function POST(req: NextRequest) {
  // ---------- ออนไลน์: Vercel Blob (client upload) ----------
  if ((req.headers.get("content-type") || "").includes("application/json")) {
    const body = (await req.json()) as HandleUploadBody;
    try {
      const json = await handleUpload({
        body,
        request: req,
        onBeforeGenerateToken: async (pathname) => {
          // ต้องล็อกอิน (ตรวจกับ DB) และอัปโหลดได้เฉพาะโฟลเดอร์เอกสาร + นามสกุลที่อนุญาต
          if (!(await getCurrentUser())) throw new Error("ไม่ได้รับอนุญาต");
          const ext = path.extname(pathname).toLowerCase();
          if (!pathname.startsWith("documents/") || !TYPES[ext]) throw new Error("รองรับเฉพาะ PDF, DOCX, XLSX");
          return {
            allowedContentTypes: Object.values(TYPES).map((t) => t.mime),
            maximumSizeInBytes: MAX_BYTES,
            addRandomSuffix: true,
          };
        },
        onUploadCompleted: async () => {
          /* ไม่ต้องทำอะไร — URL จะถูกบันทึกตอนกดบันทึกฟอร์ม */
        },
      });
      return NextResponse.json(json);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "อัปโหลดไม่สำเร็จ";
      return NextResponse.json({ error: msg }, { status: msg === "ไม่ได้รับอนุญาต" ? 401 : 400 });
    }
  }

  // ---------- ในเครื่อง: เก็บลงดิสก์ ----------
  if (!(await getCurrentUser())) return NextResponse.json({ error: "ไม่ได้รับอนุญาต" }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "ไม่พบไฟล์" }, { status: 400 });

  const ext = path.extname(file.name).toLowerCase();
  const type = TYPES[ext];
  if (!type) return NextResponse.json({ error: "รองรับเฉพาะ PDF, DOCX, XLSX" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: `ไฟล์ใหญ่เกิน ${MAX_DOC_MB} MB` }, { status: 400 });

  const buf = Buffer.from(await file.arrayBuffer());
  // ตรวจเนื้อไฟล์จริง ไม่เชื่อแค่นามสกุล (กันไฟล์อื่นปลอมเป็น .pdf)
  if (!type.magic.every((b, i) => buf[i] === b)) {
    return NextResponse.json({ error: "ไฟล์เสียหรือไม่ใช่ไฟล์ " + ext.slice(1).toUpperCase() + " จริง" }, { status: 400 });
  }

  const filename = `${randomUUID()}${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads", "documents");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), buf);
  return NextResponse.json({ url: `/uploads/documents/${filename}` });
}
