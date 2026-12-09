"use client";

import { useEffect, useRef, useState } from "react";

/**
 * ตัวเลขวิ่งจาก 0 ขึ้นไปถึงค่าจริงเมื่อเลื่อนจอมาถึง เช่น "1,250+" หรือ "32 อำเภอ"
 * ถ้าข้อความไม่ได้ขึ้นต้นด้วยตัวเลข → แสดงตามเดิม (เซิร์ฟเวอร์ส่งค่าจริงมาก่อนเสมอ)
 */
export default function CountUp({ value, duration = 1400 }: { value: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [text, setText] = useState(value);

  useEffect(() => {
    const m = value.match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)([\s\S]*)$/);
    const el = ref.current;
    if (!m || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setText(value);
      return;
    }
    const [, pre, num, post] = m;
    const target = Number(num.replace(/,/g, ""));
    const decimals = num.includes(".") ? num.split(".")[1].length : 0;
    const comma = num.includes(",") || target >= 10000;
    const fmt = (n: number) =>
      pre +
      (comma
        ? n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
        : n.toFixed(decimals)) +
      post;

    setText(fmt(0));
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3); // เร็วตอนต้น ช้าลงตอนจบ
          setText(p < 1 ? fmt(Number((target * eased).toFixed(decimals))) : value);
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);

  return <span ref={ref}>{text}</span>;
}
