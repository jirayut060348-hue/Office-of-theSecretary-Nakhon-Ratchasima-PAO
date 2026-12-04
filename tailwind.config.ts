import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // สีธีม — อ่านจาก CSS variables ที่ root layout ใส่ไว้ตามธีมที่เลือกในหลังบ้าน (ดู src/lib/themes.ts)
      colors: {
        brand: {
          DEFAULT: "var(--brand)",
          deep: "var(--brand-deep)",
          soft: "var(--brand-soft)",
        },
        ink: "var(--ink)",
        cream: {
          DEFAULT: "var(--cream)",
          deep: "var(--cream-deep)",
          light: "var(--cream-light)",
        },
        page: "var(--bg)",
        line: "var(--border)",
      },
    },
  },
  plugins: [],
};

export default config;
