import { getUpcomingEvents } from "@/lib/queries";

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(req: Request) {
  const site = new URL(req.url).origin;
  const { events } = await getUpcomingEvents({ page: 1, perPage: 60 });

  const items = events
    .map((ev) => {
      const link = `${site}/events/${ev.slug}`;
      const desc = ev.venue?.name
        ? `${ev.category?.name ?? "Event"} at ${ev.venue.name}`
        : ev.category?.name ?? "Missoula event";
      return `
    <item>
      <title>${escapeXml(ev.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${ev.startDate.toUTCString()}</pubDate>
      <description>${escapeXml(desc)}</description>
    </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Missoula.events — Upcoming Events</title>
    <link>${site}</link>
    <description>A trailhead for everything happening in Missoula, Montana.</description>
    <language>en-us</language>
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
