import {
  Music2,
  Palette,
  UtensilsCrossed,
  Mountain,
  GraduationCap,
  Landmark,
  Briefcase,
  PartyPopper,
  Leaf,
  type LucideIcon,
} from "lucide-react";

type CategoryVisual = {
  badge: string;
  dot: string;
  solid: string;
  text: string;
  ring: string;
  hex: string;
  icon: LucideIcon;
};

export const CATEGORY_STYLES: Record<string, CategoryVisual> = {
  music: {
    badge: "bg-huckleberry-500/12 text-huckleberry-600",
    dot: "bg-huckleberry-500",
    solid: "bg-huckleberry-500",
    text: "text-huckleberry-600",
    ring: "ring-huckleberry-500/30",
    hex: "#8a3fa3",
    icon: Music2,
  },
  "the-arts": {
    badge: "bg-berry-500/12 text-berry-600",
    dot: "bg-berry-500",
    solid: "bg-berry-500",
    text: "text-berry-600",
    ring: "ring-berry-500/30",
    hex: "#c22e7a",
    icon: Palette,
  },
  "food-bev": {
    badge: "bg-amber-500/14 text-amber-600",
    dot: "bg-amber-500",
    solid: "bg-amber-500",
    text: "text-amber-600",
    ring: "ring-amber-500/30",
    hex: "#b8901a",
    icon: UtensilsCrossed,
  },
  "sports-rec": {
    badge: "bg-river-500/12 text-river-700",
    dot: "bg-river-500",
    solid: "bg-river-500",
    text: "text-river-700",
    ring: "ring-river-500/30",
    hex: "#2f8ba5",
    icon: Mountain,
  },
  education: {
    badge: "bg-indigo-500/12 text-indigo-600",
    dot: "bg-indigo-500",
    solid: "bg-indigo-500",
    text: "text-indigo-600",
    ring: "ring-indigo-500/30",
    hex: "#4854b0",
    icon: GraduationCap,
  },
  government: {
    badge: "bg-slate-500/14 text-slate-600",
    dot: "bg-slate-500",
    solid: "bg-slate-500",
    text: "text-slate-600",
    ring: "ring-slate-500/30",
    hex: "#536b85",
    icon: Landmark,
  },
  business: {
    badge: "bg-brick-500/12 text-brick-600",
    dot: "bg-brick-500",
    solid: "bg-brick-500",
    text: "text-brick-600",
    ring: "ring-brick-500/30",
    hex: "#8a3226",
    icon: Briefcase,
  },
  "special-events": {
    badge: "bg-rust-500/12 text-rust-600",
    dot: "bg-rust-500",
    solid: "bg-rust-500",
    text: "text-rust-600",
    ring: "ring-rust-500/30",
    hex: "#b8304f",
    icon: PartyPopper,
  },
  default: {
    badge: "bg-granite-500/14 text-granite-700",
    dot: "bg-granite-500",
    solid: "bg-granite-700",
    text: "text-granite-700",
    ring: "ring-granite-500/30",
    hex: "#5c5b52",
    icon: Leaf,
  },
};

export function categoryStyle(slug: string | null | undefined): CategoryVisual {
  return CATEGORY_STYLES[slug ?? "default"] ?? CATEGORY_STYLES.default;
}

export function formatMonthDay(date: Date): { month: string; day: string; weekday: string } {
  return {
    month: date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
    day: date.toLocaleDateString("en-US", { day: "numeric", timeZone: "UTC" }),
    weekday: date.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
  };
}

export function formatLongDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
