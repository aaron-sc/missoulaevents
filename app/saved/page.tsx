"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Download } from "lucide-react";
import EventCard, { type EventCardData } from "@/components/EventCard";
import { getSavedEvents, onSavedEventsChange } from "@/lib/savedEvents";

export default function SavedPage() {
  const [events, setEvents] = useState<EventCardData[] | null>(null);

  useEffect(() => {
    function load() {
      const saved = getSavedEvents()
        .map((e) => ({
          slug: e.slug,
          title: e.title,
          startDate: new Date(e.startDate),
          startTime: null,
          allDay: false,
          imageUrl: e.imageUrl,
          source: "SCRAPED",
          category: e.categorySlug ? { slug: e.categorySlug, name: e.categoryName ?? "" } : null,
          venue: e.venueName ? { name: e.venueName } : null,
        }))
        .sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
      setEvents(saved);
    }
    load();
    return onSavedEventsChange(load);
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold text-foreground">
            Your Saved Events
          </h1>
          <p className="mt-1 text-granite-500">
            Bookmarked on this device — tap the ribbon icon on any event to add or remove it.
          </p>
        </div>
        {events && events.length > 0 && (
          <a
            href={`/api/saved/ics?slugs=${events.map((e) => e.slug).join(",")}`}
            className="inline-flex flex-none items-center gap-1.5 rounded-full border border-ink-800/15 bg-white/70 px-3.5 py-2 text-sm font-medium text-ink-800 hover:bg-white"
          >
            <Download size={15} /> Download All (.ics)
          </a>
        )}
      </div>

      <div className="mt-8">
        {events === null ? null : events.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-ink-800/20 bg-ink-100/40 px-6 py-16 text-center">
            <Bookmark className="text-ink-500" size={32} />
            <p className="font-display text-lg text-ink-900">Nothing saved yet.</p>
            <p className="max-w-sm text-sm text-granite-500">
              Browse the calendar and tap the bookmark icon on anything you don&rsquo;t want to
              miss.
            </p>
            <Link
              href="/"
              className="mt-2 inline-flex items-center rounded-full bg-sunset-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sunset-600"
            >
              Browse Events
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {events.map((ev) => (
              <EventCard key={ev.slug} event={ev} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
