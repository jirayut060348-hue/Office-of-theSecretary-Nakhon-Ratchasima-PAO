import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, roleLabel, type SessionUser } from "@/lib/authz";
import { thaiDate } from "@/lib/date";

export const dynamic = "force-dynamic";

async function getData() {
  try {
    const [news, activities, personnel, documents, eservice, systems, agencies, users, latestNews, latestActivities] =
      await Promise.all([
        prisma.news.count(),
        prisma.activity.count(),
        prisma.personnel.count(),
        prisma.document.count(),
        prisma.eService.count(),
        prisma.onlineSystem.count(),
        prisma.agency.count(),
        prisma.user.count(),
        prisma.news.findMany({ orderBy: { updatedAt: "desc" }, take: 5, select: { id: true, title: true, publishedAt: true, isActive: true, updatedAt: true } }),
        prisma.activity.findMany({ orderBy: { updatedAt: "desc" }, take: 5, select: { id: true, title: true, eventDate: true, isActive: true, updatedAt: true } }),
      ]);
    return { counts: { news, activities, personnel, documents, eservice, systems, agencies, users }, latestNews, latestActivities };
  } catch {
    return {
      counts: { news: 0, activities: 0, personnel: 0, documents: 0, eservice: 0, systems: 0, agencies: 0, users: 0 },
      latestNews: [],
      latestActivities: [],
    };
  }
}

const CARDS = [
  { key: "news", label: "ข่าวประชาสัมพันธ์", href: "/admin/news", icon: "📰" },
  { key: "activities", label: "กิจกรรม", href: "/admin/activities", icon: "📷" },
  { key: "personnel", label: "บุคลากร", href: "/admin/personnel", icon: "👥" },
  { key: "documents", label: "เอกสาร", href: "/admin/documents", icon: "📄" },
  { key: "eservice", label: "E-Service", href: "/admin/eservice", icon: "💻", adminOnly: true },
  { key: "systems", label: "ระบบออนไลน์", href: "/admin/systems", icon: "⚙", adminOnly: true },
  { key: "agencies", label: "หน่วยงาน", href: "/admin/agencies", icon: "🏛" },
] as const;

const QUICK = [
  { href: "/admin/news/new", label: "เพิ่มข่าว", icon: "📰" },
  { href: "/admin/activities/new", label: "เพิ่มกิจกรรม", icon: "📷" },
  { href: "/admin/documents/new", label: "เพิ่มเอกสาร", icon: "📄" },
  { href: "/admin/personnel/new", label: "เพิ่มบุคลากร", icon: "👥" },
];

function Status({ on }: { on: boolean }) {
  return (
    <span className={`shrink-0 text-[11px] px-2 py-0.5 rounded-full ${on ? "text-green-700 bg-green-50" : "text-slate-500 bg-slate-100"}`}>
      {on ? "เผยแพร่" : "ซ่อน"}
    </span>
  );
}

function greeting() {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Bangkok", hour: "numeric" }).format(new Date()));
  return hour < 12 ? "สวัสดีตอนเช้า" : hour < 17 ? "สวัสดีตอนบ่าย" : "สวัสดีตอนเย็น";
}

/** แดชบอร์ดของสมาชิกฝ่าย — เห็นเฉพาะตัวเลข/รายการของฝ่ายตัวเอง */
async function MemberDashboard({ user }: { user: SessionUser }) {
  const deptId = user.departmentId;
  const where = { departmentId: deptId ?? "__none__" };
  const [activities, documents, systems, latest] = await Promise.all([
    prisma.activity.count({ where }),
    prisma.document.count({ where }),
    prisma.onlineSystem.count({ where }),
    prisma.activity.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: { id: true, title: true, eventDate: true, isActive: true },
    }),
  ]).catch(() => [0, 0, 0, []] as const);

  const cards = [
    { label: "กิจกรรมของฝ่าย", n: activities, href: "/admin/activities", icon: "📷", add: "/admin/activities/new" },
    { label: "เอกสารของฝ่าย", n: documents, href: "/admin/documents", icon: "📄", add: "/admin/documents/new" },
    { label: "ระบบที่ให้บริการ", n: systems, href: "/admin/systems", icon: "⚙", add: "/admin/systems/new" },
  ];

  return (
    <div className="space-y-8">
      <section className="sp-hero text-white rounded-2xl p-6 sm:p-8 shadow">
        <p className="text-white/80 text-sm">{greeting()} · {thaiDate(new Date())}</p>
        <h1 className="text-2xl font-bold mt-1">{user.name || user.email}</h1>
        <p className="text-white/85 text-sm mt-1">บทบาท: {roleLabel(user.role, user.departmentName)}</p>
        {deptId ? (
          <div className="flex flex-wrap gap-2 mt-5">
            {cards.map((c) => (
              <Link key={c.add} href={c.add} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-brand-deep text-sm font-semibold shadow-sm hover:bg-cream">
                <span aria-hidden>{c.icon}</span> + เพิ่ม{c.label.replace("ของฝ่าย", "").replace("ที่ให้บริการ", "")}
              </Link>
            ))}
            <Link href={`/departments/${deptId}`} target="_blank" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-white/60 text-white text-sm font-semibold hover:bg-white/10">
              ดูหน้าฝ่ายบนเว็บ ↗
            </Link>
          </div>
        ) : (
          <p className="mt-4 rounded-lg bg-white/15 px-4 py-3 text-sm">
            ⚠ บัญชีนี้ยังไม่ได้กำหนดฝ่าย จึงยังจัดการข้อมูลไม่ได้ — กรุณาติดต่อผู้ดูแลระบบ
          </p>
        )}
      </section>

      {deptId && (
        <>
          <section aria-label="สรุปจำนวนรายการของฝ่าย" className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            {cards.map((c) => (
              <Link key={c.href} href={c.href} className="group bg-white rounded-xl border border-line shadow-sm hover:shadow-md hover:border-brand transition p-5 flex items-center gap-3">
                <span aria-hidden className="w-11 h-11 rounded-full bg-cream-deep grid place-items-center text-xl shrink-0">{c.icon}</span>
                <span>
                  <span className="block text-2xl font-bold text-brand-deep leading-none">{c.n}</span>
                  <span className="block text-sm text-slate-500 mt-1">{c.label}</span>
                </span>
              </Link>
            ))}
          </section>

          <section className="bg-white rounded-xl border border-line shadow-sm">
            <div className="flex items-center justify-between px-5 py-3 border-b border-cream-deep">
              <h2 className="font-semibold text-slate-800">กิจกรรมของฝ่ายที่แก้ไขล่าสุด</h2>
              <Link href="/admin/activities" className="text-sm text-brand-deep hover:underline">ดูทั้งหมด →</Link>
            </div>
            {latest.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-400">ยังไม่มีรายการ</p>
            ) : (
              <ul className="divide-y divide-cream-deep">
                {latest.map((a) => (
                  <li key={a.id}>
                    <Link href={`/admin/activities/${a.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-cream-light">
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm text-slate-800 truncate">{a.title}</span>
                        <span className="block text-xs text-slate-400">{a.eventDate ? thaiDate(a.eventDate, "medium") : "ไม่ระบุวันที่"}</span>
                      </span>
                      <Status on={a.isActive} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default async function AdminDashboard() {
  const user = await getCurrentUser();
  if (user?.role === "MEMBER") return <MemberDashboard user={user} />;

  const { counts, latestNews, latestActivities } = await getData();
  const isAdmin = user?.role === "ADMIN";
  const greet = greeting();

  return (
    <div className="space-y-8">
      {/* ทักทาย */}
      <section className="sp-hero text-white rounded-2xl p-6 sm:p-8 shadow">
        <p className="text-white/80 text-sm">{greet} · {thaiDate(new Date())}</p>
        <h1 className="text-2xl font-bold mt-1">{user?.name || user?.email}</h1>
        <p className="text-white/85 text-sm mt-1">บทบาท: {user ? roleLabel(user.role, user.departmentName) : ""}</p>
        <div className="flex flex-wrap gap-2 mt-5">
          {QUICK.map((q) => (
            <Link key={q.href} href={q.href} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-brand-deep text-sm font-semibold shadow-sm hover:bg-cream">
              <span aria-hidden>{q.icon}</span> + {q.label}
            </Link>
          ))}
        </div>
      </section>

      {/* จำนวนเนื้อหา */}
      <section aria-label="สรุปจำนวนเนื้อหา">
        <h2 className="font-semibold text-slate-800 mb-3">ภาพรวมเนื้อหา</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {CARDS.filter((c) => isAdmin || !("adminOnly" in c)).map((c) => (
            <Link
              key={c.key}
              href={c.href}
              className="group bg-white rounded-xl border border-line shadow-sm hover:shadow-md hover:border-brand transition p-4 sm:p-5 flex items-center gap-3"
            >
              <span aria-hidden className="w-11 h-11 rounded-full bg-cream-deep grid place-items-center text-xl shrink-0 group-hover:scale-110 transition-transform">{c.icon}</span>
              <span className="min-w-0">
                <span className="block text-2xl font-bold text-brand-deep leading-none">{counts[c.key]}</span>
                <span className="block text-sm text-slate-500 mt-1 truncate">{c.label}</span>
              </span>
            </Link>
          ))}
          {isAdmin && (
            <Link
              href="/admin/users"
              className="group bg-white rounded-xl border border-amber-200 ring-1 ring-amber-100 shadow-sm hover:shadow-md transition p-4 sm:p-5 flex items-center gap-3"
            >
              <span aria-hidden className="w-11 h-11 rounded-full bg-amber-100 grid place-items-center text-xl shrink-0">🔑</span>
              <span>
                <span className="block text-2xl font-bold text-amber-600 leading-none">{counts.users}</span>
                <span className="block text-sm text-slate-500 mt-1">สมาชิก</span>
              </span>
            </Link>
          )}
        </div>
      </section>

      {/* แก้ไขล่าสุด */}
      <section className="grid lg:grid-cols-2 gap-6">
        {[
          { title: "ข่าวที่แก้ไขล่าสุด", all: "/admin/news", rows: latestNews.map((n) => ({ id: n.id, title: n.title, date: n.publishedAt, on: n.isActive, href: `/admin/news/${n.id}` })) },
          { title: "กิจกรรมที่แก้ไขล่าสุด", all: "/admin/activities", rows: latestActivities.map((a) => ({ id: a.id, title: a.title, date: a.eventDate, on: a.isActive, href: `/admin/activities/${a.id}` })) },
        ].map((box) => (
          <div key={box.title} className="bg-white rounded-xl border border-line shadow-sm">
            <div className="flex items-center justify-between px-5 py-3 border-b border-cream-deep">
              <h2 className="font-semibold text-slate-800">{box.title}</h2>
              <Link href={box.all} className="text-sm text-brand-deep hover:underline">ดูทั้งหมด →</Link>
            </div>
            {box.rows.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-400">ยังไม่มีรายการ</p>
            ) : (
              <ul className="divide-y divide-cream-deep">
                {box.rows.map((r) => (
                  <li key={r.id}>
                    <Link href={r.href} className="flex items-center gap-3 px-5 py-3 hover:bg-cream-light">
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm text-slate-800 truncate">{r.title}</span>
                        <span className="block text-xs text-slate-400">{r.date ? thaiDate(r.date, "medium") : "ไม่ระบุวันที่"}</span>
                      </span>
                      <Status on={r.on} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
