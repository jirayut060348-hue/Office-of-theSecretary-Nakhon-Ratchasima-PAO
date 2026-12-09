import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";

export const runtime = "nodejs";

/**
 * ส่งรูปใน public/uploads ที่อัปโหลด "หลัง" build
 * (โหมด production — next start — เสิร์ฟเฉพาะไฟล์ใน public ที่มีตอน build)
 * next.config.mjs ส่ง /uploads/* มาที่นี่ เฉพาะเมื่อไม่พบไฟล์ static (fallback rewrite)
 */
const TYPES: Record<string, string> = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

const ROOT = path.join(process.cwd(), "public", "uploads");

export async function GET(_req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  const file = path.resolve(ROOT, ...parts);
  // กันการอ่านไฟล์นอกโฟลเดอร์ uploads (เช่น ../../.env)
  if (!file.startsWith(ROOT + path.sep)) return new NextResponse("Not found", { status: 404 });

  const type = TYPES[path.extname(file).toLowerCase()];
  if (!type) return new NextResponse("Not found", { status: 404 });

  try {
    const data = await readFile(file);
    return new NextResponse(data, {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=31536000, immutable", // ชื่อไฟล์เป็น UUID ไม่ซ้ำ
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
