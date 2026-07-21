import Link from "next/link";
import { Shuffle, MapPinned } from "lucide-react";
import Hero from "@/components/Hero";
import CategoryTiles from "@/components/CategoryTiles";
import QuickDateFilters from "@/components/QuickDateFilters";
import EventFeed from "@/components/EventFeed";
import { getCategoryCounts, getSiteStats, getUpcomingEvents } from "@/lib/queries";
import { resolveQuickRange } from "@/lib/dateRanges";
import { getMissoulaWeather } from "@/lib/weather";

export const revalidate = 300;

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; range?: string }>;
}) {
  const { page: pageParam, range } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { from, to } = resolveQuickRange(range);

  const [{ events, total, pageCount }, stats, categories, weather] = await Promise.all([
    getUpcomingEvents({ page, from, to }),
    getSiteStats(),
    getCategoryCounts(),
    getMissoulaWeather(),
  ]);

  const counts = new Map(categories.map((c) => [c.slug, c.count]));

  return (
    <>
      <Hero eventCount={stats.eventCount} venueCount={stats.venueCount} weather={weather} />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Browse by Category
            </h2>
            <div className="flex gap-2">
              <Link
                href="/venues"
                className="inline-flex items-center gap-1.5 rounded-full border border-ink-700/20 px-3.5 py-2 text-sm font-medium text-ink-800 hover:bg-ink-100"
              >
                <MapPinned size={15} /> Venues
              </Link>
              <a
                href="/api/surprise"
                className="inline-flex items-center gap-1.5 rounded-full border border-ink-700/20 px-3.5 py-2 text-sm font-medium text-ink-800 hover:bg-ink-100"
              >
                <Shuffle size={15} /> Surprise Me
              </a>
            </div>
          </div>
          <CategoryTiles counts={counts} />
        </div>

        <div className="mb-8 flex flex-col gap-4">
          <h2 className="font-display text-2xl font-semibold text-foreground">
            Upcoming in Missoula
          </h2>
          <QuickDateFilters activeRange={range} basePath="/" />
        </div>
        <EventFeed
          events={events}
          page={page}
          pageCount={pageCount}
          total={total}
          basePath="/"
          searchParams={{ range }}
        />
      </div>
    </>
  );
}
