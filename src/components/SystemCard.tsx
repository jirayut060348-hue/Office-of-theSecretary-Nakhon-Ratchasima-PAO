import { safeHref } from "@/lib/url";

export default function SystemCard({ name, imageUrl, systemUrl }: { name: string; imageUrl: string | null; systemUrl: string }) {
  const img = safeHref(imageUrl);
  return (
    <a
      href={safeHref(systemUrl)}
      target="_blank"
      rel="noopener noreferrer"
      className="sp-card flex flex-col overflow-hidden group hover:-translate-y-1 transition-transform"
    >
      <div className="relative aspect-video overflow-hidden bg-slate-100">
        {img ? (
          <img
            src={img}
            alt={name}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 sp-gradient grid place-items-center">
            <span aria-hidden className="w-16 h-16 rounded-full bg-white/15 ring-1 ring-white/30 text-white grid place-items-center text-3xl">
              ⚙
            </span>
          </div>
        )}
        <span
          aria-hidden
          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 text-brand-deep grid place-items-center text-sm shadow opacity-0 group-hover:opacity-100 transition-opacity"
        >
          ↗
        </span>
      </div>
      <div className="flex-1 px-4 py-3 flex items-center justify-center text-center">
        <span className="text-sm font-medium text-slate-700 group-hover:text-brand-deep transition-colors line-clamp-2">{name}</span>
      </div>
    </a>
  );
}
