import { notFound } from "next/navigation";
import CategoryChips from "@/components/CategoryChips";
import AgeGroupFilter from "@/components/AgeGroupFilter";
import EventFeed from "@/components/EventFeed";
import { CATEGORIES } from "@/lib/categories";
import { getAgeGroups, getCategoryCounts, getUpcomingEvents } from "@/lib/queries";
import type { Metadata } from "next";

export const revalidate = 300;

export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) return {};
  return {
    title: `${category.name} Events`,
    description: `${category.blurb} — upcoming ${category.name.toLowerCase()} events in Missoula, Montana.`,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string; age?: string }>;
}) {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) notFound();

  const { page: pageParam, age } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const [{ events, total, pageCount }, categories, ageGroups] = await Promise.all([
    getUpcomingEvents({ page, categorySlug: slug, ageGroup: age }),
    getCategoryCounts(),
    getAgeGroups(),
  ]);
  const counts = new Map(categories.map((c) => [c.slug, c.count]));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-foreground">
            {category.name}
          </h1>
          <p className="mt-1 text-granite-500">{category.blurb}</p>
        </div>
        <CategoryChips activeSlug={slug} counts={counts} />
        <AgeGroupFilter groups={ageGroups} activeAge={age} basePath={`/category/${slug}`} />
      </div>
      <EventFeed
        events={events}
        page={page}
        pageCount={pageCount}
        total={total}
        basePath={`/category/${slug}`}
        searchParams={{ age }}
      />
    </div>
  );
}
