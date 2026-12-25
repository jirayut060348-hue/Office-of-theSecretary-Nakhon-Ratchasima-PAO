import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getLang } from "@/lib/i18n-server";
import { getSiteSetting } from "@/lib/siteSettings";
import { pick, formatDate, type Lang } from "@/lib/i18n";
import { safeHref } from "@/lib/url";
import { deptName, deptNameEn } from "@/lib/departments";
import { rateLimit, clientIp } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const RATE_LIMIT = 30;
const RATE_WINDOW_MS = 60 * 1000;
const MAX_BODY_BYTES = 10 * 1024;

type Link = { label: string; href: string; external?: boolean };
export type ChatReply = { text: string; links?: Link[]; chips?: string[] };

const MAX_LEN = 200;

const T = {
  th: {
    hello: "สวัสดีครับ 👋 ผมเป็นผู้ช่วยอัตโนมัติของเว็บไซต์ พิมพ์สิ่งที่ต้องการ หรือเลือกหัวข้อด้านล่างได้เลยครับ",
    news: "ข่าวประชาสัมพันธ์ล่าสุดครับ",
    activities: "กิจกรรมล่าสุดครับ",
    documents: "ดาวน์โหลดเอกสาร แบบฟอร์ม และรายงานได้ที่หน้าเอกสารดาวน์โหลด ค้นหาและกรองตามหมวดได้ครับ",
    eservice: "บริการออนไลน์ (E-Service) ที่เปิดให้ใช้งานครับ",
    systems: "ระบบสารสนเทศออนไลน์ครับ (เปิดในแท็บใหม่)",
    complaint: "ร้องเรียน/ร้องทุกข์ได้ทางระบบออนไลน์ หรือติดต่อสำนักงานโดยตรงครับ",
    personnel: "ดูทำเนียบบุคลากร หรือเลือกฝ่ายที่ต้องการครับ",
    dept: "หน้าของฝ่ายนี้มีกิจกรรม เอกสาร และระบบที่ฝ่ายดูแลครับ",
    contact: "ข้อมูลติดต่อสำนักงานครับ",
    login: "สำหรับเจ้าหน้าที่: เข้าสู่ระบบจัดการเว็บไซต์ได้ที่นี่ครับ",
    policy: "นโยบายและเงื่อนไขการใช้งานเว็บไซต์ครับ",
    thanks: "ยินดีครับ 😊 มีอะไรให้ช่วยอีกพิมพ์มาได้เลยครับ",
    found: (n: number) => `พบ ${n} รายการที่เกี่ยวข้องครับ`,
    notFound: "ขออภัยครับ ไม่พบข้อมูลที่ตรงกับคำค้น ลองใช้คำอื่น หรือเลือกหัวข้อด้านล่างครับ",
    tooLong: "ข้อความยาวเกินไปครับ ลองพิมพ์ให้สั้นลงนะครับ",
    busy: "มีการใช้งานถี่เกินไป กรุณารอสักครู่แล้วลองใหม่อีกครั้งครับ",
    all: "ดูทั้งหมด",
    phone: "โทร",
    email: "อีเมล",
    address: "ที่อยู่",
    hours: "เวลาทำการ",
    noContact: "ดูข้อมูลติดต่อได้ที่ท้ายหน้าแรกครับ",
    chips: ["ข่าวล่าสุด", "กิจกรรม", "เอกสารดาวน์โหลด", "บริการออนไลน์", "ร้องเรียน", "ฝ่ายต่าง ๆ", "ติดต่อเรา"],
  },
  en: {
    hello: "Hello 👋 I'm the site's automatic assistant. Type what you need or pick a topic below.",
    news: "Latest news",
    activities: "Latest activities",
    documents: "Download documents, forms and reports on the Documents page — searchable and filterable by category.",
    eservice: "Available online services (E-Service)",
    systems: "Online information systems (open in a new tab)",
    complaint: "You can file a complaint through the online system or contact the office directly.",
    personnel: "See our personnel directory or choose a department.",
    dept: "This department's page shows its activities, documents and systems.",
    contact: "Office contact information",
    login: "For staff: sign in to manage the website here.",
    policy: "Website policies",
    thanks: "You're welcome 😊 Anything else?",
    found: (n: number) => `Found ${n} related item(s).`,
    notFound: "Sorry, nothing matched. Try other words or pick a topic below.",
    tooLong: "Your message is too long — please shorten it.",
    busy: "Too many requests. Please wait a moment and try again.",
    all: "See all",
    phone: "Phone",
    email: "Email",
    address: "Address",
    hours: "Office hours",
    noContact: "Contact details are at the bottom of the home page.",
    chips: ["Latest news", "Activities", "Documents", "Online services", "Complaint", "Departments", "Contact us"],
  },
};

const INTENTS: { key: string; words: string[] }[] = [
  { key: "thanks", words: ["ขอบคุณ", "thank", "thx"] },
  { key: "hello", words: ["สวัสดี", "หวัดดี", "hello", "hi ", "เริ่มต้น", "ช่วยอะไรได้", "help", "เมนู"] },
  { key: "complaint", words: ["ร้องเรียน", "ร้องทุกข์", "แจ้งปัญหา", "complain"] },
  { key: "login", words: ["เข้าสู่ระบบ", "ล็อกอิน", "login", "log in", "sign in", "หลังบ้าน", "admin"] },
  { key: "contact", words: ["ติดต่อ", "เบอร์", "โทร", "อีเมล", "ที่อยู่", "ที่ตั้ง", "แผนที่", "เวลาทำการ", "เปิดกี่โมง", "contact", "phone", "email", "address", "hours"] },
  { key: "policy", words: ["นโยบาย", "ความเป็นส่วนตัว", "เงื่อนไข", "privacy", "terms", "policy"] },
  { key: "systems", words: ["ระบบสารสนเทศ", "cctv", "กล้อง", "สารบรรณ", "จองห้อง", "ห้องประชุม", "system"] },
  { key: "eservice", words: ["บริการออนไลน์", "e-service", "eservice", "อีเซอร์วิส", "ยื่นคำร้อง", "คำร้อง", "บริการ", "service"] },
  { key: "documents", words: ["เอกสาร", "ดาวน์โหลด", "แบบฟอร์ม", "ฟอร์ม", "ไฟล์", "pdf", "รายงาน", "document", "download", "form"] },
  { key: "personnel", words: ["บุคลากร", "ทำเนียบ", "เจ้าหน้าที่", "หัวหน้า", "โครงสร้าง", "ฝ่ายต่าง", "ฝ่าย", "personnel", "staff", "department"] },
  { key: "activities", words: ["กิจกรรม", "activit", "event"] },
  { key: "news", words: ["ข่าว", "ประกาศ", "ประชาสัมพันธ์", "news", "announce"] },
];

function detectIntent(q: string): string | null {
  const s = ` ${q.toLowerCase()} `;
  for (const it of INTENTS) if (it.words.some((w) => s.includes(w))) return it.key;
  return null;
}

function searchTerm(q: string): string {
  return q
    .replace(/(อยาก|ต้องการ|ขอ|หา|ค้นหา|ดู|ที่ไหน|ยังไง|อย่างไร|ได้ไหม|ไหม|หน่อย|ครับ|ค่ะ|คะ|นะ|เกี่ยวกับ|เรื่อง|search|find|where|how|please)/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function departments(lang: Lang) {
  const rows = await prisma.personnel.findMany({
    where: { isActive: true, isLead: false },
    orderBy: { sortOrder: "asc" },
    select: { id: true, position: true, positionEn: true },
  });
  return rows.map((d) => ({ id: d.id, name: (lang === "en" && deptNameEn(d.positionEn)) || deptName(d.position) }));
}

async function reply(q: string, lang: Lang): Promise<ChatReply> {
  const L = T[lang];
  const chips = L.chips;
  if (q.length > MAX_LEN) return { text: L.tooLong, chips };

  const depts = await departments(lang);
  const lower = q.toLowerCase();
  const dept = depts.find((d) => lower.includes(d.name.toLowerCase()) || lower.includes(d.name.replace(/^ฝ่าย/, "").toLowerCase()));
  if (dept && dept.name.replace(/^ฝ่าย/, "").length > 2) {
    return { text: L.dept, links: [{ label: dept.name, href: `/departments/${dept.id}` }, { label: `👥 ${lang === "en" ? "Personnel structure" : "โครงสร้างบุคลากร"}`, href: `/personnel/${dept.id}` }], chips };
  }

  const intent = detectIntent(q);
  if (intent === "news" || intent === "activities") {
    const term = searchTerm(q);
    const words = INTENTS.find((it) => it.key === intent)!.words;
    const rest = words
      .reduce((s, w) => (/^[a-z]/.test(w) ? s.replace(new RegExp(`\\S*${w}\\S*`, "g"), " ") : s.split(w).join(" ")), term.toLowerCase())
      .replace(GENERIC_WORDS, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (rest.length >= 2) {
      const full = await findContent(term, lang);
      const hits = full.length ? full : await findContent(rest, lang);
      if (hits.length) return { text: L.found(hits.length), links: hits, chips };
    }
  }

  switch (intent) {
    case "hello":
      return { text: L.hello, chips };
    case "thanks":
      return { text: L.thanks, chips };
    case "news": {
      const rows = await prisma.news.findMany({ where: { isActive: true }, orderBy: { publishedAt: "desc" }, take: 3 });
      return {
        text: L.news,
        links: [
          ...rows.map((n) => ({ label: `📰 ${pick(lang, n.title, n.titleEn)} (${formatDate(n.publishedAt, lang)})`, href: `/news/${n.id}` })),
          { label: `${L.all} →`, href: "/news" },
        ],
        chips,
      };
    }
    case "activities": {
      const rows = await prisma.activity.findMany({
        where: { isActive: true },
        orderBy: [{ eventDate: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
        take: 3,
      });
      return {
        text: L.activities,
        links: [
          ...rows.map((a) => ({ label: `📷 ${pick(lang, a.title, a.titleEn)}`, href: `/activities/${a.id}` })),
          { label: `${L.all} →`, href: "/activities" },
        ],
        chips,
      };
    }
    case "documents": {
      const term = searchTerm(q).replace(/(เอกสาร|ดาวน์โหลด|แบบฟอร์ม|ฟอร์ม|ไฟล์|document|download|form)/gi, "").trim();
      const rows = term.length >= 2
        ? await prisma.document.findMany({
            where: { isActive: true, OR: [{ title: { contains: term, mode: "insensitive" } }, { titleEn: { contains: term, mode: "insensitive" } }, { category: { contains: term, mode: "insensitive" } }] },
            orderBy: { publishedAt: "desc" },
            take: 5,
          })
        : [];
      return {
        text: rows.length ? L.found(rows.length) : L.documents,
        links: [
          ...rows.map((d) => ({ label: `📄 ${pick(lang, d.title, d.titleEn)}`, href: safeHref(d.fileUrl) ?? "/documents", external: true })),
          { label: `📂 ${lang === "en" ? "Documents page" : "หน้าเอกสารดาวน์โหลด"}`, href: "/documents" },
        ],
        chips,
      };
    }
    case "eservice": {
      const rows = await prisma.eService.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, take: 6 });
      return {
        text: L.eservice,
        links: [
          ...rows.map((e) => {
            const href = safeHref(e.serviceUrl);
            const ok = !!href && href !== "#";
            return { label: `${e.icon} ${pick(lang, e.title, e.titleEn)}`, href: ok ? href! : "/eservice", external: ok && /^https?:/i.test(href!) };
          }),
          { label: `${L.all} →`, href: "/eservice" },
        ],
        chips,
      };
    }
    case "systems":
    case "complaint": {
      const rows = await prisma.onlineSystem.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
      const intent = detectIntent(q);
      const words = (intent === "complaint" ? ["ร้องเรียน", "ร้องทุกข์", "complain"] : ["cctv", "กล้อง", "สารบรรณ", "จองห้อง", "ห้องประชุม"]).filter(
        (w) => intent === "complaint" || lower.includes(w),
      );
      const matched = rows.filter((s) => words.some((w) => `${s.name} ${s.nameEn ?? ""}`.toLowerCase().includes(w)));
      const list = matched.length ? matched : intent === "complaint" ? [] : rows;
      return {
        text: intent === "complaint" ? L.complaint : L.systems,
        links: [
          ...list.flatMap((s) => {
            const href = safeHref(s.systemUrl);
            return href && href !== "#" ? [{ label: `⚙ ${pick(lang, s.name, s.nameEn)}`, href, external: true }] : [];
          }),
          ...(intent === "complaint" ? [{ label: `☎ ${T[lang].chips[6]}`, href: "/#contact" }] : []),
        ],
        chips,
      };
    }
    case "personnel":
      return {
        text: L.personnel,
        links: [
          { label: `👥 ${lang === "en" ? "Personnel directory" : "ทำเนียบบุคลากร"}`, href: "/personnel" },
          ...depts.map((d) => ({ label: `🏢 ${d.name}`, href: `/departments/${d.id}` })),
        ],
        chips,
      };
    case "contact": {
      const s = await getSiteSetting();
      const lines = [
        s?.phone && `☎ ${L.phone}: ${s.phone}`,
        s?.email && `✉ ${L.email}: ${s.email}`,
        pick(lang, s?.address, s?.addressEn) && `📍 ${L.address}: ${pick(lang, s?.address, s?.addressEn)}`,
        pick(lang, s?.officeHours, s?.officeHoursEn) && `🕗 ${L.hours}: ${pick(lang, s?.officeHours, s?.officeHoursEn)}`,
      ].filter(Boolean);
      return {
        text: lines.length ? `${L.contact}\n${lines.join("\n")}` : L.noContact,
        links: [
          ...(s?.phone ? [{ label: `☎ ${s.phone}`, href: `tel:${s.phone.replace(/[^\d+]/g, "")}` }] : []),
          { label: lang === "en" ? "📍 Map & contact" : "📍 แผนที่และช่องทางติดต่อ", href: "/#contact" },
        ],
        chips,
      };
    }
    case "login":
      return { text: L.login, links: [{ label: lang === "en" ? "🔐 Staff login" : "🔐 เข้าสู่ระบบจัดการ", href: "/login" }], chips };
    case "policy":
      return {
        text: L.policy,
        links: [
          { label: lang === "en" ? "Privacy policy" : "นโยบายความเป็นส่วนตัว", href: "/privacy-policy" },
          { label: lang === "en" ? "Terms of service" : "เงื่อนไขการใช้งาน", href: "/terms-of-service" },
        ],
        chips,
      };
  }

  const term = searchTerm(q);
  if (term.length >= 2) {
    const links = await findContent(term, lang);
    if (links.length) return { text: L.found(links.length), links, chips };
  }
  return { text: L.notFound, chips };
}

const GENERIC_WORDS = /(ล่าสุด|ทั้งหมด|อัปเดต|อัพเดท|\blatest\b|\brecent\b|\bupdates?\b|\ball\b)/gi;

async function findContent(term: string, lang: Lang): Promise<Link[]> {
  const like = (field: string) => ({ [field]: { contains: term, mode: "insensitive" as const } });
  const [news, acts, docs, svcs] = await Promise.all([
    prisma.news.findMany({ where: { isActive: true, OR: [like("title"), like("titleEn")] }, orderBy: { publishedAt: "desc" }, take: 3 }),
    prisma.activity.findMany({ where: { isActive: true, OR: [like("title"), like("titleEn")] }, orderBy: { createdAt: "desc" }, take: 3 }),
    prisma.document.findMany({ where: { isActive: true, OR: [like("title"), like("titleEn")] }, orderBy: { publishedAt: "desc" }, take: 3 }),
    prisma.eService.findMany({ where: { isActive: true, OR: [like("title"), like("titleEn"), like("description")] }, take: 3 }),
  ]);
  return [
    ...svcs.map((e) => {
      const href = safeHref(e.serviceUrl);
      const ok = !!href && href !== "#";
      return { label: `${e.icon} ${pick(lang, e.title, e.titleEn)}`, href: ok ? href! : "/eservice", external: ok && /^https?:/i.test(href!) };
    }),
    ...news.map((n) => ({ label: `📰 ${pick(lang, n.title, n.titleEn)}`, href: `/news/${n.id}` })),
    ...acts.map((a) => ({ label: `📷 ${pick(lang, a.title, a.titleEn)}`, href: `/activities/${a.id}` })),
    ...docs.map((d) => ({ label: `📄 ${pick(lang, d.title, d.titleEn)}`, href: safeHref(d.fileUrl) ?? "/documents", external: true })),
  ];
}

export async function POST(req: Request) {
  let lang: Lang = "th";
  try {
    lang = await getLang();

    const rl = rateLimit(`chat:${clientIp(req.headers)}`, RATE_LIMIT, RATE_WINDOW_MS);
    if (!rl.ok) {
      return NextResponse.json({ text: T[lang].busy, chips: T[lang].chips } satisfies ChatReply, {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfter) },
      });
    }

    const len = Number(req.headers.get("content-length") || 0);
    if (len > MAX_BODY_BYTES) {
      return NextResponse.json({ text: T[lang].tooLong, chips: T[lang].chips } satisfies ChatReply, { status: 413 });
    }

    const body = (await req.json().catch(() => ({}))) as { message?: unknown };
    const q = typeof body.message === "string" ? body.message.trim() : "";
    if (!q) return NextResponse.json({ text: T[lang].hello, chips: T[lang].chips } satisfies ChatReply);
    return NextResponse.json(await reply(q, lang));
  } catch {
    return NextResponse.json({ text: T[lang].notFound, chips: T[lang].chips } satisfies ChatReply);
  }
}
