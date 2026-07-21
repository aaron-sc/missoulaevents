import Link from "next/link";
import { ChevronLeft, ChevronRight, CompassIcon } from "lucide-react";
import EventCard, { type EventCardData } from "./EventCard";
import { formatLongDate } from "@/lib/eventDisplay";

type Props = {
  events: EventCardData[];
  page: number;
  pageCount: number;
  total: number;
  basePath: string;
  searchParams?: Record<string, string | undefined>;
};

function buildHref(basePath: string, page: number, searchParams?: Record<string, string | undefined>) {
  const params = new URLSearchParams();
  Object.entries(searchParams ?? {}).forEach(([k, v]) => {
    if (v && k !== "page") params.set(k, v);
  });
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export default function EventFeed({ events, page, pageCount, total, basePath, searchParams }: Props) {
  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-ink-800/20 bg-ink-100/40 px-6 py-16 text-center">
        <CompassIcon className="text-ink-500" size={32} />
        <p className="font-display text-lg text-ink-900">No events found on this trail.</p>
        <p className="max-w-sm text-sm text-granite-500">
          Try a different category or search term — or be the first to submit one.
        </p>
        <Link
          href="/submit"
          className="mt-2 inline-flex items-center rounded-full bg-sunset-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sunset-600"
        >
          Submit an Event
        </Link>
      </div>
    );
  }

  const groups = new Map<string, EventCardData[]>();
  for (const ev of events) {
    const key = ev.startDate.toISOString().slice(0, 10);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(ev);
  }

  return (
    <div>
      <p className="mb-4 text-sm text-granite-500">
        Showing {events.length} of {total.toLocaleString()} events
      </p>
      <div className="space-y-8">
        {[...groups.entries()].map(([dateKey, evs]) => (
          <section key={dateKey}>
            <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-foreground">
              {formatLongDate(new Date(dateKey + "T00:00:00.000Z"))}
              <span className="h-px flex-1 bg-ink-800/10" />
            </h2>
            <div className="space-y-3">
              {evs.map((ev) => (
                <EventCard key={ev.slug} event={ev} />
              ))}
            </div>
          </section>
        ))}
      </div>

      {pageCount > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <Link
            aria-disabled={page <= 1}
            className={`inline-flex items-center gap-1 rounded-full border border-ink-800/15 px-4 py-2 text-sm font-medium ${
              page <= 1 ? "pointer-events-none opacity-40" : "hover:bg-ink-100 text-ink-800"
            }`}
            href={buildHref(basePath, page - 1, searchParams)}
          >
            <ChevronLeft size={16} /> Prev
          </Link>
          <span className="text-sm text-granite-500">
            Page {page} of {pageCount}
          </span>
          <Link
            aria-disabled={page >= pageCount}
            className={`inline-flex items-center gap-1 rounded-full border border-ink-800/15 px-4 py-2 text-sm font-medium ${
              page >= pageCount ? "pointer-events-none opacity-40" : "hover:bg-ink-100 text-ink-800"
            }`}
            href={buildHref(basePath, page + 1, searchParams)}
          >
            Next <ChevronRight size={16} />
          </Link>
        </div>
      )}
    </div>
  );
}
