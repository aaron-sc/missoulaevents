import { prisma } from "@/lib/db";
import type { Prisma } from "@/app/generated/prisma/client";

const EVENT_INCLUDE = {
  category: { select: { slug: true, name: true } },
  venue: { select: { name: true, slug: true, address: true, phone: true, website: true } },
  tags: { include: { tag: true } },
} satisfies Prisma.EventInclude;

export function startOfToday(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

export async function getUpcomingEvents(opts: {
  page?: number;
  perPage?: number;
  categorySlug?: string;
  venueSlug?: string;
  tagSlug?: string;
  ageGroup?: string;
  query?: string;
  from?: Date;
  to?: Date;
}) {
  const { page = 1, perPage = 24, categorySlug, venueSlug, tagSlug, ageGroup, query, from, to } = opts;

  const where: Prisma.EventWhereInput = {
    status: "APPROVED",
    startDate: { gte: from ?? startOfToday(), ...(to ? { lt: to } : {}) },
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    ...(venueSlug ? { venue: { slug: venueSlug } } : {}),
    ...(tagSlug ? { tags: { some: { tag: { slug: tagSlug } } } } : {}),
    ...(ageGroup ? { ageGroup } : {}),
    ...(query
      ? {
          OR: [
            { title: { contains: query } },
            { description: { contains: query } },
            { venue: { name: { contains: query } } },
          ],
        }
      : {}),
  };

  const [events, total] = await Promise.all([
    prisma.event.findMany({
      where,
      include: EVENT_INCLUDE,
      orderBy: { startDate: "asc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.event.count({ where }),
  ]);

  return { events, total, page, perPage, pageCount: Math.max(1, Math.ceil(total / perPage)) };
}

export async function getEventBySlug(slug: string) {
  return prisma.event.findUnique({
    where: { slug },
    include: EVENT_INCLUDE,
  });
}

export async function getCategoryCounts() {
  const rows = await prisma.event.groupBy({
    by: ["categoryId"],
    where: { status: "APPROVED", startDate: { gte: startOfToday() } },
    _count: true,
  });
  const categories = await prisma.category.findMany();
  const countByCatId = new Map(rows.map((r) => [r.categoryId, r._count]));
  return categories.map((c) => ({ ...c, count: countByCatId.get(c.id) ?? 0 }));
}

export async function getCalendarMonth(year: number, month: number) {
  const from = new Date(Date.UTC(year, month, 1));
  const to = new Date(Date.UTC(year, month + 1, 1));

  const events = await prisma.event.findMany({
    where: { status: "APPROVED", startDate: { gte: from, lt: to } },
    select: {
      slug: true,
      title: true,
      startDate: true,
      category: { select: { slug: true, name: true } },
    },
    orderBy: { startDate: "asc" },
  });

  const byDay = new Map<number, typeof events>();
  for (const ev of events) {
    const day = ev.startDate.getUTCDate();
    if (!byDay.has(day)) byDay.set(day, []);
    byDay.get(day)!.push(ev);
  }
  return { byDay, from, to, total: events.length };
}

export async function getTagBySlug(slug: string) {
  return prisma.tag.findUnique({ where: { slug } });
}

export async function getVenues(query?: string) {
  const venues = await prisma.venue.findMany({
    where: query
      ? { name: { contains: query } }
      : undefined,
    include: {
      _count: {
        select: { events: { where: { status: "APPROVED", startDate: { gte: startOfToday() } } } },
      },
    },
  });
  return venues
    .map((v) => ({ ...v, upcomingCount: v._count.events }))
    .sort((a, b) => b.upcomingCount - a.upcomingCount || a.name.localeCompare(b.name));
}

export async function getVenueBySlug(slug: string) {
  return prisma.venue.findUnique({ where: { slug } });
}

export async function getSiteStats() {
  const [eventCount, venueCount, upcoming] = await Promise.all([
    prisma.event.count({ where: { status: "APPROVED" } }),
    prisma.venue.count(),
    prisma.event.count({ where: { status: "APPROVED", startDate: { gte: startOfToday() } } }),
  ]);
  return { eventCount, venueCount, upcoming };
}

export async function getAgeGroups() {
  const rows = await prisma.event.groupBy({
    by: ["ageGroup"],
    where: { status: "APPROVED", startDate: { gte: startOfToday() }, ageGroup: { not: null } },
    _count: true,
  });
  return rows
    .map((r) => ({ label: r.ageGroup as string, count: r._count }))
    .sort((a, b) => b.count - a.count);
}

export async function getRelatedEvents(event: {
  slug: string;
  categoryId: string | null;
  venueId: string | null;
}) {
  if (!event.categoryId && !event.venueId) return [];

  return prisma.event.findMany({
    where: {
      status: "APPROVED",
      startDate: { gte: startOfToday() },
      slug: { not: event.slug },
      OR: [
        ...(event.categoryId ? [{ categoryId: event.categoryId }] : []),
        ...(event.venueId ? [{ venueId: event.venueId }] : []),
      ],
    },
    include: EVENT_INCLUDE,
    orderBy: { startDate: "asc" },
    take: 4,
  });
}

export async function searchEventsQuick(query: string, limit = 8) {
  if (!query.trim()) return [];
  return prisma.event.findMany({
    where: {
      status: "APPROVED",
      OR: [
        { title: { contains: query } },
        { venue: { name: { contains: query } } },
      ],
    },
    select: {
      slug: true,
      title: true,
      startDate: true,
      category: { select: { slug: true, name: true } },
      venue: { select: { name: true } },
    },
    orderBy: { startDate: "asc" },
    take: limit,
  });
}
