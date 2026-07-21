const KEY = "missoula-events:saved";
const CHANGE_EVENT = "missoula-events:saved-changed";

export type SavedEvent = {
  slug: string;
  title: string;
  startDate: string;
  imageUrl: string | null;
  categorySlug: string | null;
  categoryName: string | null;
  venueName: string | null;
};

export function getSavedEvents(): SavedEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as SavedEvent[]) : [];
  } catch {
    return [];
  }
}

export function isEventSaved(slug: string): boolean {
  return getSavedEvents().some((e) => e.slug === slug);
}

export function toggleSavedEvent(event: SavedEvent): boolean {
  const current = getSavedEvents();
  const exists = current.some((e) => e.slug === event.slug);
  const next = exists ? current.filter((e) => e.slug !== event.slug) : [...current, event];
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return !exists;
}

export function onSavedEventsChange(cb: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, cb);
  return () => window.removeEventListener(CHANGE_EVENT, cb);
}
