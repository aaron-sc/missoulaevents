"use client";

import { motion } from "framer-motion";
import {
  CalendarCheck2,
  MapPinned,
  Sparkles,
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  type LucideIcon,
} from "lucide-react";
import SearchBar from "./SearchBar";
import MountainSkyline from "./MountainSkyline";
import type { WeatherNow, WeatherKind } from "@/lib/weather";

const WEATHER_ICONS: Record<WeatherKind, LucideIcon> = {
  "clear-day": Sun,
  "clear-night": Moon,
  "partly-cloudy-day": CloudSun,
  "partly-cloudy-night": CloudMoon,
  overcast: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  snow: CloudSnow,
  thunder: CloudLightning,
};

export default function Hero({
  eventCount,
  venueCount,
  weather,
}: {
  eventCount: number;
  venueCount: number;
  weather?: WeatherNow | null;
}) {
  const WeatherIcon = weather ? WEATHER_ICONS[weather.kind] : null;
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-ink-950 via-ink-900 to-ink-800 text-parchment">
      {/* animated color blobs carry the color here — the base stays neutral ink so no single hue dominates */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-blob-1 absolute -left-24 -top-24 h-96 w-96 rounded-full bg-sunset-500/25 blur-3xl" />
        <div className="animate-blob-2 absolute -right-16 top-10 h-[28rem] w-[28rem] rounded-full bg-river-400/25 blur-3xl" />
        <div className="animate-blob-1 absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-huckleberry-500/20 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pb-32 pt-16 sm:px-6 sm:pb-40 sm:pt-24">
        <div className="mx-auto max-w-2xl text-center">
          <motion.span
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-ink-100 ring-1 ring-white/15"
          >
            <Sparkles size={12} /> Five Valleys, One Calendar
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-5 font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl"
          >
            Find your next Missoula moment
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-4 text-base text-ink-100/90 sm:text-lg"
          >
            Live music at the brewery, gallery openings downtown, trail runs up the
            &lsquo;M&rsquo;, farmers markets by the river — every happening in the Garden
            City, gathered in one trailhead.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8"
          >
            <SearchBar />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-ink-100/80"
          >
            <span className="inline-flex items-center gap-1.5">
              <CalendarCheck2 size={15} /> {eventCount.toLocaleString()} events tracked
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPinned size={15} /> {venueCount.toLocaleString()} local venues
            </span>
            {weather && WeatherIcon && (
              <span className="inline-flex items-center gap-1.5">
                <WeatherIcon size={15} /> {weather.temperatureF}°F &amp; {weather.label.toLowerCase()}{" "}
                right now
              </span>
            )}
          </motion.div>
        </div>
      </div>

      {/* layered skyline for subtle depth + drift animation on the back layer */}
      <MountainSkyline className="animate-ridge absolute -bottom-px left-0 h-16 w-[110%] text-sunset-400/15 sm:h-24" />
      <MountainSkyline className="absolute -bottom-px left-0 h-16 w-full text-parchment sm:h-24" />
    </section>
  );
}
