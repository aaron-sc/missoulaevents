import Link from "next/link";
import { Mountain } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import MountainSkyline from "./MountainSkyline";
import { InstagramIcon, FacebookIcon, YoutubeIcon } from "./SocialIcons";

export default function Footer() {
  return (
    <footer className="relative mt-20 bg-ink-900 text-ink-100">
      <MountainSkyline className="-mt-10 h-12 w-full text-ink-900 sm:-mt-14 sm:h-16" />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-ink-100 text-ink-900">
                <Mountain size={16} />
              </span>
              <span className="font-display text-lg text-white">Missoula.events</span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-ink-300">
              A trailhead for everything happening in the Garden City — five valleys,
              one calendar.
            </p>
            <div className="mt-4 flex gap-3 text-ink-300">
              <InstagramIcon size={18} className="hover:text-white" />
              <FacebookIcon size={18} className="hover:text-white" />
              <YoutubeIcon size={18} className="hover:text-white" />
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-ink-300">
              Explore
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/calendar" className="hover:text-white">Calendar</Link></li>
              <li><Link href="/venues" className="hover:text-white">Venues</Link></li>
              <li><Link href="/saved" className="hover:text-white">Saved Events</Link></li>
              <li><Link href="/search" className="hover:text-white">Search Events</Link></li>
              <li><Link href="/submit" className="hover:text-white">Submit an Event</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-ink-300">
              Categories
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {CATEGORIES.slice(0, 5).map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}`} className="hover:text-white">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-ink-300">
              About
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/about" className="hover:text-white">About This Site</Link></li>
              <li><Link href="/faq" className="hover:text-white">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
              <li><a href="/rss.xml" className="hover:text-white">RSS Feed</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-ink-700/60 pt-6 text-xs text-ink-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Missoula.events — an independent, community-run events board.</p>
          <p>Made in Missoula, Montana.</p>
        </div>
      </div>
    </footer>
  );
}
