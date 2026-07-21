"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  X,
  Mountain,
  CalendarDays,
  PlusCircle,
  ChevronDown,
  Bookmark,
  Shuffle,
  Search,
} from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { categoryStyle } from "@/lib/eventDisplay";
import ThemeToggle from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/calendar", label: "Calendar" },
  { href: "/venues", label: "Venues" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-ink-800/10 bg-parchment/90 backdrop-blur supports-[backdrop-filter]:bg-parchment/75">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-2">
          <motion.span
            whileHover={{ rotate: -8, scale: 1.06 }}
            className="grid h-9 w-9 place-items-center rounded-full bg-sunset-500 text-white shadow-sm transition-colors group-hover:bg-sunset-600"
          >
            <Mountain size={18} strokeWidth={2.25} />
          </motion.span>
          <span className="font-display text-xl leading-none tracking-tight text-foreground">
            Missoula<span className="text-sunset-500">.</span>events
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <div
            className="group relative"
            onMouseEnter={() => setCatOpen(true)}
            onMouseLeave={() => setCatOpen(false)}
          >
            <button className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium text-granite-700 hover:bg-ink-100 hover:text-ink-900">
              Categories
              <motion.span animate={{ rotate: catOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                <ChevronDown size={14} />
              </motion.span>
            </button>
            <AnimatePresence>
              {catOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-0 top-full grid w-64 grid-cols-1 gap-0.5 rounded-2xl border border-ink-800/10 bg-parchment p-2 shadow-xl shadow-ink-900/10"
                >
                  {CATEGORIES.map((c) => {
                    const style = categoryStyle(c.slug);
                    const Icon = style.icon;
                    return (
                      <Link
                        key={c.slug}
                        href={`/category/${c.slug}`}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-granite-700 hover:bg-ink-100 hover:text-ink-900"
                      >
                        <Icon size={15} style={{ color: style.hex }} />
                        {c.name}
                      </Link>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full px-3 py-2 text-sm font-medium text-granite-700 hover:bg-ink-100 hover:text-ink-900"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-1 md:flex">
          <button
            onClick={() => window.dispatchEvent(new Event("open-command-palette"))}
            title="Search (⌘K)"
            className="flex items-center gap-1.5 rounded-full border border-ink-800/15 px-2.5 py-1.5 text-xs font-medium text-ink-600 transition-colors hover:bg-ink-100"
          >
            <Search size={14} /> <kbd className="font-sans">⌘K</kbd>
          </button>
          <a
            href="/api/surprise"
            title="Surprise Me"
            className="grid h-9 w-9 place-items-center rounded-full text-ink-700 transition-colors hover:bg-ink-100"
          >
            <Shuffle size={17} />
          </a>
          <Link
            href="/saved"
            title="Saved Events"
            className="grid h-9 w-9 place-items-center rounded-full text-ink-700 transition-colors hover:bg-ink-100"
          >
            <Bookmark size={17} />
          </Link>
          <ThemeToggle />
          <Link
            href="/calendar"
            className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-ink-700/20 px-3.5 py-2 text-sm font-medium text-ink-800 hover:bg-ink-100"
          >
            <CalendarDays size={16} /> Browse
          </Link>
          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-sunset-500 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-sunset-600/30 transition-colors hover:bg-sunset-600"
            >
              <PlusCircle size={16} /> Submit an Event
            </Link>
          </motion.div>
        </div>

        <button
          className="grid h-9 w-9 place-items-center rounded-full text-foreground md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-ink-800/10 bg-parchment md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 pb-4 pt-2">
              <button
                onClick={() => {
                  setOpen(false);
                  window.dispatchEvent(new Event("open-command-palette"));
                }}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-granite-700 hover:bg-ink-100"
              >
                <Search size={15} /> Quick Search
              </button>
              {NAV_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-granite-700 hover:bg-ink-100"
                >
                  {l.label}
                </Link>
              ))}
              <Link
                href="/saved"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-granite-700 hover:bg-ink-100"
              >
                <Bookmark size={15} /> Saved Events
              </Link>
              <a
                href="/api/surprise"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-granite-700 hover:bg-ink-100"
              >
                <Shuffle size={15} /> Surprise Me
              </a>
              <div className="flex items-center justify-between rounded-lg px-3 py-2">
                <span className="text-sm font-medium text-granite-700">Dark mode</span>
                <ThemeToggle />
              </div>
              <p className="mt-2 px-3 text-xs font-semibold uppercase tracking-wide text-granite-500">
                Categories
              </p>
              {CATEGORIES.map((c) => {
                const style = categoryStyle(c.slug);
                const Icon = style.icon;
                return (
                  <Link
                    key={c.slug}
                    href={`/category/${c.slug}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-granite-700 hover:bg-ink-100"
                  >
                    <Icon size={15} style={{ color: style.hex }} />
                    {c.name}
                  </Link>
                );
              })}
              <Link
                href="/submit"
                onClick={() => setOpen(false)}
                className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-full bg-sunset-500 px-4 py-2 text-sm font-semibold text-white"
              >
                <PlusCircle size={16} /> Submit an Event
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
