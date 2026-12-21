/**
 * ข้อความหน้าเว็บสาธารณะ 2 ภาษา (ไทย / อังกฤษ)
 * - ภาษาเริ่มต้น + การแสดงปุ่มสลับภาษา ตั้งได้จากหลังบ้าน → ตั้งค่าเว็บ → ภาษา
 * - เนื้อหาจากฐานข้อมูลใช้ฟิลด์ *En เมื่อเลือกภาษาอังกฤษ (ว่าง → ใช้ภาษาไทยแทน)
 * ไฟล์นี้ใช้ได้ทั้งฝั่ง server และ client
 */
import { TH_TZ } from "./date";

export type Lang = "th" | "en";
export const LANGS: Lang[] = ["th", "en"];
export const LANG_COOKIE = "lang";

export function isLang(v: unknown): v is Lang {
  return v === "th" || v === "en";
}

const th = {
  // ทั่วไป
  home: "หน้าหลัก",
  homeMenu: "หน้าแรก",
  detail: "รายละเอียด",
  readMore: "อ่านต่อ",
  viewDetail: "ดูรายละเอียด",
  viewAll: "ดูทั้งหมด",
  noImage: "ไม่มีรูปภาพ",
  photos: "รูป",
  imageNo: "ภาพที่",
  prev: "ก่อนหน้า",
  next: "ถัดไป",
  pagination: "เปลี่ยนหน้า",
  items: "รายการ",
  found: "พบ",
  searchResult: "ผลการค้นหา",
  keyword: "คำค้น",
  // เมนู / ส่วนหัว
  mainMenu: "เมนูหลัก",
  openMenu: "เปิดเมนู",
  closeMenu: "ปิดเมนู",
  login: "เข้าสู่ระบบ",
  loginStaff: "เข้าสู่ระบบ (เจ้าหน้าที่)",
  language: "ภาษา",
  // hero
  welcome: "ยินดีต้อนรับสู่เว็บไซต์",
  useOnline: "ใช้บริการออนไลน์",
  latestNews: "ข่าวล่าสุด",
  quickLinks: "ทางลัดบริการ",
  stats: "ข้อมูลสถิติ",
  // หมวด
  news: "ข่าวประชาสัมพันธ์",
  newsLatest: "ข่าวประชาสัมพันธ์ล่าสุด",
  newsAll: "ดูข่าวทั้งหมด",
  newsNone: "ยังไม่มีข่าวประชาสัมพันธ์",
  newsDesc: "ประกาศ ข่าวสาร และความเคลื่อนไหวของสำนักปลัด อบจ.นครราชสีมา",
  newsTotal: "ข่าวทั้งหมด",
  newsNotFound: "ไม่พบข่าวตามเงื่อนไขที่เลือก",
  newsSearch: "ค้นหาหัวข้อข่าว",
  newsSearchAria: "ค้นหาข่าว",
  newsWord: "ข่าว",
  newsOther: "ข่าวอื่น ๆ",
  newsBack: "กลับไปหน้าข่าวทั้งหมด",
  newsGallery: "ภาพประกอบ",
  newsMissing: "ไม่พบข่าว",
  activities: "กิจกรรม",
  activitiesLatest: "กิจกรรมล่าสุด",
  activitiesAll: "ดูกิจกรรมทั้งหมด",
  activitiesNone: "ยังไม่มีกิจกรรม",
  activitiesDesc: "ภาพกิจกรรมและการดำเนินงานต่าง ๆ ของสำนักปลัด อบจ.นครราชสีมา",
  activitiesTotal: "กิจกรรมทั้งหมด",
  activitiesNotFound: "ไม่พบกิจกรรมตามเงื่อนไขที่เลือก",
  activitiesSearch: "ค้นหาชื่อกิจกรรม / สถานที่",
  activitiesSearchAria: "ค้นหากิจกรรม",
  activitiesOther: "กิจกรรมอื่น ๆ",
  activitiesBack: "กลับไปหน้ากิจกรรมทั้งหมด",
  activitiesGallery: "ภาพกิจกรรม",
  activitiesMissing: "ไม่พบกิจกรรม",
  systems: "ระบบสารสนเทศ Online",
  systemsNone: "ยังไม่มีระบบออนไลน์",
  agencies: "หน่วยงานที่เกี่ยวข้อง",
  agenciesNone: "ยังไม่มีหน่วยงานที่เกี่ยวข้อง",
  eservice: "E-Service",
  eserviceTitle: "E-Service บริการออนไลน์",
  eserviceDesc: "ยื่นคำร้อง แจ้งเรื่อง และใช้บริการของหน่วยงานผ่านระบบออนไลน์",
  eserviceNone: "ยังไม่มีบริการออนไลน์",
  eserviceUse: "เข้าใช้บริการ",
  documents: "เอกสารดาวน์โหลด",
  documentsDesc: "แบบฟอร์ม ประกาศ แผนงาน และเอกสารเผยแพร่ของหน่วยงาน",
  documentsNone: "ยังไม่มีเอกสาร",
  documentsAll: "ทั้งหมด",
  documentsNotFound: "ไม่พบเอกสารในหมวดนี้",
  documentsCategory: "หมวด",
  download: "ดาวน์โหลด",
  personnel: "ทำเนียบบุคลากร",
  personnelDesc: "โครงสร้างบุคลากรสำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา",
  personnelNone: "ยังไม่มีข้อมูลบุคลากร",
  personnelAll: "บุคลากรทั้งหมด",
  deptStructures: "ฝ่ายต่าง ๆ ในสำนักปลัด",
  chatTitle: "ผู้ช่วยอัตโนมัติ",
  chatSubtitle: "ถามเรื่องบริการ เอกสาร ข่าว หรือการติดต่อ",
  chatOpen: "เปิดผู้ช่วยแชท",
  chatClose: "ปิดผู้ช่วยแชท",
  chatPlaceholder: "พิมพ์คำถาม เช่น ขอแบบฟอร์ม",
  chatSend: "ส่ง",
  chatReset: "เริ่มบทสนทนาใหม่",
  chatError: "ขออภัย เชื่อมต่อไม่สำเร็จ ลองใหม่อีกครั้งครับ",
  deptHead: "หัวหน้าฝ่าย",
  deptViewStructure: "ดูโครงสร้างบุคลากร",
  deptActivities: "กิจกรรมของฝ่าย",
  deptActivitiesNone: "ยังไม่มีกิจกรรมของฝ่ายนี้",
  deptDocuments: "เอกสารที่เกี่ยวข้อง",
  deptDocumentsNone: "ยังไม่มีเอกสารของฝ่ายนี้",
  deptSystems: "ระบบที่ให้บริการ",
  deptSystemsNone: "ยังไม่มีระบบของฝ่ายนี้",
  deptPostedBy: "ลงโดย",
  deptTeam: "บุคลากรในฝ่าย",
  deptTeamNone: "ยังไม่มีรายชื่อบุคลากรของฝ่ายนี้",
  deptPeople: "บุคลากร",
  deptOthers: "ฝ่ายอื่น ๆ ในสำนักปลัด",
  deptSoon: "ข้อมูลจะแสดงที่นี่เมื่อฝ่ายเพิ่มเข้ามาในระบบ",
  deptSubtitle: "สำนักปลัดองค์การบริหารส่วนจังหวัดนครราชสีมา",
  deptMoreActivities: "ดูกิจกรรมทั้งหมดของสำนักปลัด",
  orgStructure: "โครงสร้างหน่วยงาน",
  orgBack: "กลับไปทำเนียบบุคลากร",
  orgZoom: "คลิกที่รูปเพื่อดูขนาดเต็ม",
  contact: "ติดต่อเรา",
  contactShort: "ติดต่อ",
  contactAll: "ดูช่องทางติดต่อทั้งหมด",
  address: "ที่อยู่",
  phone: "โทรศัพท์",
  email: "อีเมล",
  officeHours: "เวลาทำการ",
  facebookFollow: "ติดตามเราบน Facebook",
  mapTitle: "แผนที่สำนักปลัด อบจ.นครราชสีมา",
  mapHint: "ดูตำแหน่งที่ตั้งของสำนักงานบน Google Maps",
  mapOpen: "เปิดแผนที่",
  // ท้ายเว็บ
  footerLinks: "ลิงก์ท้ายเว็บ",
  quickMenu: "เมนูลัด",
  rightsReserved: "สงวนลิขสิทธิ์",
  privacy: "นโยบายความเป็นส่วนตัว",
  terms: "เงื่อนไขการใช้งาน",
  adminLogin: "เข้าสู่ระบบจัดการ",
  updatedAt: "ปรับปรุงล่าสุด",
  // ตัวกรองวันที่
  filterDay: "วัน",
  filterMonth: "เดือน",
  filterYear: "ปี (พ.ศ.)",
  filterAllDays: "ทุกวัน",
  filterAllMonths: "ทุกเดือน",
  filterAllYears: "ทุกปี",
  filterPlaceholder: "พิมพ์คำค้น แล้วกด Enter",
  filterHint: "เลือกปีก่อน แล้วจึงเลือกเดือนและวันได้ ผลลัพธ์จะแสดงทันที",
  filterClear: "ล้างตัวกรอง",
  filterOnDay: "วันที่",
  filterInMonth: "เดือน",
  filterInYear: "ปี",
  dbOffline: "ยังเชื่อมต่อฐานข้อมูลไม่ได้ — กำลังแสดงข้อมูลตัวอย่าง",
  // ป๊อปอัพประกาศ
  popupLabel: "ประกาศ",
  popupClose: "ปิด",
  popupDontShow: "ไม่ต้องแสดงอีกวันนี้",
  popupNext: "ถัดไป",
  popupPrev: "ก่อนหน้า",
  popupDetails: "ดูรายละเอียด",
  popupGoTo: "ไปที่ประกาศที่",
};

export type Dict = typeof th;

const en: Dict = {
  home: "Home",
  homeMenu: "Home",
  detail: "Detail",
  readMore: "Read more",
  viewDetail: "View details",
  viewAll: "View all",
  noImage: "No image",
  photos: "photos",
  imageNo: "image",
  prev: "Previous",
  next: "Next",
  pagination: "Pagination",
  items: "items",
  found: "found",
  searchResult: "Search results",
  keyword: "keyword",
  mainMenu: "Main menu",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  login: "Log in",
  loginStaff: "Log in (staff)",
  language: "Language",
  welcome: "Welcome to our website",
  useOnline: "Online services",
  latestNews: "Latest news",
  quickLinks: "Quick links",
  stats: "Statistics",
  news: "News",
  newsLatest: "Latest News",
  newsAll: "All news",
  newsNone: "No news yet",
  newsDesc: "Announcements, news and updates from our office",
  newsTotal: "All news",
  newsNotFound: "No news matches the selected filters",
  newsSearch: "Search news titles",
  newsSearchAria: "Search news",
  newsWord: "news",
  newsOther: "More news",
  newsBack: "Back to all news",
  newsGallery: "Gallery",
  newsMissing: "News not found",
  activities: "Activities",
  activitiesLatest: "Latest Activities",
  activitiesAll: "All activities",
  activitiesNone: "No activities yet",
  activitiesDesc: "Photos of our activities and operations",
  activitiesTotal: "All activities",
  activitiesNotFound: "No activities match the selected filters",
  activitiesSearch: "Search activity name / location",
  activitiesSearchAria: "Search activities",
  activitiesOther: "More activities",
  activitiesBack: "Back to all activities",
  activitiesGallery: "Activity photos",
  activitiesMissing: "Activity not found",
  systems: "Online Information Systems",
  systemsNone: "No online systems yet",
  agencies: "Related Agencies",
  agenciesNone: "No related agencies yet",
  eservice: "E-Service",
  eserviceTitle: "E-Service",
  eserviceDesc: "Submit requests and use our services online",
  eserviceNone: "No online services yet",
  eserviceUse: "Open service",
  documents: "Downloads",
  documentsDesc: "Forms, announcements, plans and published documents",
  documentsNone: "No documents yet",
  documentsAll: "All",
  documentsNotFound: "No documents in this category",
  documentsCategory: "Category",
  download: "Download",
  personnel: "Personnel",
  personnelDesc: "Our organization's personnel structure",
  personnelNone: "No personnel information yet",
  personnelAll: "All personnel",
  deptStructures: "Our departments",
  chatTitle: "Assistant",
  chatSubtitle: "Ask about services, documents, news or contact",
  chatOpen: "Open chat assistant",
  chatClose: "Close chat assistant",
  chatPlaceholder: "Type a question, e.g. forms",
  chatSend: "Send",
  chatReset: "Start over",
  chatError: "Sorry, connection failed. Please try again.",
  deptHead: "Head of department",
  deptViewStructure: "View personnel structure",
  deptActivities: "Activities",
  deptActivitiesNone: "No activities for this department yet",
  deptDocuments: "Related documents",
  deptDocumentsNone: "No documents for this department yet",
  deptSystems: "Online systems",
  deptSystemsNone: "No systems for this department yet",
  deptPostedBy: "Posted by",
  deptTeam: "Our team",
  deptTeamNone: "No staff listed for this department yet",
  deptPeople: "Staff",
  deptOthers: "Other departments",
  deptSoon: "Content will appear here once the department adds it",
  deptSubtitle: "Office of the Secretary, Nakhon Ratchasima PAO",
  deptMoreActivities: "See all activities",
  orgStructure: "Organization Structure",
  orgBack: "Back to personnel",
  orgZoom: "Click the image to view full size",
  contact: "Contact Us",
  contactShort: "Contact",
  contactAll: "All contact channels",
  address: "Address",
  phone: "Phone",
  email: "Email",
  officeHours: "Office hours",
  facebookFollow: "Follow us on Facebook",
  mapTitle: "Office location map",
  mapHint: "See our office location on Google Maps",
  mapOpen: "Open map",
  footerLinks: "Footer links",
  quickMenu: "Quick menu",
  rightsReserved: "All rights reserved",
  privacy: "Privacy Policy",
  terms: "Terms of Service",
  adminLogin: "Admin login",
  updatedAt: "Last updated",
  filterDay: "Day",
  filterMonth: "Month",
  filterYear: "Year",
  filterAllDays: "All days",
  filterAllMonths: "All months",
  filterAllYears: "All years",
  filterPlaceholder: "Type a keyword and press Enter",
  filterHint: "Select a year first, then month and day. Results update instantly.",
  filterClear: "Clear filters",
  filterOnDay: "on",
  filterInMonth: "in",
  filterInYear: "in",
  dbOffline: "Cannot connect to the database — showing sample data",
  popupLabel: "Announcement",
  popupClose: "Close",
  popupDontShow: "Don't show again today",
  popupNext: "Next",
  popupPrev: "Previous",
  popupDetails: "View details",
  popupGoTo: "Go to announcement",
};

export const DICTS: Record<Lang, Dict> = { th, en };

export const EN_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** ชื่อเดือน (1–12) ตามภาษา */
export function monthNames(lang: Lang): string[] {
  return lang === "en"
    ? EN_MONTHS
    : ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
}

/** ปีสำหรับแสดงผล: ไทย = พ.ศ., อังกฤษ = ค.ศ. */
export function displayYear(year: number, lang: Lang): number {
  return lang === "en" ? year : year + 543;
}

/** แสดงวันที่ตามภาษา (เวลาไทยเสมอ) — ไทย: "2 ธันวาคม 2569" / อังกฤษ: "2 December 2026" */
export function formatDate(d: Date | string | null | undefined, lang: Lang, style: "long" | "medium" = "long"): string {
  if (!d) return "";
  try {
    return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "th-TH", { timeZone: TH_TZ, dateStyle: style }).format(new Date(d));
  } catch {
    return "";
  }
}

/** ข้อความสรุปตัวกรองวันที่ เช่น "วันที่ 2 ธันวาคม 2569" / "on 2 December 2026" (y = ปี ค.ศ.) */
export function filterText(lang: Lang, y?: number, m?: number, d?: number): string {
  if (!y) return "";
  const t = DICTS[lang];
  const yr = displayYear(y, lang);
  const mn = m ? monthNames(lang)[m - 1] : "";
  const sep = lang === "th" ? "" : " "; // ไทย: "เดือนธันวาคม" / อังกฤษ: "in December"
  if (m && d) return `${t.filterOnDay} ${d} ${mn} ${yr}`;
  if (m) return `${t.filterInMonth}${sep}${mn} ${yr}`;
  return `${t.filterInYear} ${yr}`;
}

/** เลือกข้อความตามภาษา: ภาษาอังกฤษว่าง → ใช้ภาษาไทย */
export function pick(lang: Lang, thText: string, enText?: string | null): string;
export function pick(lang: Lang, thText: string | null | undefined, enText?: string | null): string | null | undefined;
export function pick(lang: Lang, thText: string | null | undefined, enText?: string | null) {
  return lang === "en" && enText?.trim() ? enText : thText;
}
