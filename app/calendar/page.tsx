import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getCalendarMonth } from "@/lib/queries";
import { categoryStyle } from "@/lib/eventDisplay";

export const metadata = { title: "Calendar" };
export const revalidate = 300;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function clampMonth(year: number, month: number) {
  const d = new Date(Date.UTC(year, month, 1));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() };
}

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ y?: string; m?: string }>;
}) {
  const { y, m } = await searchParams;
  const now = new Date();
  const requestedYear = Number(y) || now.getUTCFullYear();
  const requestedMonth = m ? Number(m) - 1 : now.getUTCMonth();
  const { year, month } = clampMonth(requestedYear, requestedMonth);

  const { byDay, from } = await getCalendarMonth(year, month);

  const firstWeekday = from.getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const prev = clampMonth(year, month - 1);
  const next = clampMonth(year, month + 1);
  const isToday = (day: number) =>
    year === now.getUTCFullYear() && month === now.getUTCMonth() && day === now.getUTCDate();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold text-foreground">
          {MONTH_NAMES[month]} {year}
        </h1>
        <div className="flex gap-2">
          <Link
            href={`/calendar?y=${prev.year}&m=${prev.month + 1}`}
            className="inline-flex items-center gap-1 rounded-full border border-ink-800/15 px-3 py-1.5 text-sm font-medium text-ink-800 hover:bg-ink-100"
          >
            <ChevronLeft size={15} /> {MONTH_NAMES[prev.month].slice(0, 3)}
          </Link>
          <Link
            href={`/calendar?y=${next.year}&m=${next.month + 1}`}
            className="inline-flex items-center gap-1 rounded-full border border-ink-800/15 px-3 py-1.5 text-sm font-medium text-ink-800 hover:bg-ink-100"
          >
            {MONTH_NAMES[next.month].slice(0, 3)} <ChevronRight size={15} />
          </Link>
        </div>
      </div>

      <div className="animate-fade-in-up overflow-hidden rounded-2xl border border-ink-800/10 bg-white/60">
        <div className="grid grid-cols-7 border-b border-ink-800/10 bg-ink-100/60">
          {WEEKDAYS.map((d) => (
            <div key={d} className="px-2 py-2 text-center text-xs font-semibold uppercase tracking-wide text-ink-700">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {cells.map((day, i) => {
            const evs = day ? byDay.get(day) ?? [] : [];
            const dateParam = day
              ? `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
              : null;
            return (
              <div
                key={i}
                className={`group relative min-h-[92px] border-b border-r border-ink-800/5 p-1.5 transition-colors last:border-r-0 sm:min-h-[120px] sm:p-2 ${
                  day ? "bg-white/40 hover:bg-ink-100/50" : "bg-ink-50/30"
                }`}
              >
                {day && (
                  <>
                    <Link
                      href={`/calendar/${dateParam}`}
                      className="absolute inset-0 z-0"
                      aria-label={`View events on ${dateParam}`}
                    />
                    <div className="relative z-10">
                      <Link
                        href={`/calendar/${dateParam}`}
                        className={`relative z-20 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold transition-transform hover:scale-110 hover:ring-2 hover:ring-sunset-400 ${
                          isToday(day)
                            ? "animate-pulse-ring bg-sunset-500 text-white"
                            : "text-granite-600"
                        }`}
                      >
                        {day}
                      </Link>
                      <div className="mt-1 space-y-1">
                        {evs.slice(0, 3).map((ev) => {
                          const style = categoryStyle(ev.category?.slug);
                          return (
                            <Link
                              key={ev.slug}
                              href={`/events/${ev.slug}`}
                              className={`relative z-10 block truncate rounded px-1.5 py-0.5 text-[11px] font-medium transition-all duration-150 hover:scale-[1.03] hover:opacity-80 ${style.badge}`}
                              title={ev.title}
                            >
                              {ev.title}
                            </Link>
                          );
                        })}
                        {evs.length > 3 && (
                          <Link
                            href={`/calendar/${dateParam}`}
                            className="relative z-10 block px-1.5 text-[11px] font-medium text-granite-400 hover:text-sunset-600 hover:underline"
                          >
                            +{evs.length - 3} more
                          </Link>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
