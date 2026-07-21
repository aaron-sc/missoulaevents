"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  CalendarDays,
  MapPinned,
  Bookmark,
  PlusCircle,
  Shuffle,
  ArrowRight,
} from "lucide-react";

type QuickResult = {
  slug: string;
  title: string;
  startDate: string;
  categoryName: string | null;
  venueName: string | null;
};

const QUICK_LINKS = [
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/venues", label: "Venues", icon: MapPinned },
  { href: "/saved", label: "Saved Events", icon: Bookmark },
  { href: "/submit", label: "Submit an Event", icon: PlusCircle },
  { href: "/api/surprise", label: "Surprise Me", icon: Shuffle },
];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<QuickResult[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape") setOpen(false);
    }
    function onCustomOpen() {
      setOpen(true);
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-palette", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-palette", onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setResults([]);
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const handle = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data.results);
      setActiveIndex(0);
    }, 200);
    return () => clearTimeout(handle);
  }, [query]);

  const items = query.trim()
    ? results.map((r) => ({ type: "event" as const, ...r }))
    : QUICK_LINKS.map((l) => ({ type: "link" as const, ...l }));

  function go(index: number) {
    const item = items[index];
    if (!item) return;
    setOpen(false);
    if (item.type === "event") router.push(`/events/${item.slug}`);
    else window.location.href = item.href;
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-ink-950/50 px-4 pt-24 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-ink-800/10 bg-parchment shadow-2xl"
          >
            <div className="flex items-center gap-2 border-b border-ink-800/10 px-4 py-3">
              <Search size={17} className="flex-none text-ink-500" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActiveIndex((i) => Math.min(i + 1, items.length - 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActiveIndex((i) => Math.max(i - 1, 0));
                  } else if (e.key === "Enter") {
                    e.preventDefault();
                    go(activeIndex);
                  }
                }}
                placeholder="Search events or jump to a page…"
                className="w-full bg-transparent text-sm outline-none placeholder:text-granite-400"
              />
              <kbd className="flex-none rounded border border-ink-800/15 px-1.5 py-0.5 text-[10px] font-semibold text-granite-500">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {items.length === 0 && (
                <p className="px-3 py-6 text-center text-sm text-granite-500">
                  No matches for &ldquo;{query}&rdquo;.
                </p>
              )}
              {items.map((item, i) => (
                <button
                  key={item.type === "event" ? item.slug : item.href}
                  onClick={() => go(i)}
                  onMouseEnter={() => setActiveIndex(i)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                    activeIndex === i ? "bg-sunset-500/10 text-ink-900" : "text-granite-700"
                  }`}
                >
                  {item.type === "event" ? (
                    <>
                      <ArrowRight size={15} className="flex-none text-ink-500" />
                      <span className="min-w-0 flex-1 truncate">
                        <span className="font-medium">{item.title}</span>
                        {item.venueName ? (
                          <span className="text-granite-500"> — {item.venueName}</span>
                        ) : null}
                      </span>
                    </>
                  ) : (
                    <>
                      <item.icon size={15} className="flex-none text-ink-500" />
                      {item.label}
                    </>
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
