import { CARD_SIZES } from "@/components/SystemCard";

const FITS = [
  { value: "contain", label: "แสดงทั้งรูป", desc: "เหมาะกับโลโก้ ไม่ตัดขอบ" },
  { value: "cover", label: "เต็มกรอบ", desc: "เหมาะกับภาพถ่าย/ภาพหน้าจอ" },
] as const;

const option =
  "block h-full rounded-lg border-2 border-slate-200 p-3 text-center transition-colors peer-checked:border-brand peer-checked:bg-brand-soft peer-focus-visible:ring-2 peer-focus-visible:ring-brand";

export default function CardLayoutFields({ size, fit, showFit = false }: { size?: string | null; fit?: string | null; showFit?: boolean }) {
  return (
    <>
      <fieldset>
        <legend className="block text-sm text-slate-600 mb-2">ขนาดการ์ดบนหน้าเว็บ</legend>
        <div className="grid grid-cols-3 gap-3">
          {CARD_SIZES.map((s) => (
            <label key={s.value} className="cursor-pointer">
              <input type="radio" name="cardSize" value={s.value} defaultChecked={(size ?? "sm") === s.value} className="peer sr-only" />
              <span className={option}>
                <span className="grid grid-cols-4 gap-1 mb-2" aria-hidden>
                  <span className={`h-5 rounded bg-brand ${s.value === "md" ? "col-span-2" : s.value === "lg" ? "col-span-4" : ""}`} />
                  {s.value !== "lg" &&
                    Array.from({ length: s.value === "md" ? 2 : 3 }).map((_, i) => <span key={i} className="h-5 rounded bg-slate-200" />)}
                </span>
                <span className="block text-sm font-medium text-slate-700">{s.label}</span>
                <span className="block text-xs text-slate-400">{s.desc}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {showFit && (
        <fieldset>
          <legend className="block text-sm text-slate-600 mb-2">การแสดงรูปในการ์ด</legend>
          <div className="grid grid-cols-2 gap-3">
            {FITS.map((f) => (
              <label key={f.value} className="cursor-pointer">
                <input type="radio" name="imageFit" value={f.value} defaultChecked={(fit ?? "contain") === f.value} className="peer sr-only" />
                <span className={option}>
                  <span aria-hidden className="mx-auto mb-2 grid place-items-center w-16 h-12 rounded bg-slate-100 overflow-hidden">
                    {f.value === "contain" ? (
                      <span className="w-7 h-7 rounded-full bg-brand" />
                    ) : (
                      <span className="w-full h-full bg-gradient-to-br from-brand to-brand-deep" />
                    )}
                  </span>
                  <span className="block text-sm font-medium text-slate-700">{f.label}</span>
                  <span className="block text-xs text-slate-400">{f.desc}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </>
  );
}
