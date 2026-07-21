"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CATEGORIES } from "@/lib/categories";
import { categoryStyle } from "@/lib/eventDisplay";

export default function CategoryChips({
  activeSlug,
  counts,
}: {
  activeSlug?: string;
  counts?: Map<string, number>;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}>
        <Link
          href="/"
          className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
            !activeSlug
              ? "border-ink-700 bg-ink-700 text-white"
              : "border-ink-800/15 text-granite-700 hover:bg-ink-100"
          }`}
        >
          All Events
        </Link>
      </motion.div>
      {CATEGORIES.map((c) => {
        const style = categoryStyle(c.slug);
        const Icon = style.icon;
        const active = activeSlug === c.slug;
        return (
          <motion.div key={c.slug} whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}>
            <Link
              href={`/category/${c.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors"
              style={
                active
                  ? { backgroundColor: style.hex, borderColor: style.hex, color: "white" }
                  : { borderColor: `${style.hex}33`, color: "var(--color-granite-700)" }
              }
            >
              <Icon size={13} style={{ color: active ? "white" : style.hex }} />
              <span>{c.name}</span>
              {counts?.get(c.slug) ? (
                <span className={active ? "text-white/75" : "text-granite-400"}>
                  {counts.get(c.slug)}
                </span>
              ) : null}
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}
