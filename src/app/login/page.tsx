"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

const REMEMBER_KEY = "sp-remember-username";

const input =
  "w-full pl-10 pr-3 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#e06c12] focus:border-[#e06c12]";

/** อนุญาตให้กลับไปเฉพาะหน้าในเว็บเดียวกัน (กัน open redirect) */
function safeCallback(url: string | null): string {
  if (!url) return "/admin";
  try {
    const u = new URL(url, window.location.origin);
    if (u.origin !== window.location.origin) return "/admin";
    return u.pathname.startsWith("/admin") ? u.pathname + u.search : "/admin";
  } catch {
    return "/admin";
  }
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [username, setUsername] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const pwRef = useRef<HTMLInputElement>(null);

  // โหลดชื่อผู้ใช้ที่จำไว้ (เก็บในเบราว์เซอร์นี้เท่านั้น — ไม่เก็บรหัสผ่าน)
  useEffect(() => {
    const saved = localStorage.getItem(REMEMBER_KEY);
    if (saved) {
      setUsername(saved);
      setRemember(true);
      pwRef.current?.focus();
    }
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const user = username.trim();

    const res = await signIn("credentials", {
      username: user,
      password: String(form.get("password")),
      redirect: false,
    });

    if (res?.error) {
      setLoading(false);
      setError(
        res.code === "locked"
          ? "เข้าสู่ระบบผิดหลายครั้งเกินไป บัญชีถูกล็อกชั่วคราว 15 นาที กรุณาลองใหม่ภายหลัง"
          : "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง",
      );
      pwRef.current?.select();
      return;
    }

    if (remember) localStorage.setItem(REMEMBER_KEY, user);
    else localStorage.removeItem(REMEMBER_KEY);

    router.push(safeCallback(params.get("callbackUrl")));
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate={false}>
      <div>
        <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-1">ชื่อผู้ใช้</label>
        <div className="relative">
          <span aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">👤</span>
          <input
            id="username"
            name="username"
            required
            autoFocus
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={input}
            placeholder="ชื่อผู้ใช้ หรืออีเมล"
          />
        </div>
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">รหัสผ่าน</label>
        <div className="relative">
          <span aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔒</span>
          <input
            ref={pwRef}
            id="password"
            name="password"
            type={showPw ? "text" : "password"}
            required
            autoComplete="current-password"
            className={`${input} pr-16`}
            placeholder="รหัสผ่าน"
          />
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-[#b4560c] px-2 py-1"
            aria-label={showPw ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
          >
            {showPw ? "ซ่อน" : "แสดง"}
          </button>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-600 select-none">
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
          className="w-4 h-4 accent-[#e06c12]"
        />
        จำชื่อผู้ใช้
      </label>

      {error && (
        <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          ⚠ {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-lg sp-gradient text-white font-semibold shadow hover:opacity-95 disabled:opacity-60"
      >
        {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen sp-hero flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="ตราสัญลักษณ์ องค์การบริหารส่วนจังหวัดนครราชสีมา"
              className="w-20 h-20 mx-auto mb-3 object-contain"
            />
            <h1 className="text-xl font-bold text-slate-800">เข้าสู่ระบบ</h1>
            <p className="text-sm text-slate-500 mt-1">บริหารจัดการเว็บไซต์</p>
            <p className="text-xs text-slate-400 mt-0.5">สำนักปลัด อบจ.นครราชสีมา</p>
          </div>

          {/* useSearchParams ต้องอยู่ใน Suspense */}
          <Suspense fallback={<div className="h-64" />}>
            <LoginForm />
          </Suspense>
        </div>

        <div className="text-center mt-5">
          <Link href="/" className="text-sm text-white/90 hover:text-white hover:underline">
            ← กลับหน้าหลัก
          </Link>
        </div>
      </div>
    </main>
  );
}
