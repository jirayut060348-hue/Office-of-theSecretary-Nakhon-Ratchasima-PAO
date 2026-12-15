"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type ChatLink = { label: string; href: string; external?: boolean };
type Msg = { from: "bot" | "user"; text: string; links?: ChatLink[] };
type Labels = { title: string; subtitle: string; open: string; close: string; placeholder: string; send: string; reset: string; error: string };

const STORE_KEY = "sp-chat-v1";

/**
 * ปุ่มแชทมุมขวาล่าง + หน้าต่างผู้ช่วยอัตโนมัติ (ตอบจาก /api/chat)
 * ไม่แสดงในหลังบ้าน/หน้า login · จำบทสนทนาไว้ระหว่างเปลี่ยนหน้า (sessionStorage ของแท็บนี้)
 */
export default function ChatWidget({ labels }: { labels: Labels }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [chips, setChips] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const hidden = pathname.startsWith("/admin") || pathname.startsWith("/login");

  // โหลดบทสนทนาเดิม
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORE_KEY);
      if (raw) {
        const s = JSON.parse(raw) as { msgs?: Msg[]; chips?: string[]; open?: boolean };
        if (Array.isArray(s.msgs)) setMsgs(s.msgs.slice(-40));
        if (Array.isArray(s.chips)) setChips(s.chips);
        if (s.open) setOpen(true);
      }
    } catch {}
  }, []);

  // บันทึกบทสนทนา
  useEffect(() => {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify({ msgs: msgs.slice(-40), chips, open }));
    } catch {}
  }, [msgs, chips, open]);

  // เปิดครั้งแรก → คำทักทาย
  useEffect(() => {
    if (open && msgs.length === 0 && !busy) void ask("", false);
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // เลื่อนลงข้อความล่าสุด
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy]);

  // Esc ปิด
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  async function ask(message: string, showUser = true) {
    const m = message.trim().slice(0, 200);
    if (showUser && !m) return;
    if (showUser) setMsgs((x) => [...x, { from: "user", text: m }]);
    setText("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: m }),
      });
      const data = (await res.json()) as { text: string; links?: ChatLink[]; chips?: string[] };
      setMsgs((x) => [...x, { from: "bot", text: data.text, links: data.links }]);
      if (data.chips) setChips(data.chips);
    } catch {
      setMsgs((x) => [...x, { from: "bot", text: labels.error }]);
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setMsgs([]);
    setChips([]);
    void ask("", false);
  }

  if (hidden) return null;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-3 print:hidden">
      {open && (
        <section
          role="dialog"
          aria-label={labels.title}
          className="w-[calc(100vw-2rem)] sm:w-[370px] h-[min(560px,calc(100vh-7rem))] flex flex-col rounded-2xl bg-white shadow-2xl ring-1 ring-black/10 overflow-hidden sp-anim-pop"
        >
          {/* หัวหน้าต่าง */}
          <header className="sp-gradient text-white px-4 py-3 flex items-center gap-3">
            <span aria-hidden className="w-9 h-9 rounded-full bg-white/20 grid place-items-center text-lg">🤖</span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="font-semibold">{labels.title}</p>
              <p className="text-xs text-white/80">{labels.subtitle}</p>
            </div>
            <button type="button" onClick={reset} title={labels.reset} aria-label={labels.reset} className="w-8 h-8 rounded-lg hover:bg-white/15 grid place-items-center">
              ↻
            </button>
            <button type="button" onClick={() => setOpen(false)} aria-label={labels.close} className="w-8 h-8 rounded-lg hover:bg-white/15 grid place-items-center text-lg">
              ✕
            </button>
          </header>

          {/* ข้อความ */}
          <div ref={listRef} className="flex-1 overflow-y-auto px-3 py-4 space-y-3 bg-slate-50" aria-live="polite">
            {msgs.map((m, i) =>
              m.from === "user" ? (
                <div key={i} className="flex justify-end">
                  <p className="max-w-[80%] rounded-2xl rounded-br-sm sp-gradient text-white px-3.5 py-2 text-sm whitespace-pre-line break-words">{m.text}</p>
                </div>
              ) : (
                <div key={i} className="flex gap-2 items-start">
                  <span aria-hidden className="w-7 h-7 shrink-0 rounded-full bg-cream-deep grid place-items-center text-sm">🤖</span>
                  <div className="max-w-[85%] space-y-2">
                    <p className="rounded-2xl rounded-tl-sm bg-white border border-line px-3.5 py-2 text-sm text-slate-700 whitespace-pre-line break-words">{m.text}</p>
                    {m.links && m.links.length > 0 && (
                      <div className="flex flex-col gap-1.5">
                        {m.links.map((l, j) =>
                          l.external || /^(https?:|tel:|mailto:)/i.test(l.href) ? (
                            <a
                              key={j}
                              href={l.href}
                              target={/^https?:/i.test(l.href) ? "_blank" : undefined}
                              rel="noopener noreferrer"
                              className="block rounded-lg border border-brand/40 bg-white px-3 py-1.5 text-sm text-brand-deep hover:bg-cream transition-colors break-words"
                            >
                              {l.label} {/^https?:/i.test(l.href) && <span aria-hidden className="text-slate-400">↗</span>}
                            </a>
                          ) : (
                            <Link
                              key={j}
                              href={l.href}
                              className="block rounded-lg border border-brand/40 bg-white px-3 py-1.5 text-sm text-brand-deep hover:bg-cream transition-colors break-words"
                            >
                              {l.label}
                            </Link>
                          ),
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ),
            )}
            {busy && (
              <div className="flex gap-2 items-center text-slate-400 text-sm" aria-label="...">
                <span aria-hidden className="w-7 h-7 rounded-full bg-cream-deep grid place-items-center text-sm">🤖</span>
                <span className="animate-pulse">● ● ●</span>
              </div>
            )}
          </div>

          {/* ปุ่มหัวข้อด่วน */}
          {chips.length > 0 && (
            <div className="px-3 py-2 flex gap-1.5 overflow-x-auto border-t border-line bg-white">
              {chips.map((c) => (
                <button
                  key={c}
                  type="button"
                  disabled={busy}
                  onClick={() => ask(c)}
                  className="shrink-0 rounded-full border border-slate-300 px-3 py-1 text-xs text-slate-600 hover:border-brand hover:text-brand-deep disabled:opacity-50"
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          {/* ช่องพิมพ์ */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!busy) void ask(text);
            }}
            className="flex gap-2 p-3 border-t border-line bg-white"
          >
            <input
              ref={inputRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={200}
              placeholder={labels.placeholder}
              aria-label={labels.placeholder}
              className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
            />
            <button type="submit" disabled={busy || !text.trim()} className="px-4 py-2 rounded-lg sp-gradient text-white text-sm font-medium disabled:opacity-50">
              {labels.send}
            </button>
          </form>
        </section>
      )}

      {/* ปุ่มลอย */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? labels.close : labels.open}
        title={open ? labels.close : labels.open}
        className="w-14 h-14 rounded-full sp-gradient text-white text-2xl shadow-xl ring-4 ring-white/70 grid place-items-center hover:scale-105 transition-transform"
      >
        {open ? "✕" : "💬"}
      </button>
    </div>
  );
}
