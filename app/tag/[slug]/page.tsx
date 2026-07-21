import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { getTagBySlug, getUpcomingEvents } from "@/lib/queries";
import EventFeed from "@/components/EventFeed";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tag = await getTagBySlug(slug);
  if (!tag) return {};
  return { title: `#${tag.name}`, description: `Events tagged #${tag.name} in Missoula, Montana.` };
}

export default async function TagPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const tag = await getTagBySlug(slug);
  if (!tag) notFound();

  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { events, total, pageCount } = await getUpcomingEvents({ page, tagSlug: slug });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-700 hover:text-ink-900"
      >
        <ArrowLeft size={15} /> All events
      </Link>
      <h1 className="mt-3 font-display text-3xl font-semibold text-foreground sm:text-4xl">
        #{tag.name}
      </h1>
      <p className="mt-1 text-granite-500">
        Everything tagged #{tag.name.toLowerCase()} on the board.
      </p>

      <div className="mt-8">
        <EventFeed
          events={events}
          page={page}
          pageCount={pageCount}
          total={total}
          basePath={`/tag/${slug}`}
        />
      </div>
    </div>
  );
}
