import { NextResponse } from "next/server";
import { searchEventsQuick } from "@/lib/queries";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q") ?? "";
  const events = await searchEventsQuick(q);
  return NextResponse.json({
    results: events.map((ev) => ({
      slug: ev.slug,
      title: ev.title,
      startDate: ev.startDate.toISOString(),
      categoryName: ev.category?.name ?? null,
      venueName: ev.venue?.name ?? null,
    })),
  });
}
