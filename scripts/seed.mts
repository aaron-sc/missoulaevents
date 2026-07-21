// Loads scripts/data/events.json (produced by scrape.mjs) into the SQLite DB via Prisma.
// Usage: npx tsx scripts/seed.mts
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "../app/generated/prisma/client.js";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { CATEGORIES } from "../lib/categories.js";

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

type ScrapedEvent = {
  id: string;
  sourceUrl: string;
  title: string;
  isoDate: string | null;
  startTime: string | null;
  allDay: boolean;
  description: string | null;
  image: string | null;
  ticketUrl: string | null;
  venueName: string | null;
  venueWebsite: string | null;
  address: string | null;
  phone: string | null;
  ageGroup: string | null;
  websiteUrl: string | null;
  categoryName: string | null;
  subCategory: string | null;
  categorySlug: string | null;
  tags: string[];
};

function slugify(str: string): string {
  return (
    str
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "item"
  );
}

async function main() {
  const raw = await readFile(
    path.join(process.cwd(), "scripts", "data", "events.json"),
    "utf-8"
  );
  const events: ScrapedEvent[] = JSON.parse(raw);
  console.log(`Loaded ${events.length} scraped events.`);

  console.log("Upserting categories...");
  const categoryIdBySlug = new Map<string, string>();
  for (const cat of CATEGORIES) {
    const rec = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name },
      create: { slug: cat.slug, name: cat.name },
    });
    categoryIdBySlug.set(cat.slug, rec.id);
  }

  console.log("Upserting venues...");
  const venueIdByName = new Map<string, string>();
  const venueSlugCounts = new Map<string, number>();
  for (const ev of events) {
    if (!ev.venueName || venueIdByName.has(ev.venueName)) continue;
    let base = slugify(ev.venueName);
    const count = venueSlugCounts.get(base) ?? 0;
    venueSlugCounts.set(base, count + 1);
    const slug = count === 0 ? base : `${base}-${count}`;
    const rec = await prisma.venue.upsert({
      where: { slug },
      update: {
        name: ev.venueName,
        address: ev.address ?? undefined,
        phone: ev.phone ?? undefined,
        website: ev.venueWebsite ?? ev.websiteUrl ?? undefined,
      },
      create: {
        slug,
        name: ev.venueName,
        address: ev.address,
        phone: ev.phone,
        website: ev.venueWebsite ?? ev.websiteUrl,
      },
    });
    venueIdByName.set(ev.venueName, rec.id);
  }
  console.log(`  ${venueIdByName.size} unique venues.`);

  console.log("Upserting tags...");
  const allTagSlugs = new Set<string>();
  events.forEach((ev) => ev.tags.forEach((t) => allTagSlugs.add(t)));
  const tagIdBySlug = new Map<string, string>();
  for (const tagSlug of allTagSlugs) {
    const rec = await prisma.tag.upsert({
      where: { slug: tagSlug },
      update: {},
      create: { slug: tagSlug, name: tagSlug.replace(/[_-]+/g, " ") },
    });
    tagIdBySlug.set(tagSlug, rec.id);
  }
  console.log(`  ${tagIdBySlug.size} unique tags.`);

  console.log("Upserting events...");
  let count = 0;
  for (const ev of events) {
    if (!ev.isoDate) continue;
    const categoryId = ev.categorySlug ? categoryIdBySlug.get(ev.categorySlug) : undefined;
    const venueId = ev.venueName ? venueIdByName.get(ev.venueName) : undefined;

    const event = await prisma.event.upsert({
      where: { slug: ev.id },
      update: {
        title: ev.title,
        description: ev.description,
        startDate: new Date(`${ev.isoDate}T00:00:00.000Z`),
        startTime: ev.startTime,
        allDay: ev.allDay,
        imageUrl: ev.image,
        ticketUrl: ev.ticketUrl,
        websiteUrl: ev.websiteUrl,
        ageGroup: ev.ageGroup,
        sourceUrl: ev.sourceUrl,
        source: "SCRAPED",
        status: "APPROVED",
        categoryId,
        venueId,
      },
      create: {
        slug: ev.id,
        title: ev.title,
        description: ev.description,
        startDate: new Date(`${ev.isoDate}T00:00:00.000Z`),
        startTime: ev.startTime,
        allDay: ev.allDay,
        imageUrl: ev.image,
        ticketUrl: ev.ticketUrl,
        websiteUrl: ev.websiteUrl,
        ageGroup: ev.ageGroup,
        sourceUrl: ev.sourceUrl,
        source: "SCRAPED",
        status: "APPROVED",
        categoryId,
        venueId,
      },
    });

    if (ev.tags.length) {
      await prisma.eventTag.deleteMany({ where: { eventId: event.id } });
      await prisma.eventTag.createMany({
        data: ev.tags
          .map((t) => tagIdBySlug.get(t))
          .filter((id): id is string => !!id)
          .map((tagId) => ({ eventId: event.id, tagId })),
      });
    }

    count++;
    if (count % 250 === 0) console.log(`  ...${count}/${events.length} events upserted`);
  }

  console.log(`Done. ${count} events upserted.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
