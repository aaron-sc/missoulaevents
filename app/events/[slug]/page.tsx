import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowLeft,
  Clock,
  MapPin,
  Phone,
  Globe,
  Ticket,
  Tag as TagIcon,
  Users,
  Leaf,
  CalendarPlus,
  Download,
} from "lucide-react";
import { getEventBySlug, getRelatedEvents } from "@/lib/queries";
import { categoryStyle, formatLongDate } from "@/lib/eventDisplay";
import { buildGoogleCalendarUrl } from "@/lib/calendar";
import SaveButton from "@/components/SaveButton";
import ShareButton from "@/components/ShareButton";
import EventImage from "@/components/EventImage";
import EventCard from "@/components/EventCard";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return {};
  return {
    title: event.title,
    description: event.description?.slice(0, 160) ?? `${event.title} in Missoula, Montana.`,
    openGraph: event.imageUrl ? { images: [event.imageUrl] } : undefined,
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const related = await getRelatedEvents(event);
  const style = categoryStyle(event.category?.slug);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    startDate: event.startDate.toISOString(),
    location: event.venue
      ? { "@type": "Place", name: event.venue.name, address: event.venue.address ?? undefined }
      : undefined,
    description: event.description ?? undefined,
    image: event.imageUrl ?? undefined,
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* eslint-disable-next-line react/no-danger */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="flex items-center justify-between">
        <Link
          href={event.category ? `/category/${event.category.slug}` : "/"}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-700 hover:text-ink-900"
        >
          <ArrowLeft size={15} /> Back to events
        </Link>
        <div className="flex items-center gap-2">
          <ShareButton title={event.title} className="h-9 w-9 border border-ink-800/10 bg-white/60" />
          <SaveButton
            event={{
              slug: event.slug,
              title: event.title,
              startDate: event.startDate.toISOString(),
              imageUrl: event.imageUrl,
              categorySlug: event.category?.slug ?? null,
              categoryName: event.category?.name ?? null,
              venueName: event.venue?.name ?? null,
            }}
            className="h-9 w-9 border border-ink-800/10 bg-white/60"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {event.category && (
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${style.badge}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
            {event.category.name}
          </span>
        )}
        {event.source === "COMMUNITY" && (
          <span className="inline-flex items-center gap-1 rounded-full bg-river-500/10 px-2.5 py-1 text-xs font-semibold text-river-700">
            <Leaf size={12} /> Community Submitted
          </span>
        )}
      </div>

      <h1 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">
        {event.title}
      </h1>

      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-granite-700">
        <span className="inline-flex items-center gap-1.5">
          <Clock size={15} className="text-ink-600" />
          {formatLongDate(event.startDate)} · {event.allDay ? "All day" : event.startTime ?? "Time TBA"}
        </span>
        {event.venue && (
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={15} className="text-ink-600" />
            {event.venue.name}
          </span>
        )}
        {event.ageGroup && (
          <span className="inline-flex items-center gap-1.5">
            <Users size={15} className="text-ink-600" />
            {event.ageGroup}
          </span>
        )}
      </div>

      <div className="relative mt-6 aspect-[16/9] w-full overflow-hidden rounded-2xl bg-ink-100">
        <EventImage
          src={event.imageUrl}
          alt={event.title}
          categorySlug={event.category?.slug}
          sizes="(max-width: 768px) 100vw, 768px"
          imgClassName="object-cover"
        />
      </div>

      <div className="mt-8 grid gap-8 sm:grid-cols-[1fr_260px]">
        <div className="min-w-0">
          {event.description && (
            <div className="prose prose-sm max-w-none whitespace-pre-line text-[15px] leading-relaxed text-granite-700">
              {event.description}
            </div>
          )}

          {event.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <TagIcon size={14} className="text-ink-500" />
              {event.tags.map(({ tag }) => (
                <Link
                  key={tag.id}
                  href={`/tag/${tag.slug}`}
                  className="rounded-full bg-ink-100 px-2.5 py-1 text-xs font-medium text-ink-800 hover:bg-sunset-500/15 hover:text-sunset-600"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        <aside className="h-fit space-y-4 rounded-2xl border border-ink-800/10 bg-ink-100/40 p-5">
          {event.ticketUrl && (
            <a
              href={event.ticketUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="flex items-center justify-center gap-2 rounded-full bg-sunset-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sunset-600"
            >
              <Ticket size={16} /> Tickets / Registration
            </a>
          )}

          <div className="grid grid-cols-2 gap-2">
            <a
              href={buildGoogleCalendarUrl({
                title: event.title,
                description: event.description,
                startDate: event.startDate,
                startTime: event.startTime,
                allDay: event.allDay,
                venueName: event.venue?.name ?? null,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-full border border-ink-800/15 bg-white/60 px-3 py-2 text-xs font-semibold text-ink-800 hover:bg-white"
            >
              <CalendarPlus size={14} /> Google
            </a>
            <a
              href={`/api/events/${event.slug}/ics`}
              className="flex items-center justify-center gap-1.5 rounded-full border border-ink-800/15 bg-white/60 px-3 py-2 text-xs font-semibold text-ink-800 hover:bg-white"
            >
              <Download size={14} /> .ics file
            </a>
          </div>

          {event.venue && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-granite-500">Venue</p>
              <Link
                href={`/venues/${event.venue.slug}`}
                className="mt-1 block text-sm font-medium text-ink-900 hover:text-sunset-600"
              >
                {event.venue.name}
              </Link>
              {event.venue.address && (
                <a
                  className="mt-0.5 block text-sm text-granite-600 hover:text-ink-700"
                  target="_blank"
                  rel="noopener noreferrer"
                  href={`https://maps.google.com/?q=${encodeURIComponent(event.venue.address)}`}
                >
                  {event.venue.address}
                </a>
              )}
            </div>
          )}

          {event.venue?.phone && (
            <a
              href={`tel:${event.venue.phone}`}
              className="flex items-center gap-2 text-sm text-granite-600 hover:text-ink-700"
            >
              <Phone size={14} /> {event.venue.phone}
            </a>
          )}

          {(event.websiteUrl || event.venue?.website) && (
            <a
              href={event.websiteUrl ?? event.venue?.website ?? "#"}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="flex items-center gap-2 text-sm text-granite-600 hover:text-ink-700"
            >
              <Globe size={14} /> Event website
            </a>
          )}

          {event.sourceUrl && (
            <p className="border-t border-ink-800/10 pt-3 text-xs text-granite-400">
              Source:{" "}
              <a
                href={event.sourceUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="underline hover:text-granite-600"
              >
                missoulaevents.net
              </a>
            </p>
          )}
        </aside>
      </div>

      {related.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-4 font-display text-xl font-semibold text-foreground">
            You Might Also Like
          </h2>
          <div className="space-y-3">
            {related.map((ev) => (
              <EventCard key={ev.slug} event={ev} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
