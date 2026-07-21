import Link from "next/link";

export default function AgeGroupFilter({
  groups,
  activeAge,
  basePath,
  extraParams,
}: {
  groups: { label: string; count: number }[];
  activeAge?: string;
  basePath: string;
  extraParams?: Record<string, string | undefined>;
}) {
  if (groups.length === 0) return null;

  function hrefFor(age?: string) {
    const params = new URLSearchParams();
    Object.entries(extraParams ?? {}).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    if (age) params.set("age", age);
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-wide text-granite-500">Age:</span>
      <Link
        href={hrefFor()}
        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
          !activeAge
            ? "border-ink-700 bg-ink-700 text-white"
            : "border-ink-800/15 text-granite-700 hover:bg-ink-100"
        }`}
      >
        All
      </Link>
      {groups.map((g) => {
        const active = activeAge === g.label;
        return (
          <Link
            key={g.label}
            href={hrefFor(g.label)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              active
                ? "border-sunset-500 bg-sunset-500 text-white"
                : "border-ink-800/15 text-granite-700 hover:bg-ink-100"
            }`}
          >
            {g.label} <span className={active ? "text-white/75" : "text-granite-400"}>{g.count}</span>
          </Link>
        );
      })}
    </div>
  );
}
