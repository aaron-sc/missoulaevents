"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Clock, Leaf } from "lucide-react";
import { categoryStyle, formatMonthDay } from "@/lib/eventDisplay";
import SaveButton from "./SaveButton";
import EventImage from "./EventImage";

export type EventCardData = {
  slug: string;
  title: string;
  startDate: Date;
  startTime: string | null;
  allDay: boolean;
  imageUrl: string | null;
  source: string;
  category: { slug: string; name: string } | null;
  venue: { name: string } | null;
};

export default function EventCard({ event }: { event: EventCardData }) {
  const { month, day, weekday } = formatMonthDay(event.startDate);
  const style = categoryStyle(event.category?.slug);
  const Icon = style.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35 }}
      whileHover={{ y: -3 }}
      className="group/card relative"
    >
      <Link
        href={`/events/${event.slug}`}
        className="group flex gap-4 rounded-2xl border border-ink-800/10 bg-white/70 p-3 shadow-sm shadow-ink-900/5 transition-shadow duration-200 hover:shadow-lg hover:shadow-ink-900/10 sm:p-4"
      >
        <div
          className="flex w-14 flex-none flex-col items-center justify-center rounded-xl text-white shadow-sm sm:w-16"
          style={{ backgroundColor: style.hex }}
        >
          <span className="text-[10px] font-semibold uppercase tracking-wide text-white/75">
            {weekday}
          </span>
          <span className="text-xl font-bold leading-none sm:text-2xl">{day}</span>
          <span className="text-[11px] font-medium uppercase tracking-wide text-white/85">
            {month}
          </span>
        </div>

        <div className="relative hidden h-20 w-28 flex-none overflow-hidden rounded-xl bg-ink-100 sm:block">
          <EventImage
            src={event.imageUrl}
            alt=""
            categorySlug={event.category?.slug}
            sizes="112px"
            imgClassName="object-cover transition duration-300 group-hover:scale-105"
          />
        </div>

        <div className="min-w-0 flex-1 pr-7">
          <div className="flex items-center gap-2">
            {event.category ? (
              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${style.badge}`}>
                <Icon size={11} />
                {event.category.name}
              </span>
            ) : null}
            {event.source === "COMMUNITY" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-river-500/10 px-2 py-0.5 text-[11px] font-semibold text-river-700">
                <Leaf size={11} /> Community
              </span>
            )}
          </div>
          <h3 className="mt-1 truncate font-display text-base font-semibold text-ink-950 transition-colors group-hover:text-ink-700 sm:text-lg">
            {event.title}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-granite-500">
            <span className="inline-flex items-center gap-1">
              <Clock size={13} /> {event.allDay ? "All day" : event.startTime ?? "Time TBA"}
            </span>
            {event.venue ? (
              <span className="inline-flex min-w-0 items-center gap-1">
                <MapPin size={13} className="flex-none" />
                <span className="truncate">{event.venue.name}</span>
              </span>
            ) : null}
          </div>
        </div>
      </Link>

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
        className="absolute right-4 top-3 h-8 w-8 sm:right-5 sm:top-4"
      />
    </motion.div>
  );
}
