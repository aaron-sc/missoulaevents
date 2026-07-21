type CalendarEventInput = {
  title: string;
  description?: string | null;
  startDate: Date;
  startTime?: string | null;
  allDay: boolean;
  venueName?: string | null;
};

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Resolves wall-clock start/end for the event. Times are treated as floating
 * (America/Denver local time, not converted to UTC) — accurate enough for
 * calendar invites without needing full IANA timezone data on the server.
 */
function resolveWallTime(event: CalendarEventInput): { start: Date; end: Date; allDay: boolean } {
  const base = event.startDate;
  const match = event.startTime?.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);

  if (event.allDay || !match) {
    const end = new Date(base.getTime() + 86400000);
    return { start: base, end, allDay: true };
  }

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const isPM = /pm/i.test(match[3]);
  if (isPM && hours !== 12) hours += 12;
  if (!isPM && hours === 12) hours = 0;

  const start = new Date(
    Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate(), hours, minutes)
  );
  const end = new Date(start.getTime() + 2 * 3600000);
  return { start, end, allDay: false };
}

function formatFloating(d: Date, allDay: boolean): string {
  const date = `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
  if (allDay) return date;
  return `${date}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00`;
}

export function buildGoogleCalendarUrl(event: CalendarEventInput): string {
  const { start, end, allDay } = resolveWallTime(event);
  const dates = `${formatFloating(start, allDay)}/${formatFloating(end, allDay)}`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates,
    details: (event.description ?? "").slice(0, 500),
    location: event.venueName ?? "",
    ctz: "America/Denver",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function escapeIcsText(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

type IcsEventInput = CalendarEventInput & { slug: string; sourceUrl?: string | null };

function buildVEvent(event: IcsEventInput): string {
  const { start, end, allDay } = resolveWallTime(event);
  const dtstart = allDay
    ? `DTSTART;VALUE=DATE:${formatFloating(start, true)}`
    : `DTSTART;TZID=America/Denver:${formatFloating(start, false)}`;
  const dtend = allDay
    ? `DTEND;VALUE=DATE:${formatFloating(end, true)}`
    : `DTEND;TZID=America/Denver:${formatFloating(end, false)}`;

  return [
    "BEGIN:VEVENT",
    `UID:${event.slug}@missoula.events`,
    `DTSTAMP:${formatFloating(new Date(), false)}Z`,
    dtstart,
    dtend,
    `SUMMARY:${escapeIcsText(event.title)}`,
    event.description ? `DESCRIPTION:${escapeIcsText(event.description)}` : "",
    event.venueName ? `LOCATION:${escapeIcsText(event.venueName)}` : "",
    event.sourceUrl ? `URL:${event.sourceUrl}` : "",
    "END:VEVENT",
  ]
    .filter(Boolean)
    .join("\r\n");
}

export function buildIcsContent(event: IcsEventInput): string {
  return buildIcsCalendar([event]);
}

export function buildIcsCalendar(events: IcsEventInput[]): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Missoula.events//EN",
    ...events.map(buildVEvent),
    "END:VCALENDAR",
  ];
  return lines.join("\r\n");
}
