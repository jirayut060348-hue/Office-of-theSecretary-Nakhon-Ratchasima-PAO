/**
 * ธีมสีของเว็บไซต์ — เลือกได้จากหลังบ้าน (ตั้งค่าเว็บ → ธีม)
 * ทุกธีมสร้างจาก "สีหลัก" 1 สี แล้วคำนวณสีเข้ม/อ่อน/พื้นครีม/เส้นขอบให้อัตโนมัติ
 * (ธีมส้มองค์กรใช้ค่าที่ออกแบบไว้เดิมแบบตรงตัว)
 */

export type ThemeVars = {
  brand: string;
  brandDeep: string;
  brandSoft: string;
  ink: string;
  cream: string;
  creamDeep: string;
  creamLight: string;
  bg: string;
  border: string;
};

export type ThemePreset = { id: string; name: string; nameEn: string; primary: string };

export const DEFAULT_THEME = "orange";
export const CUSTOM_THEME = "custom";

export const THEME_PRESETS: ThemePreset[] = [
  { id: "orange", name: "ส้มองค์กร (ค่าเริ่มต้น)", nameEn: "Corporate Orange", primary: "#e06c12" },
  { id: "blue", name: "น้ำเงินราชการ", nameEn: "Government Blue", primary: "#1d4ed8" },
  { id: "navy", name: "กรมท่า", nameEn: "Navy", primary: "#1e3a8a" },
  { id: "green", name: "เขียวธรรมชาติ", nameEn: "Nature Green", primary: "#15803d" },
  { id: "teal", name: "เขียวอมฟ้า", nameEn: "Teal", primary: "#0f766e" },
  { id: "purple", name: "ม่วง", nameEn: "Purple", primary: "#7e22ce" },
  { id: "red", name: "แดงเลือดหมู", nameEn: "Maroon", primary: "#b91c1c" },
  { id: "gold", name: "ทอง", nameEn: "Gold", primary: "#b7791f" },
  { id: "slate", name: "เทาเข้ม", nameEn: "Slate", primary: "#475569" },
];

/** ค่าเดิมของธีมส้มที่ออกแบบไว้ — ใช้ตรงตัวเพื่อให้หน้าตาเหมือนก่อนมีระบบธีม */
const ORANGE: ThemeVars = {
  brand: "#e06c12",
  brandDeep: "#b4560c",
  brandSoft: "#f0a35a",
  ink: "#1c1917",
  cream: "#fdf6ec",
  creamDeep: "#f6e8d4",
  creamLight: "#fffaf4",
  bg: "#fbf6f1",
  border: "#ecdcc6",
};

const HEX = /^#[0-9a-f]{6}$/i;

export function isHexColor(v: string): boolean {
  return HEX.test(v);
}

function toRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** ผสมสี a กับ b ตามสัดส่วน t (0 = a ล้วน, 1 = b ล้วน) */
function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = toRgb(a);
  const [r2, g2, b2] = toRgb(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
  return `#${c(r1, r2)}${c(g1, g2)}${c(b1, b2)}`;
}

/** สร้างชุดสีทั้งธีมจากสีหลัก 1 สี */
export function deriveTheme(primary: string): ThemeVars {
  const p = isHexColor(primary) ? primary.toLowerCase() : ORANGE.brand;
  if (p === ORANGE.brand) return ORANGE;
  return {
    brand: p,
    brandDeep: mix(p, "#000000", 0.2),
    brandSoft: mix(p, "#ffffff", 0.35),
    ink: mix(p, "#000000", 0.85),
    cream: mix(p, "#ffffff", 0.94),
    creamDeep: mix(p, "#ffffff", 0.86),
    creamLight: mix(p, "#ffffff", 0.97),
    bg: mix(p, "#ffffff", 0.96),
    border: mix(p, "#ffffff", 0.78),
  };
}

/** ธีมที่บันทึกไว้ (id + สีกำหนดเอง) → ชุดสีที่ใช้จริง; id ไม่รู้จัก → ธีมเริ่มต้น */
export function resolveTheme(themeId?: string | null, customColor?: string | null): ThemeVars {
  if (themeId === CUSTOM_THEME && customColor && isHexColor(customColor)) return deriveTheme(customColor);
  const preset = THEME_PRESETS.find((t) => t.id === themeId) ?? THEME_PRESETS[0];
  return deriveTheme(preset.primary);
}

/** ชุดสี → CSS variables (ใส่เป็น style ของ <html>) */
export function themeCssVars(v: ThemeVars): Record<string, string> {
  return {
    "--brand": v.brand,
    "--brand-deep": v.brandDeep,
    "--brand-soft": v.brandSoft,
    "--ink": v.ink,
    "--cream": v.cream,
    "--cream-deep": v.creamDeep,
    "--cream-light": v.creamLight,
    "--bg": v.bg,
    "--border": v.border,
  };
}
