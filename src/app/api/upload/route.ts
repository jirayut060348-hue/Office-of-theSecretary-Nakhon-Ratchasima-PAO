import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import sharp from "sharp";
import { put } from "@vercel/blob";
import { getCurrentUser } from "@/lib/authz";

export const runtime = "nodejs";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_FOLDERS = ["news", "activities", "systems", "agencies", "settings", "popup", "personnel", "orgchart"];
const MAX_SIDE: Record<string, number> = { orgchart: 3000 };

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "ไม่ได้รับอนุญาต" }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("file") as File | null;
  const folderRaw = String(form.get("folder") || "news");
  const folder = ALLOWED_FOLDERS.includes(folderRaw) ? folderRaw : "news";

  if (!file) {
    return NextResponse.json({ error: "ไม่พบไฟล์" }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json({ error: "รองรับเฉพาะ JPG, PNG, WebP, GIF" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "ไฟล์ใหญ่เกิน 8 MB" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const optimized = await sharp(buffer)
    .rotate()
    .resize({ width: MAX_SIDE[folder] ?? 1600, height: MAX_SIDE[folder] ?? 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: folder === "orgchart" ? 88 : 80 })
    .toBuffer();

  const filename = `${randomUUID()}.webp`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`uploads/${folder}/${filename}`, optimized, {
      access: "public",
      contentType: "image/webp",
      addRandomSuffix: false,
    });
    return NextResponse.json({ url: blob.url });
  }

  const dir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), optimized);

  const url = `/uploads/${folder}/${filename}`;
  return NextResponse.json({ url });
}
