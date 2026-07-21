import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { categoryStyle } from "@/lib/eventDisplay";

export default function CategoryTiles({ counts }: { counts: Map<string, number> }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {CATEGORIES.map((c) => {
        const style = categoryStyle(c.slug);
        const Icon = style.icon;
        return (
          <Link
            key={c.slug}
            href={`/category/${c.slug}`}
            className="group rounded-2xl border border-ink-800/10 bg-white/70 p-4 shadow-sm shadow-ink-900/5 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span
              className="grid h-10 w-10 place-items-center rounded-xl transition-transform group-hover:scale-105"
              style={{ backgroundColor: `${style.hex}1a`, color: style.hex }}
            >
              <Icon size={20} strokeWidth={1.75} />
            </span>
            <h3 className="mt-3 font-display text-base font-semibold text-ink-950">{c.name}</h3>
            <p className="mt-0.5 text-xs text-granite-500">{c.blurb}</p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide" style={{ color: style.hex }}>
              {counts.get(c.slug) ?? 0} upcoming
            </p>
          </Link>
        );
      })}
    </div>
  );
}
