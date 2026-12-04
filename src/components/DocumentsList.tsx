"use client";

import { useMemo, useState } from "react";
import { safeHref } from "@/lib/url";
import { formatDate, type Lang } from "@/lib/i18n";

export type Doc = {
  id: string;
  title: string;
  category: string;
  fileUrl: string;
  fileType: string;
  fileSize: string | null;
  publishedAt: string; // ISO (ส่งเป็น string จาก server)
};

const TYPE_COLOR: Record<string, string> = {
  PDF: "bg-[#c0392b]",
  DOCX: "bg-[#2563c0]",
  XLSX: "bg-[#1e8449]",
};

type Labels = { all: string; notFound: string; category: string; download: string };

export default function DocumentsList({ docs, lang, labels }: { docs: Doc[]; lang: Lang; labels: Labels }) {
  const categories = useMemo(() => {
    const set: string[] = [];
    docs.forEach((d) => { if (!set.includes(d.category)) set.push(d.category); });
    return set;
  }, [docs]);

  const [active, setActive] = useState<string>("all");
  const shown = active === "all" ? docs : docs.filter((d) => d.category === active);

  const chip = (sel: boolean) =>
    `px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
      sel
        ? "bg-brand text-white border-brand"
        : "bg-white text-slate-500 border-slate-200 hover:border-brand hover:text-brand-deep"
    }`;

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setActive("all")} className={chip(active === "all")}>{labels.all}</button>
        {categories.map((c) => (
          <button key={c} onClick={() => setActive(c)} className={chip(active === c)}>{c}</button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="text-slate-400 py-6">{labels.notFound}</p>
      ) : (
        <div className="flex flex-col gap-2.5">
          {shown.map((d) => (
            <div key={d.id} className="flex items-center gap-4 bg-white border border-slate-200 rounded-xl px-4 py-3.5 flex-wrap sm:flex-nowrap">
              <span className={`w-10 h-10 rounded-lg grid place-items-center text-[0.62rem] font-bold text-white shrink-0 ${TYPE_COLOR[d.fileType] ?? "bg-slate-500"}`}>
                {d.fileType}
              </span>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-slate-800 leading-snug">{d.title}</div>
                <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
                  <span>{labels.category}: {d.category}</span>
                  {d.fileSize && <span>• {d.fileSize}</span>}
                  <span>• {formatDate(d.publishedAt, lang, "medium")}</span>
                </div>
              </div>
              <a
                href={safeHref(d.fileUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 w-full sm:w-auto text-center bg-cream-deep text-brand-deep border border-line rounded-lg px-4 py-2 text-sm font-semibold hover:bg-brand hover:text-white hover:border-brand transition-colors"
              >
                ⬇ {labels.download}
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
