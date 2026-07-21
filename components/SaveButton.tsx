"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bookmark } from "lucide-react";
import { isEventSaved, toggleSavedEvent, type SavedEvent } from "@/lib/savedEvents";

export default function SaveButton({
  event,
  className = "",
}: {
  event: SavedEvent;
  className?: string;
}) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(isEventSaved(event.slug));
  }, [event.slug]);

  return (
    <motion.button
      whileTap={{ scale: 0.85 }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setSaved(toggleSavedEvent(event));
      }}
      aria-label={saved ? "Remove from saved events" : "Save event"}
      aria-pressed={saved}
      className={`grid place-items-center rounded-full transition-colors ${
        saved ? "text-sunset-500" : "text-granite-400 hover:text-sunset-500"
      } ${className}`}
    >
      <Bookmark size={17} fill={saved ? "currentColor" : "none"} />
    </motion.button>
  );
}
