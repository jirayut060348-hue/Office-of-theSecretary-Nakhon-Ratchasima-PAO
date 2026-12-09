"use client";

import { useEffect } from "react";

const SELECTOR = ".sp-card:not(.sp-in), .sp-reveal:not(.sp-in)";
const DURATION = 700; // ต้องตรงกับ .sp-revealing ใน globals.css
const STAGGER = 90;   // การ์ดที่โผล่พร้อมกันจะไล่ขึ้นทีละใบ

/**
 * ให้การ์ด (.sp-card) และสิ่งที่มีคลาส .sp-reveal ค่อย ๆ ลอยขึ้นเมื่อเลื่อนจอมาถึง
 * วางไว้ครั้งเดียวใน root layout — คอยจับองค์ประกอบใหม่เมื่อเปลี่ยนหน้าด้วย
 */
export default function ScrollReveal() {
  useEffect(() => {
    const show = (el: HTMLElement) => el.classList.add("sp-in");

    // ผู้ใช้ตั้งค่าลดการเคลื่อนไหว หรือเบราว์เซอร์เก่า → แสดงทันที
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      const all = () => document.querySelectorAll<HTMLElement>(SELECTOR).forEach(show);
      all();
      const mo = new MutationObserver(all);
      mo.observe(document.body, { childList: true, subtree: true });
      return () => mo.disconnect();
    }

    const io = new IntersectionObserver(
      (entries) => {
        let i = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          io.unobserve(el);
          const delay = Math.min(i++, 6) * STAGGER;
          el.style.setProperty("--sp-d", `${delay}ms`);
          el.classList.add("sp-revealing", "sp-in");
          // จบแล้วเอา transition ชั่วคราวออก ให้ hover ของการ์ดกลับมาทำงานปกติ
          window.setTimeout(() => {
            el.classList.remove("sp-revealing");
            el.style.removeProperty("--sp-d");
          }, DURATION + delay + 50);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.1 },
    );

    const seen = new WeakSet<Element>();
    const scan = () =>
      document.querySelectorAll(SELECTOR).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        io.observe(el);
      });

    scan();
    let raf = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(scan);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
