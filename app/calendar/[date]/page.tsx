import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import type { Metadata } from "next";
import { getUpcomingEvents } from "@/lib/queries";
import { formatLongDate } from "@/lib/eventDisplay";
import EventFeed from "@/components/EventFeed";

export const revalidate = 300;

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseDateParam(date: string): Date | null {
  const match = date.match(DATE_RE);
  if (!match) return null;
  const [, y, m, d] = match;
  const parsed = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed;
}

function toDateParam(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ date: string }>;
}): Promise<Metadata> {
  const { date } = await params;
  const day = parseDateParam(date);
  if (!day) return {};
  return { title: formatLongDate(day) };
}

export default async function CalendarDayPage({
  params,
  searchParams,
}: {
  params: Promise<{ date: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { date } = await params;
  const day = parseDateParam(date);
  if (!day) notFound();

  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const nextDay = new Date(day.getTime() + 86400000);

  const { events, total, pageCount } = await getUpcomingEvents({
    page,
    from: day,
    to: nextDay,
    perPage: 30,
  });

  const prevDay = new Date(day.getTime() - 86400000);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/calendar?y=${day.getUTCFullYear()}&m=${day.getUTCMonth() + 1}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-700 hover:text-ink-900"
        >
          <ArrowLeft size={15} /> Back to month
        </Link>
        <div className="flex gap-2">
          <Link
            href={`/calendar/${toDateParam(prevDay)}`}
            className="inline-flex items-center gap-1 rounded-full border border-ink-800/15 px-3 py-1.5 text-sm font-medium text-ink-800 hover:bg-ink-100"
          >
            <ChevronLeft size={15} /> Prev Day
          </Link>
          <Link
            href={`/calendar/${toDateParam(nextDay)}`}
            className="inline-flex items-center gap-1 rounded-full border border-ink-800/15 px-3 py-1.5 text-sm font-medium text-ink-800 hover:bg-ink-100"
          >
            Next Day <ChevronRight size={15} />
          </Link>
        </div>
      </div>

      <h1 className="mt-4 flex items-center gap-2 font-display text-3xl font-semibold text-foreground sm:text-4xl">
        <CalendarDays className="text-sunset-500" size={28} />
        {formatLongDate(day)}
      </h1>
      <p className="mt-1 text-granite-500">
        {total} {total === 1 ? "event" : "events"} on the board for this day.
      </p>

      <div className="mt-8">
        <EventFeed
          events={events}
          page={page}
          pageCount={pageCount}
          total={total}
          basePath={`/calendar/${date}`}
        />
      </div>
    </div>
  );
}
