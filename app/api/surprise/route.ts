import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { startOfToday } from "@/lib/queries";

export async function GET(req: Request) {
  const where = { status: "APPROVED" as const, startDate: { gte: startOfToday() } };
  const count = await prisma.event.count({ where });

  if (count === 0) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  const skip = Math.floor(Math.random() * count);
  const event = await prisma.event.findFirst({
    where,
    orderBy: { startDate: "asc" },
    skip,
    select: { slug: true },
  });

  return NextResponse.redirect(new URL(`/events/${event?.slug ?? ""}`, req.url));
}
