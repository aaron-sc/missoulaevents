import Link from "next/link";
import { MapPin, Search } from "lucide-react";
import { getVenues } from "@/lib/queries";

export const metadata = { title: "Venues" };
export const revalidate = 300;

export default async function VenuesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const venues = await getVenues(q || undefined);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-foreground">Venues</h1>
      <p className="mt-1 text-granite-500">
        Every stage, taproom, gallery, and gathering spot on the board — {venues.length}{" "}
        and counting.
      </p>

      <form className="mt-6 max-w-md">
        <div className="flex items-center gap-2 rounded-full border border-ink-800/15 bg-white/90 px-4 py-2.5 shadow-sm focus-within:border-ink-600 focus-within:ring-2 focus-within:ring-ink-300">
          <Search size={17} className="flex-none text-ink-500" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search venues by name…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-granite-400"
          />
        </div>
      </form>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {venues.map((v) => (
          <Link
            key={v.slug}
            href={`/venues/${v.slug}`}
            className="rounded-2xl border border-ink-800/10 bg-white/70 p-4 shadow-sm shadow-ink-900/5 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <h2 className="font-display text-base font-semibold text-ink-950">{v.name}</h2>
            {v.address && (
              <p className="mt-1 flex items-start gap-1.5 text-sm text-granite-500">
                <MapPin size={13} className="mt-0.5 flex-none" />
                <span className="line-clamp-2">{v.address}</span>
              </p>
            )}
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-sunset-600">
              {v.upcomingCount} upcoming {v.upcomingCount === 1 ? "event" : "events"}
            </p>
          </Link>
        ))}
        {venues.length === 0 && (
          <p className="col-span-full text-granite-500">No venues match “{q}.”</p>
        )}
      </div>
    </div>
  );
}
