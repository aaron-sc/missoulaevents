import Link from "next/link";
import { QUICK_RANGES } from "@/lib/dateRanges";

export default function QuickDateFilters({
  activeRange,
  basePath = "/",
}: {
  activeRange?: string;
  basePath?: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href={basePath}
        className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
          !activeRange
            ? "border-ink-700 bg-ink-700 text-white"
            : "border-ink-800/15 text-granite-700 hover:bg-ink-100"
        }`}
      >
        All Upcoming
      </Link>
      {QUICK_RANGES.map((r) => {
        const active = activeRange === r.key;
        return (
          <Link
            key={r.key}
            href={`${basePath}?range=${r.key}`}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
              active
                ? "border-sunset-500 bg-sunset-500 text-white"
                : "border-ink-800/15 text-granite-700 hover:bg-ink-100"
            }`}
          >
            {r.label}
          </Link>
        );
      })}
    </div>
  );
}
