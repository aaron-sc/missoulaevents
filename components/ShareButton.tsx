"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";

export default function ShareButton({
  title,
  className = "",
}: {
  title: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function onShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // user cancelled — no-op
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      onClick={onShare}
      aria-label="Share this event"
      className={`grid place-items-center rounded-full text-ink-700 transition-colors hover:text-sunset-600 ${className}`}
    >
      {copied ? <Check size={17} className="text-pine-600" /> : <Share2 size={17} />}
    </button>
  );
}
