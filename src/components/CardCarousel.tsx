"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

const TEXT = {
  th: { prev: "ก่อนหน้า", next: "ถัดไป", page: "หน้า" },
  en: { prev: "Previous", next: "Next", page: "Page" },
};

export default function CardCarousel({ children, label, lang = "th", interval = 5000 }: { children: ReactNode; label: string; lang?: string; interval?: number }) {
  const track = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [edges, setEdges] = useState({ start: true, end: true });
  const [paused, setPaused] = useState(false);
  const t = lang === "en" ? TEXT.en : TEXT.th;

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const count = max > 2 ? Math.ceil(el.scrollWidth / el.clientWidth - 0.01) : 1;
    setPages(count);
    setPage(el.scrollLeft >= max - 2 ? count - 1 : Math.round(el.scrollLeft / el.clientWidth));
    setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 });
  }, []);

  const goTo = useCallback((i: number) => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: Math.min(max, Math.max(0, i * el.clientWidth)), behavior: "smooth" });
  }, []);

  const step = useCallback(
    (dir: 1 | -1) => {
      const el = track.current;
      if (!el) return;
      const max = el.scrollWidth - el.clientWidth;
      if (dir === 1 && el.scrollLeft >= max - 2) return goTo(0);
      if (dir === -1 && el.scrollLeft <= 2) return el.scrollTo({ left: max, behavior: "smooth" });
      el.scrollBy({ left: dir * el.clientWidth, behavior: "smooth" });
    },
    [goTo],
  );

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [measure]);

  useEffect(() => {
    if (paused || pages < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => step(1), interval);
    return () => window.clearInterval(id);
  }, [paused, pages, step, interval]);

  const scrollable = pages > 1;
  const mask = scrollable
    ? `linear-gradient(to right, ${edges.start ? "#000" : "transparent"} 0, #000 ${edges.start ? "0" : "48px"}, #000 calc(100% - ${edges.end ? "0px" : "48px"}), ${edges.end ? "#000" : "transparent"} 100%)`
    : undefined;

  const arrow =
    "absolute top-[38%] -translate-y-1/2 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white text-brand-deep shadow-lg ring-1 ring-black/5 grid place-items-center text-xl transition hover:bg-brand hover:text-white hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
    >
      <div
        ref={track}
        className={`flex gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory scroll-px-1 py-3 -my-3 px-1 -mx-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${scrollable ? "" : "justify-center"}`}
        style={mask ? { maskImage: mask, WebkitMaskImage: mask } : undefined}
      >
        {children}
      </div>

      {scrollable && (
        <>
          <button type="button" onClick={() => step(-1)} aria-label={t.prev} className={`${arrow} -left-2 sm:-left-5`}>
            ‹
          </button>
          <button type="button" onClick={() => step(1)} aria-label={t.next} className={`${arrow} -right-2 sm:-right-5`}>
            ›
          </button>
          <div className="mt-6 flex items-center justify-center gap-2">
            {Array.from({ length: pages }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`${t.page} ${i + 1}`}
                aria-current={i === page}
                className={`h-2.5 rounded-full transition-all duration-300 ${i === page ? "w-8 bg-brand" : "w-2.5 bg-slate-300 hover:bg-slate-400"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
