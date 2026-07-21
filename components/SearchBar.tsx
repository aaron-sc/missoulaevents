"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SearchBar({ initialQuery = "" }: { initialQuery?: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initialQuery);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const q = value.trim();
        router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
      }}
      className="flex w-full items-center gap-2 rounded-full border border-ink-800/15 bg-white/90 px-4 py-2.5 shadow-sm shadow-ink-900/5 focus-within:border-ink-600 focus-within:ring-2 focus-within:ring-ink-300"
    >
      <Search size={18} className="flex-none text-ink-600" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        type="text"
        placeholder="Search events, venues, artists…"
        className="w-full bg-transparent text-sm text-granite-900 outline-none placeholder:text-granite-400"
      />
      <button
        type="submit"
        className="flex-none rounded-full bg-sunset-500 px-4 py-1.5 text-sm font-semibold text-white hover:bg-sunset-600"
      >
        Search
      </button>
    </form>
  );
}
