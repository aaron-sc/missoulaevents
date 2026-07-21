import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MapPin, Phone, Globe } from "lucide-react";
import type { Metadata } from "next";
import { getVenueBySlug, getUpcomingEvents } from "@/lib/queries";
import EventFeed from "@/components/EventFeed";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const venue = await getVenueBySlug(slug);
  if (!venue) return {};
  return { title: venue.name, description: `Upcoming events at ${venue.name} in Missoula, Montana.` };
}

export default async function VenuePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const venue = await getVenueBySlug(slug);
  if (!venue) notFound();

  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { events, total, pageCount } = await getUpcomingEvents({ page, venueSlug: slug });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href="/venues"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-700 hover:text-ink-900"
      >
        <ArrowLeft size={15} /> All venues
      </Link>

      <h1 className="mt-3 font-display text-3xl font-semibold text-foreground sm:text-4xl">
        {venue.name}
      </h1>

      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-granite-600">
        {venue.address && (
          <a
            className="inline-flex items-center gap-1.5 hover:text-ink-800"
            target="_blank"
            rel="noopener noreferrer"
            href={`https://maps.google.com/?q=${encodeURIComponent(venue.address)}`}
          >
            <MapPin size={15} className="text-ink-600" /> {venue.address}
          </a>
        )}
        {venue.phone && (
          <a className="inline-flex items-center gap-1.5 hover:text-ink-800" href={`tel:${venue.phone}`}>
            <Phone size={15} className="text-ink-600" /> {venue.phone}
          </a>
        )}
        {venue.website && (
          <a
            className="inline-flex items-center gap-1.5 hover:text-ink-800"
            target="_blank"
            rel="noopener noreferrer nofollow"
            href={venue.website}
          >
            <Globe size={15} className="text-ink-600" /> Website
          </a>
        )}
      </div>

      <div className="mt-8">
        <h2 className="mb-4 font-display text-xl font-semibold text-foreground">
          Upcoming Events
        </h2>
        <EventFeed
          events={events}
          page={page}
          pageCount={pageCount}
          total={total}
          basePath={`/venues/${slug}`}
        />
      </div>
    </div>
  );
}
