import { NextResponse } from "next/server";
import { getEventBySlug } from "@/lib/queries";
import { buildIcsContent } from "@/lib/calendar";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const ics = buildIcsContent({
    slug: event.slug,
    title: event.title,
    description: event.description,
    startDate: event.startDate,
    startTime: event.startTime,
    allDay: event.allDay,
    venueName: event.venue?.name ?? null,
    sourceUrl: event.sourceUrl,
  });

  return new NextResponse(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${event.slug}.ics"`,
    },
  });
}
