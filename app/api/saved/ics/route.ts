import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { buildIcsCalendar } from "@/lib/calendar";

export async function GET(req: Request) {
  const slugs = new URL(req.url).searchParams.get("slugs")?.split(",").filter(Boolean) ?? [];
  if (slugs.length === 0) {
    return NextResponse.json({ error: "No events specified" }, { status: 400 });
  }

  const events = await prisma.event.findMany({
    where: { slug: { in: slugs } },
    include: { venue: { select: { name: true } } },
  });

  const ics = buildIcsCalendar(
    events.map((event) => ({
      slug: event.slug,
      title: event.title,
      description: event.description,
      startDate: event.startDate,
      startTime: event.startTime,
      allDay: event.allDay,
      venueName: event.venue?.name ?? null,
      sourceUrl: event.sourceUrl,
    }))
  );

  return new NextResponse(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="missoula-events-saved.ics"',
    },
  });
}
