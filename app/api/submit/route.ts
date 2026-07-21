import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { submitEventSchema } from "@/lib/validation";
import { CATEGORIES } from "@/lib/categories";

function slugify(str: string): string {
  return (
    str
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "event"
  );
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = submitEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fix the highlighted fields", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }
  const data = parsed.data;

  const category = CATEGORIES.find((c) => c.slug === data.categorySlug);
  if (!category) {
    return NextResponse.json({ error: "Unknown category" }, { status: 400 });
  }

  const categoryRecord = await prisma.category.upsert({
    where: { slug: category.slug },
    update: {},
    create: { slug: category.slug, name: category.name },
  });

  let venue = await prisma.venue.findFirst({ where: { name: data.venueName } });
  if (!venue) {
    let base = slugify(data.venueName);
    let slug = base;
    let n = 1;
    while (await prisma.venue.findUnique({ where: { slug } })) {
      slug = `${base}-${++n}`;
    }
    venue = await prisma.venue.create({
      data: {
        slug,
        name: data.venueName,
        address: data.address || null,
        website: data.websiteUrl || null,
      },
    });
  }

  const baseSlug = `${data.startDate}-${slugify(data.title)}`;
  let slug = baseSlug;
  let n = 1;
  while (await prisma.event.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${++n}`;
  }

  const event = await prisma.event.create({
    data: {
      slug,
      title: data.title,
      description: data.description || null,
      startDate: new Date(`${data.startDate}T00:00:00.000Z`),
      startTime: data.startTime || null,
      allDay: !!data.allDay,
      imageUrl: data.imageUrl || null,
      ticketUrl: data.ticketUrl || null,
      websiteUrl: data.websiteUrl || null,
      source: "COMMUNITY",
      status: "APPROVED",
      submitterName: data.submitterName || null,
      submitterEmail: data.submitterEmail || null,
      categoryId: categoryRecord.id,
      venueId: venue.id,
    },
  });

  return NextResponse.json({ ok: true, slug: event.slug }, { status: 201 });
}
