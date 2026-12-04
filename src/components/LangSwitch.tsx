"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LANGS, LANG_COOKIE, type Lang } from "@/lib/i18n";

/** ปุ่มสลับภาษา TH / EN — จำค่าไว้ใน cookie 1 ปี แล้วโหลดหน้าเดิมใหม่ในภาษาที่เลือก */
export default function LangSwitch({ lang, label }: { lang: Lang; label: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  function choose(next: Lang) {
    if (next === lang) return;
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    start(() => router.refresh());
  }

  return (
    <div role="group" aria-label={label} className={`shrink-0 flex rounded-lg bg-white/15 p-0.5 text-xs font-semibold ${pending ? "opacity-60" : ""}`}>
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          onClick={() => choose(l)}
          aria-pressed={l === lang}
          className={`px-2 py-1.5 rounded-md uppercase transition-colors ${l === lang ? "bg-white text-brand-deep" : "hover:bg-white/20"}`}
        >
          {l === "th" ? "TH" : "EN"}
        </button>
      ))}
    </div>
  );
}
