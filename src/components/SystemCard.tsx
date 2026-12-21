import { safeHref } from "@/lib/url";

const PALETTES = [
  ["#0f4c81", "#2a7fc1"],
  ["#0e6655", "#1fa187"],
  ["#6c3483", "#a569bd"],
  ["#b9770e", "#f0b23a"],
  ["#922b21", "#d9534f"],
  ["#1b4f72", "#48a0c9"],
  ["#145a32", "#52a36b"],
  ["#4a235a", "#8e5aa8"],
];

function paletteFor(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return PALETTES[h % PALETTES.length];
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export const CARD_SIZES = [
  { value: "sm", label: "เล็ก", desc: "1 ช่อง" },
  { value: "md", label: "กลาง", desc: "2 ช่อง" },
  { value: "lg", label: "ใหญ่", desc: "เต็มแถว" },
] as const;

const LAYOUT: Record<string, { width: string; ratio: string }> = {
  sm: {
    width: "w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-0.834rem)] lg:w-[calc(25%-0.9375rem)]",
    ratio: "aspect-[4/3]",
  },
  md: {
    width: "w-full sm:w-[calc(66.667%-0.417rem)] lg:w-[calc(50%-0.625rem)]",
    ratio: "aspect-[8/3]",
  },
  lg: {
    width: "w-full",
    ratio: "aspect-[8/3] lg:aspect-[16/3]",
  },
};

export const SYSTEM_GRID = "flex flex-wrap justify-center gap-4 sm:gap-5";

export default function SystemCard({
  name,
  imageUrl,
  systemUrl,
  size = "sm",
  fit = "cover",
}: {
  name: string;
  imageUrl: string | null;
  systemUrl: string;
  size?: string | null;
  fit?: string | null;
}) {
  const img = safeHref(imageUrl);
  const layout = LAYOUT[size ?? "sm"] ?? LAYOUT.sm;
  const href = safeHref(systemUrl);
  const host = href ? hostOf(href) : "";
  const [c1, c2] = paletteFor(name);
  const initial = name.trim().replace(/^ระบบ\s*/, "").charAt(0) || "⚙";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={name}
      className={`sp-card flex flex-col group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${layout.width}`}
    >
      <div className={`relative overflow-hidden bg-slate-100 ${layout.ratio}`}>
        {img ? (
          <img
            src={img}
            alt={name}
            loading="lazy"
            className={
              fit === "contain"
                ? "absolute inset-0 w-full h-full object-contain p-5 sm:p-6 bg-white transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                : "absolute inset-0 w-full h-full object-cover object-top transition-[object-position] duration-[4000ms] ease-in-out group-hover:object-bottom motion-reduce:transition-none"
            }
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center" style={{ background: `linear-gradient(135deg, ${c1} 0%, ${c2} 100%)` }}>
            <span aria-hidden className="absolute -right-6 -bottom-8 text-[7rem] leading-none text-white/10 select-none transition-transform duration-700 group-hover:rotate-45">
              ⚙
            </span>
            <span aria-hidden className="absolute -left-4 -top-6 w-20 h-20 rounded-full bg-white/10" />
            <span
              aria-hidden
              className="relative w-16 h-16 rounded-2xl bg-white/20 ring-1 ring-white/40 backdrop-blur-sm text-white grid place-items-center text-3xl font-bold shadow-lg transition-transform duration-300 group-hover:scale-110"
            >
              {initial}
            </span>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
      </div>
      <div className="flex-1 flex items-center gap-3 px-4 py-3 border-t border-slate-100">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-800 group-hover:text-brand-deep transition-colors line-clamp-2 leading-snug min-h-[2.75em]">{name}</p>
          {host && <p className="mt-0.5 text-xs text-slate-400 truncate">{host}</p>}
        </div>
        <span
          aria-hidden
          className="shrink-0 w-8 h-8 rounded-full bg-slate-100 text-slate-500 grid place-items-center text-sm transition-colors group-hover:bg-brand group-hover:text-white"
        >
          ↗
        </span>
      </div>
    </a>
  );
}

