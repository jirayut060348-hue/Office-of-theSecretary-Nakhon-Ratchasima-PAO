import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import ToggleButton from "@/components/admin/ToggleButton";
import { prisma } from "@/lib/prisma";
import { safeHref } from "@/lib/url";
import { thaiDateTime } from "@/lib/date";
import { POPUP_FREQUENCY, POPUP_SHOW_ON, POPUP_STATUS_LABEL, popupStatus } from "@/lib/popup";
import { deletePopup, togglePopup } from "./actions";

export const dynamic = "force-dynamic";

async function getPopups() {
  try {
    return await prisma.popup.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  } catch {
    return [];
  }
}

export default async function PopupListPage() {
  const popups = await getPopups();
  const now = new Date();
  const liveCount = popups.filter((p) => popupStatus(p, now) === "live").length;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
        <h1 className="text-xl font-bold text-slate-800">ป๊อปอัพประกาศ</h1>
        <Link href="/admin/popups/new" className="px-4 py-2 rounded-lg sp-gradient text-white text-sm font-medium">
          + เพิ่มป๊อปอัพ
        </Link>
      </div>
      <p className="text-sm text-slate-500 mb-6">
        รูปประกาศที่เด้งขึ้นเมื่อเปิดเว็บ — ตอนนี้กำลังแสดง <strong className="text-slate-700">{liveCount}</strong> รายการ
        {liveCount > 1 && " (แสดงต่อกันตามลำดับ)"}
      </p>

      {popups.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-line p-10 text-center text-slate-400">
          <div className="text-4xl mb-2" aria-hidden>🪧</div>
          ยังไม่มีป๊อปอัพ — กด “เพิ่มป๊อปอัพ” เพื่อสร้างประกาศแรก
        </div>
      ) : (
        <ul className="space-y-3">
          {popups.map((p) => {
            const status = POPUP_STATUS_LABEL[popupStatus(p, now)];
            const img = safeHref(p.imageUrl);
            const name = p.title || "(ไม่มีหัวข้อ)";
            return (
              <li key={p.id} className="bg-white rounded-xl border border-line shadow-sm p-4 flex flex-col sm:flex-row gap-4">
                <a href={img} target="_blank" rel="noopener noreferrer" className="shrink-0 w-full sm:w-28 h-40 sm:h-28 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 grid place-items-center">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt={name} className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-xs text-slate-400">รูปไม่ถูกต้อง</span>
                  )}
                </a>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${status.cls}`}>{status.text}</span>
                    <h2 className="font-semibold text-slate-800 truncate">{name}</h2>
                  </div>
                  <dl className="text-xs text-slate-500 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
                    <dt>ช่วงเวลา</dt>
                    <dd>
                      {p.startAt ? thaiDateTime(p.startAt) : "ทันที"} → {p.endAt ? thaiDateTime(p.endAt) : "ไม่มีกำหนด"}
                    </dd>
                    <dt>แสดงที่</dt>
                    <dd>
                      {POPUP_SHOW_ON.find((o) => o.value === p.showOn)?.label ?? p.showOn} ·{" "}
                      {POPUP_FREQUENCY.find((o) => o.value === p.frequency)?.label ?? p.frequency} · ลำดับ {p.sortOrder}
                    </dd>
                    {p.linkUrl && (
                      <>
                        <dt>ลิงก์</dt>
                        <dd className="truncate text-brand-deep">{p.linkUrl}</dd>
                      </>
                    )}
                  </dl>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 text-sm shrink-0">
                  <ToggleButton action={togglePopup} id={p.id} enabled={p.isEnabled} label={name} />
                  <div className="space-x-3">
                    <Link href={`/admin/popups/${p.id}`} className="text-brand-deep hover:underline">แก้ไข</Link>
                    <DeleteButton action={deletePopup} id={p.id} label={name} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
