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

function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = toRgb(a);
  const [r2, g2, b2] = toRgb(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
  return `#${c(r1, r2)}${c(g1, g2)}${c(b1, b2)}`;
}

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

export function resolveTheme(themeId?: string | null, customColor?: string | null): ThemeVars {
  if (themeId === CUSTOM_THEME && customColor && isHexColor(customColor)) return deriveTheme(customColor);
  const preset = THEME_PRESETS.find((t) => t.id === themeId) ?? THEME_PRESETS[0];
  return deriveTheme(preset.primary);
}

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
