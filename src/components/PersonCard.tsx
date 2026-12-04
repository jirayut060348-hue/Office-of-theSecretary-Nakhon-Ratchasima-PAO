import Link from "next/link";

export type Person = {
  id: string;
  name: string;
  position: string;
  department: string;
  photoUrl: string | null; // ผ่าน safeHref แล้ว
  isLead: boolean;
};

/** การ์ดบุคลากร — คลิกแล้วไปหน้าโปรไฟล์ /personnel/[id] */
export default function PersonCard({ p, lead = false }: { p: Person; lead?: boolean }) {
  const avatar = lead ? "w-24 h-24 text-4xl" : "w-20 h-20 text-3xl";
  return (
    <Link
      href={`/personnel/${p.id}`}
      className={`sp-card w-full items-center text-center p-5 gap-2 flex flex-col hover:-translate-y-0.5 transition-transform ${lead ? "max-w-xs mx-auto" : ""}`}
    >
      <span className={`${avatar} rounded-full bg-cream-deep border-2 border-brand-soft grid place-items-center overflow-hidden text-brand`}>
        {p.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.photoUrl} alt={p.name} loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <span aria-hidden>👤</span>
        )}
      </span>
      <span className="max-w-full font-semibold text-slate-800">{p.name}</span>
      <span className="max-w-full text-sm text-slate-500 leading-snug">{p.position}</span>
    </Link>
  );
}
