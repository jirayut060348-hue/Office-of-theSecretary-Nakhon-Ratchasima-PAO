"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

export type PopupItem = {
  id: string;
  version: number;
  title: string;
  imageUrl: string;
  linkUrl?: string;
  linkNewTab: boolean;
  showOn: string;
  frequency: string;
};

type Labels = { label: string; close: string };

const HIDE_KEY = (p: PopupItem) => `sp-popup-hide:${p.id}:${p.version}`;
const SEEN_KEY = (p: PopupItem) => `sp-popup-seen:${p.id}:${p.version}`;
const OPEN_DELAY = 400;

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(new Date());

function store(kind: "local" | "session", key: string, value?: string): string | null {
  try {
    const s = kind === "local" ? window.localStorage : window.sessionStorage;
    if (value === undefined) return s.getItem(key);
    s.setItem(key, value);
  } catch {
  }
  return null;
}

function shouldShow(p: PopupItem, pathname: string): boolean {
  if (p.showOn === "home" && pathname !== "/") return false;
  if (p.frequency === "daily" && store("local", HIDE_KEY(p)) === today()) return false;
  if (p.frequency === "session" && store("session", SEEN_KEY(p))) return false;
  return true;
}

export default function PopupModal({ popups, labels }: { popups: PopupItem[]; labels: Labels }) {
  const pathname = usePathname();
  const [items, setItems] = useState<PopupItem[]>([]);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const list = popups.filter((p) => shouldShow(p, pathname));
    setItems(list);
    setIndex(0);
    if (!list.length) return;
    const timer = window.setTimeout(() => {
      returnFocus.current = document.activeElement as HTMLElement | null;
      setOpen(true);
      for (const p of list) {
        if (p.frequency === "daily") store("local", HIDE_KEY(p), today());
        if (p.frequency === "session") store("session", SEEN_KEY(p), "1");
      }
    }, OPEN_DELAY);
    return () => window.clearTimeout(timer);
  }, [popups, pathname]);

  const closeAll = useCallback(() => {
    setOpen(false);
    returnFocus.current?.focus?.();
  }, []);

  const advance = useCallback(() => {
    if (index < items.length - 1) {
      setLoaded(false);
      setIndex(index + 1);
    } else closeAll();
  }, [index, items.length, closeAll]);

  useEffect(() => {
    if (!open) return;
    dialogRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeAll();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, closeAll]);

  if (!open || !items.length) return null;
  const cur = items[Math.min(index, items.length - 1)];
  const next = items[index + 1];

  const img = (
    <img
      key={cur.id}
      src={cur.imageUrl}
      alt={cur.title || labels.label}
      onLoad={() => setLoaded(true)}
      onError={() => setItems((list) => list.filter((p) => p.id !== cur.id))}
      className={`block max-w-[92vw] max-h-[88dvh] w-auto h-auto object-contain shadow-2xl transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
    />
  );

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={cur.title || labels.label}
      onClick={advance}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 cursor-pointer outline-none sp-popup-fade"
    >
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); closeAll(); }}
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-3 focus-visible:right-3 focus-visible:px-4 focus-visible:py-2 focus-visible:rounded-lg focus-visible:bg-white focus-visible:text-slate-800 focus-visible:text-sm"
      >
        ✕ {labels.close}
      </button>

      <div className="sp-popup-in">
        {cur.linkUrl ? (
          <a href={cur.linkUrl} {...(cur.linkNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {img}
          </a>
        ) : (
          img
        )}
      </div>

      {next && (
        <img src={next.imageUrl} alt="" aria-hidden className="hidden" />
      )}
    </div>
  );
}
